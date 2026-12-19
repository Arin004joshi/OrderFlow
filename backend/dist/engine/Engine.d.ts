import type { Order } from "../types/order.js";
import { Orderbook } from "./Orderbook.js";
export declare class Engine {
    private map;
    private orderMap;
    placeOrder(market: string, order: Order): import("../types/order.js").Trade[];
    getOrder(orderId: string): Order | undefined;
    getOrderBookSnapShot(market: string): Orderbook | undefined;
}
export declare const engine: Engine;
//# sourceMappingURL=Engine.d.ts.map