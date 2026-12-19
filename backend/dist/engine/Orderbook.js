export class Orderbook {
    // decreasing in order because if someone wants to "ask"/"sell" then they might get the best trade with bids[0]
    bids = [];
    // increasing in order for same reason
    asks = [];
    // incoming orders - takerOrder; already resting orders i.e. best(Ask/Bid) - makerOrder
    addOrder(incomingOrder) {
        const trades = [];
        if (incomingOrder.side.side === "bid") {
            while (incomingOrder.quantity > 0 && this.asks.length > 0) {
                const bestAsk = this.asks[0];
                if (!bestAsk || bestAsk.price > incomingOrder.price) {
                    // no deal then
                    break;
                }
                else {
                    const matchedQty = Math.min(incomingOrder.quantity, bestAsk.quantity);
                    const trade = {
                        price: bestAsk.price,
                        quantity: matchedQty,
                        buyerId: incomingOrder.userId,
                        sellerId: bestAsk.userId,
                        takerId: incomingOrder.orderId,
                        makerId: bestAsk.orderId,
                    };
                    incomingOrder.quantity -= matchedQty;
                    bestAsk.quantity -= matchedQty;
                    if (bestAsk.quantity === 0) {
                        this.asks.shift();
                    }
                    trades.push(trade);
                }
            }
            // to build up the list of bids and asks
            if (incomingOrder.quantity > 0) {
                this.bids.push(incomingOrder);
                this.bids.sort((a, b) => b.price - a.price);
            }
        }
        else {
            while (incomingOrder.quantity > 0 && this.bids.length > 0) {
                const bestBid = this.bids[0];
                if (!bestBid || bestBid.price < incomingOrder.price) {
                    // do not make a deal
                    break;
                }
                else {
                    const matchedQty = Math.min(bestBid.quantity, incomingOrder.quantity);
                    const trade = {
                        price: bestBid.price,
                        quantity: matchedQty,
                        buyerId: bestBid.userId,
                        sellerId: incomingOrder.userId,
                        takerId: incomingOrder.orderId,
                        makerId: bestBid.orderId,
                    };
                    incomingOrder.quantity -= matchedQty;
                    bestBid.quantity -= matchedQty;
                    if (bestBid.quantity === 0) {
                        this.bids.shift();
                    }
                    trades.push(trade);
                }
            }
            if (incomingOrder.quantity > 0) {
                this.asks.push(incomingOrder);
                this.asks.sort((a, b) => a.price - b.price);
            }
        }
        return trades;
    }
}
//# sourceMappingURL=Orderbook.js.map