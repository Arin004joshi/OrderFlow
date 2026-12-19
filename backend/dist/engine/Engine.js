import { Orderbook } from "./Orderbook.js";
export class Engine {
    map = new Map();
    orderMap = new Map();
    // engine to trade the orders
    placeOrder(market, order) {
        this.orderMap.set(order.orderId, order);
        const normalizedMarket = market.trim().toUpperCase();
        const existingOrderbook = this.map.get(normalizedMarket);
        if (!existingOrderbook) {
            // if there is no associated book for 'market' asset then it will map a new one
            const book = new Orderbook();
            this.map.set(normalizedMarket, book);
            return book.addOrder(order);
        }
        else {
            return existingOrderbook.addOrder(order);
        }
    }
    // engine to get an order mapped to an orderId
    getOrder(orderId) {
        return this.orderMap.get(orderId);
    }
    // engine to get an orderbook mapped to a market
    getOrderBookSnapShot(market) {
        return this.map.get(market);
    }
}
export const engine = new Engine();
//# sourceMappingURL=Engine.js.map