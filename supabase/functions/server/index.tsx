import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import * as kv from "./kv_store.tsx";
import { createClient } from "npm:@supabase/supabase-js@2";

const app = new Hono();

// Initialize Supabase client with service role key
const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
);

// Create storage bucket on startup
const BUCKET_NAME = 'make-176c04f1-services';
const CLIENTS_BUCKET_NAME = 'make-176c04f1-clients';
const BLOG_BUCKET_NAME = 'make-176c04f1-blog';

async function initializeStorage() {
  try {
    const { data: buckets } = await supabase.storage.listBuckets();
    const bucketExists = buckets?.some(bucket => bucket.name === BUCKET_NAME);
    const clientsBucketExists = buckets?.some(bucket => bucket.name === CLIENTS_BUCKET_NAME);
    const blogBucketExists = buckets?.some(bucket => bucket.name === BLOG_BUCKET_NAME);
    
    if (!bucketExists) {
      await supabase.storage.createBucket(BUCKET_NAME, {
        public: true,
        fileSizeLimit: 5242880, // 5MB
        allowedMimeTypes: ['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/gif']
      });
      console.log(`Storage bucket "${BUCKET_NAME}" created successfully`);
    } else {
      console.log(`Storage bucket "${BUCKET_NAME}" already exists`);
    }
    
    if (!clientsBucketExists) {
      await supabase.storage.createBucket(CLIENTS_BUCKET_NAME, {
        public: true,
        fileSizeLimit: 5242880, // 5MB
        allowedMimeTypes: ['image/png', 'image/jpeg', 'image/jpg', 'image/webp']
      });
      console.log(`Storage bucket "${CLIENTS_BUCKET_NAME}" created successfully`);
    } else {
      console.log(`Storage bucket "${CLIENTS_BUCKET_NAME}" already exists`);
    }
    
    if (!blogBucketExists) {
      await supabase.storage.createBucket(BLOG_BUCKET_NAME, {
        public: true,
        fileSizeLimit: 5242880, // 5MB
        allowedMimeTypes: ['image/png', 'image/jpeg', 'image/jpg', 'image/webp']
      });
      console.log(`Storage bucket "${BLOG_BUCKET_NAME}" created successfully`);
    } else {
      console.log(`Storage bucket "${BLOG_BUCKET_NAME}" already exists`);
    }
  } catch (error) {
    console.error('Error initializing storage:', error);
  }
}

// Initialize storage on startup
initializeStorage();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/make-server-176c04f1/health", (c) => {
  return c.json({ status: "ok" });
});

