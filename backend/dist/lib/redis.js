import { createClient } from "redis";
export async function createRedisClient() {
    const redisClient = createClient({
        url: process.env.REDIS_URL || "redis://localhost:6379",
    }).on("error", (err) => console.error("Redis Client Error:", err));
    await redisClient.connect();
    console.log("Redis and Queue clients connected");
    return redisClient;
}
export const redisClient = await createRedisClient();
//# sourceMappingURL=redis.js.map