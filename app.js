import cors from "cors";
import express from "express";
import mongoose from "mongoose";

import { router as authRoutes } from "./routes/auth.js";
import { router as foodRoutes } from "./routes/foods.js";
import { router as restaurantRoutes } from "./routes/restaurants.js";
import { router as wishlistRoutes } from "./routes/wishlists.js";

export function createApp() {
    const app = express();
    const clientUrl = process.env.CLIENT_URL || "http://localhost:5174";

    app.use(cors({
        origin: clientUrl,
        credentials: true
    }));
    app.use(express.json());
    app.use((req, res, next) => {
        console.log(`Request: ${req.method} for ${req.path}`);
        next();
    });

    app.use("/api/auth", authRoutes);
    app.use("/api/meals", foodRoutes);
    app.use("/api/restaurants", restaurantRoutes);
    app.use("/api/wishlists", wishlistRoutes);

    return app;
}

export async function connectDB() {
    const mongoUri = process.env.MONGODB_URI;

    if (!mongoUri) {
        throw new Error("Missing MONGODB_URI. Add it to your environment or .env file.");
    }

    await mongoose.connect(mongoUri);
}

export async function disconnectDB() {
    if (mongoose.connection.readyState !== 0) {
        await mongoose.disconnect();
    }
}