// Upload image endpoint
app.post("/make-server-176c04f1/upload-image", async (c) => {
  try {
    const formData = await c.req.formData();
    const file = formData.get('file') as File;
    
    if (!file) {
      return c.json({ error: 'No file provided' }, 400);
    }

    // Generate unique filename
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(7);
    const fileExt = file.name.split('.').pop();
    const fileName = `service-${timestamp}-${randomString}.${fileExt}`;

    // Convert file to ArrayBuffer
    const arrayBuffer = await file.arrayBuffer();
    const uint8Array = new Uint8Array(arrayBuffer);

    // Upload to Supabase Storage
    const { data, error } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(fileName, uint8Array, {
        contentType: file.type,
        upsert: false
      });

    if (error) {
      console.error('Storage upload error:', error);
      return c.json({ error: `Upload failed: ${error.message}` }, 500);
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from(BUCKET_NAME)
      .getPublicUrl(fileName);

    return c.json({ 
      success: true, 
      url: publicUrl,
      fileName: fileName
    });
  } catch (error) {
    console.error('Upload error:', error);
    return c.json({ error: `Server error: ${error.message}` }, 500);
  }
});

// Delete image endpoint
app.delete("/make-server-176c04f1/delete-image/:fileName", async (c) => {
  try {
    const fileName = c.req.param('fileName');
    
    const { error } = await supabase.storage
      .from(BUCKET_NAME)
      .remove([fileName]);

    if (error) {
      console.error('Storage delete error:', error);
      return c.json({ error: `Delete failed: ${error.message}` }, 500);
    }

    return c.json({ success: true });
  } catch (error) {
    console.error('Delete error:', error);
    return c.json({ error: `Server error: ${error.message}` }, 500);
  }
});

// ============ CLIENT LOGOS ENDPOINTS ============

// Upload client logo
app.post("/make-server-176c04f1/clients", async (c) => {
  try {
    const formData = await c.req.formData();
    const file = formData.get('file') as File;
    const name = formData.get('name') as string;
    
    if (!file || !name) {
      return c.json({ error: 'File and name are required' }, 400);
    }

    // Generate unique filename
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(7);
    const fileExt = file.name.split('.').pop();
    const fileName = `client-${timestamp}-${randomString}.${fileExt}`;

    // Convert File to Uint8Array
    const arrayBuffer = await file.arrayBuffer();
    const uint8Array = new Uint8Array(arrayBuffer);

    // Upload to Supabase Storage
    const { error: uploadError } = await supabase.storage
      .from(CLIENTS_BUCKET_NAME)
      .upload(fileName, uint8Array, {
        contentType: file.type,
        upsert: false
      });

    if (uploadError) {
      console.error('Storage upload error for client logo:', uploadError);
      return c.json({ error: `Upload failed: ${uploadError.message}` }, 500);
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from(CLIENTS_BUCKET_NAME)
      .getPublicUrl(fileName);

    // Get current max order
    const allClients = await kv.getByPrefix('client:');
    const maxOrder = allClients.length > 0 
      ? Math.max(...allClients.map((c: any) => c.order || 0))
      : -1;

    // Save to KV with order
    const clientId = `${timestamp}-${randomString}`;
    const client = {
      id: clientId,
      name: name.trim(),
      logoUrl: publicUrl,
      fileName: fileName,
      order: maxOrder + 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    await kv.set(`client:${clientId}`, client);

    return c.json({ 
      success: true, 
      client
    });
  } catch (error) {
    console.error('Client upload error:', error);
    return c.json({ error: `Server error: ${error.message}` }, 500);
  }
});

// Get all client logos
app.get("/make-server-176c04f1/clients", async (c) => {
  try {
    const clients = await kv.getByPrefix('client:');
    
    // Sort by order ascending (or by createdAt if order is missing)
    const sortedClients = clients.sort((a: any, b: any) => {
      if (a.order !== undefined && b.order !== undefined) {
        return a.order - b.order;
      }
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    });

    return c.json({ 
      success: true, 
      clients: sortedClients
    });
  } catch (error) {
    console.error('Error fetching clients:', error);
    return c.json({ error: `Server error: ${error.message}` }, 500);
  }
});

// Delete client logo
app.delete("/make-server-176c04f1/clients/:clientId", async (c) => {
  try {
    const clientId = c.req.param('clientId');
    
    // Get client data
    const client = await kv.get(`client:${clientId}`);
    
    if (!client) {
      return c.json({ error: 'Client not found' }, 404);
    }

    // Delete from storage
    const { error: storageError } = await supabase.storage
      .from(CLIENTS_BUCKET_NAME)
      .remove([client.fileName]);

    if (storageError) {
      console.error('Storage delete error for client logo:', storageError);
      return c.json({ error: `Delete failed: ${storageError.message}` }, 500);
    }

    // Delete from KV
    await kv.del(`client:${clientId}`);

    return c.json({ success: true });
  } catch (error) {
    console.error('Client delete error:', error);
    return c.json({ error: `Server error: ${error.message}` }, 500);
  }
});

// Update client (name and/or logo)
app.put("/make-server-176c04f1/clients/:clientId", async (c) => {
  try {
    const clientId = c.req.param('clientId');
    const formData = await c.req.formData();
    const name = formData.get('name') as string;
    const file = formData.get('file') as File | null;
    
    // Get existing client
    const existingClient = await kv.get(`client:${clientId}`);
    
    if (!existingClient) {
      return c.json({ error: 'Client not found' }, 404);
    }

    let logoUrl = existingClient.logoUrl;
    let fileName = existingClient.fileName;

    // If new file is provided, upload it and delete old one
    if (file && file.size > 0) {
      // Upload new file
      const timestamp = Date.now();
      const randomString = Math.random().toString(36).substring(7);
      const fileExt = file.name.split('.').pop();
      const newFileName = `client-${timestamp}-${randomString}.${fileExt}`;

      const arrayBuffer = await file.arrayBuffer();
      const uint8Array = new Uint8Array(arrayBuffer);

      const { error: uploadError } = await supabase.storage
        .from(CLIENTS_BUCKET_NAME)
        .upload(newFileName, uint8Array, {
          contentType: file.type,
          upsert: false
        });

      if (uploadError) {
        console.error('Storage upload error for updated client logo:', uploadError);
        return c.json({ error: `Upload failed: ${uploadError.message}` }, 500);
      }

      // Delete old file
      await supabase.storage
        .from(CLIENTS_BUCKET_NAME)
        .remove([existingClient.fileName]);

      // Get new public URL
      const { data: { publicUrl } } = supabase.storage
        .from(CLIENTS_BUCKET_NAME)
        .getPublicUrl(newFileName);

      logoUrl = publicUrl;
      fileName = newFileName;
    }

    // Update client data
    const updatedClient = {
      ...existingClient,
      name: name || existingClient.name,
      logoUrl,
      fileName,
      updatedAt: new Date().toISOString()
    };

    // Save to KV
    await kv.set(`client:${clientId}`, updatedClient);

    return c.json({ 
      success: true, 
      client: updatedClient
    });
  } catch (error) {
    console.error('Client update error:', error);
    return c.json({ error: `Server error: ${error.message}` }, 500);
  }
});

// Reorder clients
app.post("/make-server-176c04f1/clients/reorder", async (c) => {
  try {
    const { orderedIds } = await c.req.json();
    
    if (!Array.isArray(orderedIds)) {
      return c.json({ error: 'orderedIds must be an array' }, 400);
    }

    // Get all clients
    const clients = await kv.getByPrefix('client:');
    
    // Update order for each client
    const updates = orderedIds.map(async (clientId: string, index: number) => {
      const client = clients.find((c: any) => c.id === clientId);
      if (client) {
        const updatedClient = {
          ...client,
          order: index,
          updatedAt: new Date().toISOString()
        };
        await kv.set(`client:${clientId}`, updatedClient);
        return updatedClient;
      }
      return null;
    });

    await Promise.all(updates);

    return c.json({ success: true });
  } catch (error) {
    console.error('Reorder error:', error);
    return c.json({ error: `Server error: ${error.message}` }, 500);
  }
});

// ============ BLOG ENDPOINTS ============

// Create blog post
app.post("/make-server-176c04f1/blog/posts", async (c) => {
  try {
    const formData = await c.req.formData();
    const title = formData.get('title') as string;
    const slug = formData.get('slug') as string;
    const excerpt = formData.get('excerpt') as string;
    const content = formData.get('content') as string;
    const coverImageAlt = formData.get('coverImageAlt') as string;
    const metaTitle = formData.get('metaTitle') as string;
    const metaDescription = formData.get('metaDescription') as string;
    const author = formData.get('author') as string;
    const readTime = parseInt(formData.get('readTime') as string) || 5;
    const status = formData.get('status') as string;
    const scheduledFor = formData.get('scheduledFor') as string;
    const file = formData.get('file') as File;
    
    if (!title || !slug || !excerpt || !content || !file) {
      return c.json({ error: 'Required fields missing' }, 400);
    }

    // Upload cover image
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(7);
    const fileExt = file.name.split('.').pop();
    const fileName = `blog-${timestamp}-${randomString}.${fileExt}`;

    const arrayBuffer = await file.arrayBuffer();
    const uint8Array = new Uint8Array(arrayBuffer);

    const { error: uploadError } = await supabase.storage
      .from(BLOG_BUCKET_NAME)
      .upload(fileName, uint8Array, {
        contentType: file.type,
        upsert: false
      });

    if (uploadError) {
      console.error('Blog cover upload error:', uploadError);
      return c.json({ error: `Upload failed: ${uploadError.message}` }, 500);
    }

    const { data: { publicUrl } } = supabase.storage
      .from(BLOG_BUCKET_NAME)
      .getPublicUrl(fileName);

    // Create post
    const postId = `${timestamp}-${randomString}`;
    const now = new Date().toISOString();
    
    const post = {
      id: postId,
      title: title.trim(),
      slug: slug.trim(),
      excerpt: excerpt.trim(),
      content: content.trim(),
      coverImage: publicUrl,
      coverImageAlt: coverImageAlt || title,
      fileName: fileName,
      metaTitle: metaTitle || title,
      metaDescription: metaDescription || excerpt,
      author: author || 'Grupo Mercatta',
      readTime,
      status: status || 'draft',
      scheduledFor: scheduledFor || null,
      publishedAt: status === 'published' ? now : null,
      createdAt: now,
      updatedAt: now
    };

    await kv.set(`blog:${postId}`, post);

    return c.json({ success: true, post });
  } catch (error) {
    console.error('Blog post creation error:', error);
    return c.json({ error: `Server error: ${error.message}` }, 500);
  }
});

// Get all blog posts (with optional status filter)
app.get("/make-server-176c04f1/blog/posts", async (c) => {
  try {
    const status = c.req.query('status');
    let posts = await kv.getByPrefix('blog:');
    
    // Filter by status if provided
    if (status) {
      posts = posts.filter((p: any) => p.status === status);
    }
    
    // Sort by publishedAt desc (or createdAt if not published)
    posts.sort((a: any, b: any) => {
      const dateA = new Date(a.publishedAt || a.createdAt).getTime();
      const dateB = new Date(b.publishedAt || b.createdAt).getTime();
      return dateB - dateA;
    });

    return c.json({ success: true, posts });
  } catch (error) {
    console.error('Error fetching blog posts:', error);
    return c.json({ error: `Server error: ${error.message}` }, 500);
  }
});

// Get single blog post by slug
app.get("/make-server-176c04f1/blog/posts/:slug", async (c) => {
  try {
    const slug = c.req.param('slug');
    const posts = await kv.getByPrefix('blog:');
    const post = posts.find((p: any) => p.slug === slug);
    
    if (!post) {
      return c.json({ error: 'Post not found' }, 404);
    }

    // Only return published posts to public
    if (post.status !== 'published') {
      return c.json({ error: 'Post not found' }, 404);
    }

    return c.json({ success: true, post });
  } catch (error) {
    console.error('Error fetching blog post:', error);
    return c.json({ error: `Server error: ${error.message}` }, 500);
  }
});

// Update blog post
app.put("/make-server-176c04f1/blog/posts/:postId", async (c) => {
  try {
    const postId = c.req.param('postId');
    const formData = await c.req.formData();
    
    const existingPost = await kv.get(`blog:${postId}`);
    if (!existingPost) {
      return c.json({ error: 'Post not found' }, 404);
    }

    let coverImage = existingPost.coverImage;
    let fileName = existingPost.fileName;

    // Upload new cover image if provided
    const file = formData.get('file') as File | null;
    if (file && file.size > 0) {
      const timestamp = Date.now();
      const randomString = Math.random().toString(36).substring(7);
      const fileExt = file.name.split('.').pop();
      const newFileName = `blog-${timestamp}-${randomString}.${fileExt}`;

      const arrayBuffer = await file.arrayBuffer();
      const uint8Array = new Uint8Array(arrayBuffer);

      const { error: uploadError } = await supabase.storage
        .from(BLOG_BUCKET_NAME)
        .upload(newFileName, uint8Array, {
          contentType: file.type,
          upsert: false
        });

      if (uploadError) {
        console.error('Blog cover update error:', uploadError);
        return c.json({ error: `Upload failed: ${uploadError.message}` }, 500);
      }

      // Delete old file
      await supabase.storage
        .from(BLOG_BUCKET_NAME)
        .remove([existingPost.fileName]);

      const { data: { publicUrl } } = supabase.storage
        .from(BLOG_BUCKET_NAME)
        .getPublicUrl(newFileName);

      coverImage = publicUrl;
      fileName = newFileName;
    }

    const title = formData.get('title') as string;
    const slug = formData.get('slug') as string;
    const status = formData.get('status') as string;
    const now = new Date().toISOString();

    // Update published date if status changed to published
    let publishedAt = existingPost.publishedAt;
    if (status === 'published' && existingPost.status !== 'published') {
      publishedAt = now;
    }

    const updatedPost = {
      ...existingPost,
      title: title || existingPost.title,
      slug: slug || existingPost.slug,
      excerpt: formData.get('excerpt') as string || existingPost.excerpt,
      content: formData.get('content') as string || existingPost.content,
      coverImage,
      fileName,
      coverImageAlt: formData.get('coverImageAlt') as string || existingPost.coverImageAlt,
      metaTitle: formData.get('metaTitle') as string || existingPost.metaTitle,
      metaDescription: formData.get('metaDescription') as string || existingPost.metaDescription,
      author: formData.get('author') as string || existingPost.author,
      readTime: parseInt(formData.get('readTime') as string) || existingPost.readTime,
      status: status || existingPost.status,
      scheduledFor: formData.get('scheduledFor') as string || existingPost.scheduledFor,
      publishedAt,
      updatedAt: now
    };

    await kv.set(`blog:${postId}`, updatedPost);

    return c.json({ success: true, post: updatedPost });
  } catch (error) {
    console.error('Blog post update error:', error);
    return c.json({ error: `Server error: ${error.message}` }, 500);
  }
});

// Delete blog post
app.delete("/make-server-176c04f1/blog/posts/:postId", async (c) => {
  try {
    const postId = c.req.param('postId');
    const post = await kv.get(`blog:${postId}`);
    
    if (!post) {
      return c.json({ error: 'Post not found' }, 404);
    }

    // Delete cover image
    await supabase.storage
      .from(BLOG_BUCKET_NAME)
      .remove([post.fileName]);

    // Delete post
    await kv.del(`blog:${postId}`);

    return c.json({ success: true });
  } catch (error) {
    console.error('Blog post delete error:', error);
    return c.json({ error: `Server error: ${error.message}` }, 500);
  }
});

// Auto-publish scheduled posts (called by cron or manually)
app.post("/make-server-176c04f1/blog/publish-scheduled", async (c) => {
  try {
    const posts = await kv.getByPrefix('blog:');
    const now = new Date();
    let publishedCount = 0;

    for (const post of posts) {
      if (post.status === 'scheduled' && post.scheduledFor) {
        const scheduledDate = new Date(post.scheduledFor);
        
        if (scheduledDate <= now) {
          // Publish the post
          const updatedPost = {
            ...post,
            status: 'published',
            publishedAt: now.toISOString(),
            updatedAt: now.toISOString()
          };
          
          await kv.set(`blog:${post.id}`, updatedPost);
          publishedCount++;
          console.log(`Published scheduled post: ${post.title}`);
        }
      }
    }

    return c.json({ 
      success: true, 
      message: `Published ${publishedCount} scheduled post(s)`,
      publishedCount 
    });
  } catch (error) {
    console.error('Auto-publish error:', error);
    return c.json({ error: `Server error: ${error.message}` }, 500);
  }
});

Deno.serve(app.fetch);