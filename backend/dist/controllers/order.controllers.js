import { randomUUID } from "node:crypto";
import { redisClient } from "../lib/redis.js";
// creates a new order
export const createOrder = async (req, res) => {
    // for now we will place a limit order:-
    const { market, price, quantity, side } = req.body;
    try {
        const userId = req.userId;
        if (!userId) {
            return res.status(401).json({ message: "Unauthorized - No user found" });
        }
        if (!market || !price || !quantity || !side) {
            return res.status(400).json({ message: "All fields are required" });
        }
        if (typeof price != "number" || price <= 0) {
            return res.status(400).json({ message: "Price input is invalid" });
        }
        if (typeof quantity != "number" || quantity <= 0) {
            return res.status(400).json({ message: "Quantity input is invalid" });
        }
        if (side != "bid" && side != "ask") {
            return res.status(400).json({ message: "Side input is invalid" });
        }
        // after validating the inputs, order will be created
        const order = {
            orderId: randomUUID(),
            userId,
            price,
            quantity,
            side: { side: side },
        };
        // this was monolith architecture:- all the trades were happening right within the memory of this HTTP request
        // now this order shall be passed to the engine which will then further make the trade in the market's orderbook(if present)
        // const trades = engine.placeOrder(market, order);
        // now the only work of this http req is to validate the inputs; the core logic will be running in src/engine
        // now this payload will be pushed to the redis queue and will be retrieved again in the core engine
        const payload = JSON.stringify({ market, order });
        redisClient.lPush("order_queue", payload);
        res.status(202).json({ message: "order queued", orderId: order.orderId });
    }
    catch (error) {
        console.log("Error in the createOrder controller:- ", error.message);
        res.status(500).json({ message: "Internal Server Error" });
    }
};
// get an order by orderId
export const getOrderById = async (req, res) => {
    const { orderId } = req.params;
    if (typeof orderId !== "string") {
        return res.status(400).json({ message: "Invalid order ID" });
    }
    const userId = req.userId;
    const raw = await redisClient.get(`orderId:${orderId}`);
    if (!raw) {
        return res.status(404).json({ message: "No order found for this orderId" });
    }
    const order = JSON.parse(raw);
    if (!order) {
        res.status(404).json({ message: "No order found" });
    }
    if (order?.userId !== userId) {
        res.status(403).json({ message: "Unauthorized - No orders found" });
    }
    return res.status(202).json({ order: order });
};
// get the entire orderbook(all the orders) for a given market
export const getOrderBookByMarket = async (req, res) => {
    const { market } = req.params;
    try {
        if (typeof market != "string") {
            return res.status(400).json({ message: "This market do not exist" });
        }
        const normalizedMarket = market.trim().toUpperCase();
        const raw = await redisClient.get(`orderbook:${normalizedMarket}`);
        if (!raw) {
            return res
                .status(404)
                .json({ message: "No orderbook found for this market" });
        }
        const orderbook = JSON.parse(raw);
        return res
            .status(200)
            .json({ market: normalizedMarket, orderbook: orderbook });
    }
    catch (error) {
        console.log("Error in the getOrderBookByMarket controller:- ", error.message);
        res.status(500).json({ message: "Internal Server Error" });
    }
};
//# sourceMappingURL=order.controllers.js.map