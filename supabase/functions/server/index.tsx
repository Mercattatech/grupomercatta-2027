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

async function initializeStorage() {
  try {
    const { data: buckets } = await supabase.storage.listBuckets();
    const bucketExists = buckets?.some(bucket => bucket.name === BUCKET_NAME);
    const clientsBucketExists = buckets?.some(bucket => bucket.name === CLIENTS_BUCKET_NAME);
    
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

Deno.serve(app.fetch);