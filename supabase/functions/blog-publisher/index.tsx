// Supabase Edge Function for automatic blog post publishing
// This function runs on a cron schedule: every day at 9:00 AM Brasilia time (12:00 PM UTC)

import { createClient } from "npm:@supabase/supabase-js@2";

const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
);

// KV Store functions (simplified version for this cron job)
const kv = {
  async getByPrefix(prefix: string) {
    const { data, error } = await supabase
      .from('kv_store_176c04f1')
      .select('*')
      .like('key', `${prefix}%`);
    
    if (error) throw error;
    return data?.map(row => row.value) || [];
  },
  
  async set(key: string, value: any) {
    const { error } = await supabase
      .from('kv_store_176c04f1')
      .upsert({
        key,
        value,
        updated_at: new Date().toISOString()
      });
    
    if (error) throw error;
  }
};

Deno.serve(async (req) => {
  try {
    console.log('🕐 Blog Publisher Cron Job started at:', new Date().toISOString());
    
    // Get all blog posts
    const posts = await kv.getByPrefix('blog:');
    const now = new Date();
    let publishedCount = 0;
    const publishedPosts: string[] = [];

    // Check each post for scheduled publishing
    for (const post of posts) {
      if (post.status === 'scheduled' && post.scheduledFor) {
        const scheduledDate = new Date(post.scheduledFor);
        
        // If scheduled time has passed, publish the post
        if (scheduledDate <= now) {
          const updatedPost = {
            ...post,
            status: 'published',
            publishedAt: now.toISOString(),
            updatedAt: now.toISOString()
          };
          
          await kv.set(`blog:${post.id}`, updatedPost);
          publishedCount++;
          publishedPosts.push(post.title);
          
          console.log(`✅ Published scheduled post: "${post.title}" (was scheduled for ${post.scheduledFor})`);
        }
      }
    }

    const response = {
      success: true,
      timestamp: now.toISOString(),
      message: `Blog publisher cron completed: ${publishedCount} post(s) published`,
      publishedCount,
      publishedPosts
    };

    console.log('✅ Blog Publisher Cron Job completed:', response);

    return new Response(
      JSON.stringify(response),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  } catch (error) {
    console.error('❌ Blog Publisher Cron Job error:', error);
    
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message,
        timestamp: new Date().toISOString()
      }),
      {
        status: 500,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }
});
