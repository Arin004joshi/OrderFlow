// this is called declaration merging

import "express";

declare global {
  namespace Express {
    interface Request {
      userId?: string;
    }
  }
}