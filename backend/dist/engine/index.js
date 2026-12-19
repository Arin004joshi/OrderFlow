import { redisClient, createRedisClient } from "../lib/redis.js";
import { engine } from "./Engine.js";
async function startEngineWorker() {
    console.log("Matching engine worker listening on order_queue...");
    // a separate TCP connection so that other do not await for other operations like .set, .publish, .etc
    const queueClient = await createRedisClient();
    while (true) {
        try {
            const item = await queueClient.brPop("order_queue", 0);
            if (!item || !item.element) {
                continue;
            }
            // worker to place the order
            const input = JSON.parse(item?.element);
            const trades = engine.placeOrder(input.market, input.order);
            console.log(`Processed order ${input.order.orderId} in ${input.market}. Trades:`, trades);
            // worker to get the order mapped to a specific orderId
            const orderId = input.order.orderId; // this is the takerId
            const order = engine.getOrder(orderId);
            if (!order) {
                continue;
            }
            // mapping the takerId to the takerOrder/incomingOrder
            await redisClient.set(`orderId:${orderId}`, JSON.stringify(order));
            // mapping the makerId to the makerOrder/the order after the trade
            trades.forEach(async (trade) => {
                const makerOrder = engine.getOrder(trade.makerId);
                await redisClient.set(`orderId:${trade.makerId}`, JSON.stringify(makerOrder));
            });
            // worker to get the orderbook mapped to a specific market
            const normalizedMarket = input.market.trim().toUpperCase();
            const snapShot = engine.getOrderBookSnapShot(normalizedMarket);
            if (!snapShot) {
                continue;
            }
            await redisClient.set(`orderbook:${normalizedMarket}`, JSON.stringify(snapShot));
        }
        catch (error) {
            console.error("Error processing order from queue:", error);
        }
    }
}
startEngineWorker();
//# sourceMappingURL=index.js.map