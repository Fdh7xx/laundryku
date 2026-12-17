import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://rlaaixvbkjblxjyytvad.supabase.co';
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJsYWFpeHZieGtibHhqeXl0dmFkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MDAwMDAwMDAsImV4cCI6MjAxNTAwMDAwMH0.placeholder';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
});

/**
 * Upload QRIS Image File directly to Supabase Storage Bucket ("laundry-ku")
 * Returns the public URL string of the uploaded image.
 */
export async function uploadQrisToSupabaseBucket(file: File): Promise<{ success: boolean; url?: string; error?: string }> {
  try {
    const fileExt = file.name.split('.').pop() || 'png';
    const fileName = `qris-${Date.now()}-${Math.random().toString(36).substring(2, 7)}.${fileExt}`;
    const filePath = `outlet-qris/${fileName}`;
    const bucketName = 'laundry-ku';

    // Upload to Supabase Storage
    const { error: uploadError } = await supabase.storage
      .from(bucketName)
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: true,
      });

    if (uploadError) {
      console.warn('Supabase bucket upload info:', uploadError.message);
      return {
        success: false,
        error: uploadError.message,
      };
    }

    // Get public URL
    const { data: publicUrlData } = supabase.storage
      .from(bucketName)
      .getPublicUrl(filePath);

    return {
      success: true,
      url: publicUrlData.publicUrl,
    };
  } catch (err: any) {
    return {
      success: false,
      error: err?.message || 'Gagal mengunggah file ke Supabase Storage',
    };
  }
}

/**
 * Automatically delete an old QRIS image file from Supabase Storage Bucket
 */
export async function deleteQrisFromSupabaseBucket(publicUrl: string): Promise<{ success: boolean; error?: string }> {
  try {
    if (!publicUrl || !publicUrl.includes('/storage/v1/object/public/')) {
      return { success: true }; // Not a Supabase bucket URL
    }

    // URL pattern: https://<ref>.supabase.co/storage/v1/object/public/<bucketName>/<filePath>
    const urlParts = publicUrl.split('/storage/v1/object/public/')[1];
    if (!urlParts) return { success: true };

    const firstSlashIndex = urlParts.indexOf('/');
    if (firstSlashIndex === -1) return { success: true };

    const bucketName = urlParts.substring(0, firstSlashIndex);
    const filePath = urlParts.substring(firstSlashIndex + 1);

    const { error } = await supabase.storage
      .from(bucketName)
      .remove([filePath]);

    if (error) {
      console.warn('Old image deletion info:', error.message);
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err: any) {
    console.error('Failed to delete old image from bucket:', err);
    return { success: false, error: err?.message };
  }
}
