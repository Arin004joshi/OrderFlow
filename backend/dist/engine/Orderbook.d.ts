import type { Order } from "../types/order.js";
import type { Trade } from "../types/order.js";
export declare class Orderbook {
    bids: Order[];
    asks: Order[];
    addOrder(incomingOrder: Order): Trade[];
}
//# sourceMappingURL=Orderbook.d.ts.map