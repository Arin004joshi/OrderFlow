import { generateToken } from "../lib/utils.js";
export const signup = async (req, res) => {
    const { userId } = req.body;
    try {
        generateToken(userId, res);
        return res.json({ message: "Test cookie set!" });
    }
    catch (error) {
        console.log("Error in the createOrder controller", error.message);
        res.status(500).json({ message: "Internal Server Error" });
    }
};
//# sourceMappingURL=auth.controllers.js.map