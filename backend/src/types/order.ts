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

export interface ClientMessage {
  action: "SUBSCRIBE" | "UNSUBSCRIBE";
  market: string;
}
