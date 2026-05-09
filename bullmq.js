import { Queue } from "bullmq";
import { redisConnection } from "./redis.js";

export const mediaQueue = new Queue("media-process", {
  connection: redisConnection,
});
