// this is the market router:- that it places trades in the associated orderbooks of that specific "market"
import type { Order } from "../types/order.js";
import { Orderbook } from "./Orderbook.js";

export class Engine {
  private map = new Map<string, Orderbook>(); 
  private orderMap = new Map<string, Order>();

  // engine to trade the orders
  placeOrder(market: string, order: Order) {
    this.orderMap.set(order.orderId, order);
    const normalizedMarket = market.trim().toUpperCase();
    const existingOrderbook = this.map.get(normalizedMarket);
    if (!existingOrderbook) {
      // if there is no associated book for 'market' asset then it will map a new one
      const book = new Orderbook();
      this.map.set(normalizedMarket, book);
      return book.addOrder(order);
    } else {
      return existingOrderbook.addOrder(order);
    }
  }

  // engine to get an order mapped to an orderId
  getOrder(orderId: string) {
    return this.orderMap.get(orderId);
  }

  // engine to get an orderbook mapped to a market
  getOrderBookSnapShot(market: string) {
    return this.map.get(market);
  }
}

export const engine = new Engine();
