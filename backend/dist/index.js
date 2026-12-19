import dotenv from "dotenv";
dotenv.config();
import express, {} from "express";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/auth.routes.js";
import orderRoutes from "./routes/order.routes.js";
import { createRedisClient } from "./lib/redis.js";
const app = express();
app.use(express.json());
app.use(cookieParser());
app.use("/api/v1", authRoutes);
app.use("/api/v1", orderRoutes);
const port = 3000;
app.get("/", (req, res) => {
    res.json({ message: "Server is running!" });
});
// Health check endpoint
app.get("/health", (req, res) => {
    res.json({
        status: "OK",
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV || "development",
    });
});
app.listen(port, () => {
    console.log("Server running at port ", port);
});
//# sourceMappingURL=index.js.map