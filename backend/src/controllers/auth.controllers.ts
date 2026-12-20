import type { Request, Response } from "express-serve-static-core";
import { generateToken } from "../lib/utils.js";

export const signup = async (req: Request, res: Response) => {
  const { userId } = req.body;
  try {
    const token = generateToken(userId, res);
    return res.json({ message: `Logged in as ${userId}`, token });
  } catch (error: any) {
    console.log("Error in the createOrder controller", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
};
