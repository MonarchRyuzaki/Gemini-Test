import dotenv from "dotenv";
dotenv.config();

export const redisConnection = {
  port: process.env.REDIS_PORT,
  host: process.env.REDIS_HOST,
  password: process.env.REDIS_PASSWORD,
  username: "default",
};