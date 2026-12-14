import express from "express";
import Restaurant from "../models/restaurant.js";
import { protect } from "../middleware/authMiddleware.js";
import { handleRouteError, sendNotFound } from "../utils/routeErrors.js";
import { validateRestaurantPayload } from "../utils/requestValidation.js";

export const router = express.Router();

// Middleware that runs for ALL routes in this router
router.use((req, res, next) => {
    console.log(`Restaurant route: ${req.method} ${req.originalUrl}`);
    console.log(`Time: ${new Date().toISOString()}`);
    next();
});

// GET all restaurants
router.get("/", async (req, res) => {
    try {
        const query = {};

        if (req.query.search) {
            query.$or = [
                { restName: { $regex: req.query.search, $options: "i" } },
                { cuisine: { $regex: req.query.search, $options: "i" } }
            ];
        }

        let data = await Restaurant.find(query);
        res.json(data);
    } catch (err) {
        handleRouteError(res, err, "Unable to load restaurants");
    }
});

// GET one restaurant
router.get("/:id", async (req, res) => {
    try {
        let data = await Restaurant.findById(req.params.id);
        if (!data) {
            return sendNotFound(res, "Restaurant");
        }

        res.json(data);
    } catch (err) {
        handleRouteError(res, err, "Unable to load restaurant");
    }
});

// POST
router.post("/", protect, async (req, res) => {
    try {
        const validated = validateRestaurantPayload(req.body);
        if (validated.message) {
            return res.status(400).json({ message: validated.message });
        }

        let newItem = new Restaurant(validated.value);
        let saved = await newItem.save();
        res.status(201).json(saved);
    } catch (err) {
        handleRouteError(res, err, "Unable to create restaurant");
    }
});

// PUT
router.put("/:id", protect, async (req, res) => {
    try {
        const validated = validateRestaurantPayload(req.body);
        if (validated.message) {
            return res.status(400).json({ message: validated.message });
        }

        let updated = await Restaurant.findByIdAndUpdate(
            req.params.id,
            validated.value,
            { returnDocument: "after", runValidators: true }
        );
        if (!updated) {
            return sendNotFound(res, "Restaurant");
        }

        res.json(updated);
    } catch (err) {
        handleRouteError(res, err, "Unable to update restaurant");
    }
});

// DELETE
router.delete("/:id", protect, async (req, res) => {
    try {
        let deleted = await Restaurant.findByIdAndDelete(req.params.id);
        if (!deleted) {
            return sendNotFound(res, "Restaurant");
        }

        res.json({ message: "Deleted" });
    } catch (err) {
        handleRouteError(res, err, "Unable to delete restaurant");
    }
});
