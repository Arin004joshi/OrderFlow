import "dotenv/config";
import { createClient } from "redis";

const redisUrl = process.env.REDIS_URL || "";
if (!redisUrl) {
  throw new Error("REDIS_URL is required");
}

export async function createRedisClient() {
  const redisClient = createClient({
    url: redisUrl,
  }).on("error", (err) => console.error("Redis Client Error:", err));

  await redisClient.connect();
  console.log("Redis and Queue clients connected");
  return redisClient;
}

export const redisClient = await createRedisClient();