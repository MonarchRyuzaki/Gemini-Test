import { Worker } from "bullmq";
import fs from "fs/promises";
import { uploadToCloudinary } from "./cloudinary.js";
import { redisConnection } from "./redis.js";

const worker = new Worker(
  "media-process",
  async (job) => {
    const jobData = job.data;
    console.log(`Processing job ${job.id} with data`);
    const fileBufferBase64 = await fs.readFile(jobData.file.path, "base64");
    const cloudinaryResult = await uploadToCloudinary(fileBufferBase64, {
      mimeType: jobData.file.mimeType,
      resourceType: jobData.file.mediaType,
    });
    jobData.file.cloudinaryUrl = cloudinaryResult.url;
    jobData.file.cloudinaryPublicId = cloudinaryResult.public_id;
    console.log(`Job ${job.id} processed successfully!`);
    console.log(`Write this data to a file or database:`, jobData);
    await fs.unlink(jobData.file.path); // Clean up the temporary file
  },
  {
    connection: redisConnection,
    concurrency: 5,
  }
);

worker.on("completed", (job) => {
  console.log(`Job ${job.id} completed successfully!`);
});
worker.on("failed", (job, err) => {
  console.error(`Job ${job.id} failed with error: ${err.message}`);
});
worker.on("error", (err) => {
  console.error(`Worker encountered an error: ${err.message}`);
});
