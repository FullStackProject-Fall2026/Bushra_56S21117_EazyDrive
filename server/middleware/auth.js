import jwt from 'jsonwebtoken';
import UserModel from '../models/Users.js';

// protect: the request must carry a valid token (Authorization: Bearer <token>)
export const protect = async (req, res, next) => {
    try {
        const header = req.headers.authorization || "";
        const token = header.startsWith("Bearer ") ? header.split(" ")[1] : null;
        if (!token) {
            return res.status(401).send({ message: "Not logged in" });
        }
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await UserModel.findById(decoded.id).select("-password");
        if (!user) {
            return res.status(401).send({ message: "User no longer exists" });
        }
        req.user = user;   // the routes after this can use req.user
        next();
    }
    catch (error) {
        res.status(401).send({ message: "Invalid or expired token" });
    }
};

// adminOnly: runs after protect, only role "admin" can continue
export const adminOnly = (req, res, next) => {
    if (req.user?.role !== "admin") {
        return res.status(403).send({ message: "Admin only" });
    }
    next();
};