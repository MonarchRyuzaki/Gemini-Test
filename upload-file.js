import fs from 'fs';
import supabase from './supabaseClient.js';

async function uploadFile(bucket, filePath, localPath, contentType) {
  const fileBuffer = await fs.promises.readFile(localPath);
  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(filePath, fileBuffer, { contentType });

  if (error) throw error;
  console.log('Uploaded to:', data.path);

  const { publicURL } = supabase.storage
    .from(bucket)
    .getPublicUrl(filePath);

  console.log('Public URL:', publicURL);
  return publicURL;
}