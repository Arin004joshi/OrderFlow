import express from "express";
import { signup } from "../controllers/auth.controllers.js";
const router = express.Router();
router.post("/dev-login", signup);
// router.post("/signup", signup);
// router.post("/signin", signup);
// router.post("/logout", logout);
export default router;
//# sourceMappingURL=auth.routes.js.map