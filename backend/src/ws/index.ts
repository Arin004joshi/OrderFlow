import "dotenv/config";
import { WebSocketServer, WebSocket } from "ws";
import { createRedisClient } from "../lib/redis.js";
import type { ClientMessage } from "../types/order.js";

const wsPort = Number(process.env.WS_PORT);
if (!Number.isInteger(wsPort) || wsPort < 1 || wsPort > 65535) {
  throw new Error("WS_PORT must be a valid TCP port");
}

const wss = new WebSocketServer({ port: wsPort });

// a redis client to retrieve all the 'published' items(i do not know what are they called) from the engine/index.ts
const subClient = await createRedisClient();

// market -> the number of clients connected to that 'market'
const subscriptions = new Map<string, Set<WebSocket>>();

// when a client connects to localhost:8080, 'connection' triggers and and hands you their personal socket object 'ws'
wss.on("connection", (ws) => {
  console.log("Client connected");

  // this is what the user asks for:-
  ws.on("message", (rawdata) => {
    try {
      const data: ClientMessage = JSON.parse(rawdata.toString());
      if (!data.market || typeof data.market !== "string") return;
      const normalizedMarket = data.market.trim().toUpperCase();
      if (data.action === "SUBSCRIBE") {
        let clients = subscriptions.get(normalizedMarket);
        if (!clients) {
          clients = new Set<WebSocket>();
          subscriptions.set(normalizedMarket, clients);
        }
        clients.add(ws);
      } else if(data.action === 'UNSUBSCRIBE'){
        subscriptions.get(normalizedMarket)?.delete(ws);
      }
    } catch (error) {
      console.log("Internal Server Error");
    }
  });

  // this is when the user leaves:-
  ws.on("close", () => {
    for (const clients of subscriptions.values()) {
      clients.delete(ws);
    }
  });
});

// message refers to the JSON.stringify() arg that have been passed during publishing
// channel refers to the 'orderbook:{normalizedmarket}' that that have been passed during publishing
await subClient.pSubscribe(`orderbook:*`, (message, channel) => {
  try {
    const data = JSON.parse(message);
    console.log(`Received update from [${channel}]`, data);

    const market = channel.replace("orderbook:", "");
    const subscribers = subscriptions.get(market);

    if (!subscribers) {
      return;
    }

    // now we need to send to those clients that are connected to a specific 'market' market
    for (const client of subscribers) {
      if (client.readyState === WebSocket.OPEN) {
        client.send(message);
      }
    }
  } catch (error: any) {
    console.error(`Failed to process message from ${channel}:`, error);
  }
});
