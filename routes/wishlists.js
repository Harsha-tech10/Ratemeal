import express from "express";
import Wishlist from "../models/wishlists.js";
import { protect } from "../middleware/authMiddleware.js";
import { handleRouteError, sendNotFound } from "../utils/routeErrors.js";
import {
    isValidObjectId,
    validateWishlistPayload
} from "../utils/requestValidation.js";

export const router = express.Router();

// GET all wishlists (Handles Filtering, Sorting, and Populating Relationships)
router.get("/", async (req, res) => {
    try {
        const query = {};

        if (req.query.restaurant) {
            if (!isValidObjectId(req.query.restaurant)) {
                return res.status(400).json({ message: "Restaurant filter must be a valid restaurant id" });
            }

            query.restName = req.query.restaurant;
        }

        if (req.query.priority) {
            query.priority = req.query.priority;
        }

        let items = await Wishlist.find(query)
            .populate("restName")
            .sort({ addedDate: -1 });
        res.json(items);
    } catch (err) {
        handleRouteError(res, err, "Unable to load wishlist items");
    }
});

// POST to wishlist
router.post("/", protect, async (req, res) => {
    try {
        const validated = validateWishlistPayload(req.body);
        if (validated.message) {
            return res.status(400).json({ message: validated.message });
        }

        let newItem = new Wishlist(validated.value);
        let saved = await newItem.save();
        let populated = await saved.populate("restName");
        res.status(201).json(populated);
    } catch (err) {
        handleRouteError(res, err, "Unable to add wishlist item");
    }
});

// PUT (Update) a wishlist item
router.put("/:id", protect, async (req, res) => {
    try {
        const validated = validateWishlistPayload(req.body);
        if (validated.message) {
            return res.status(400).json({ message: validated.message });
        }

        let updated = await Wishlist.findByIdAndUpdate(
            req.params.id,
            validated.value,
            { returnDocument: "after", runValidators: true }
        ).populate("restName");
        if (!updated) {
            return sendNotFound(res, "Wishlist item");
        }

        res.json(updated);
    } catch (err) {
        handleRouteError(res, err, "Unable to update wishlist item");
    }
});

// DELETE from wishlist
router.delete("/:id", protect, async (req, res) => {
    try {
        let deleted = await Wishlist.findByIdAndDelete(req.params.id);
        if (!deleted) {
            return sendNotFound(res, "Wishlist item");
        }

        res.json({ message: "Removed from wishlist" });
    } catch (err) {
        handleRouteError(res, err, "Unable to delete wishlist item");
    }
});
