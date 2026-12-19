import type { Request, Response } from "express-serve-static-core";
import { generateToken } from "../lib/utils.js";

export const signup = async (req: Request, res: Response) => {
  const { userId } = req.body;
  try {
    generateToken(userId, res);
    return res.json({ message: "Test cookie set!" });
  } catch (error: any) {
    console.log("Error in the createOrder controller", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
};