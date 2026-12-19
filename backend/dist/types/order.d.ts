export interface Side {
    side: "bid" | "ask";
}
export interface Order {
    orderId: string;
    userId: string;
    price: number;
    quantity: number;
    side: Side;
}
export interface Trade {
    price: number;
    quantity: number;
    buyerId: string;
    sellerId: string;
    takerId: string;
    makerId: string;
}
//# sourceMappingURL=order.d.ts.map