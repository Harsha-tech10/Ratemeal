import express from "express";
import Food from "../models/food.js";
import { protect } from "../middleware/authMiddleware.js";
import { handleRouteError, sendNotFound } from "../utils/routeErrors.js";
import {
    isValidObjectId,
    validateMealPayload,
    validatePaginationQuery
} from "../utils/requestValidation.js";

export const router = express.Router();

// Middleware that runs for ALL routes in this router
router.use((req, res, next) => {
    console.log(`Food route: ${req.method} ${req.originalUrl}`);
    console.log(`Time: ${new Date().toISOString()}`);
    next();
});

// GET all foods (with filtering, search, sorting, pagination, and population)
router.get("/", async (req, res) => {
    try {
        const query = {};
        const pagination = validatePaginationQuery(req.query);

        if (pagination.message) {
            return res.status(400).json({ message: pagination.message });
        }

        if (req.query.restaurant) {
            if (!isValidObjectId(req.query.restaurant)) {
                return res.status(400).json({ message: "Restaurant filter must be a valid restaurant id" });
            }

            query.restName = req.query.restaurant;
        }

        if (req.query.search) {
            query.meal = { $regex: req.query.search, $options: "i" };
        }

        let foods = await Food.find(query).populate("restName");

        if (req.query.sort && !["asc", "desc", "true"].includes(req.query.sort)) {
            return res.status(400).json({ message: "Sort must be asc or desc" });
        }

        if (req.query.sort === "desc") {
            foods = foods.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        } else if (req.query.sort) {
            foods = foods.sort((a, b) => (a.rating || 0) - (b.rating || 0));
        }

        let { page, limit } = pagination.value;
        limit = limit || foods.length;
        let start = (page - 1) * limit;
        let end = start + limit;

        foods = foods.slice(start, end);

        res.json(foods);

    } catch (err) {
        handleRouteError(res, err, "Unable to load meals");
    }
});

// GET one food
router.get("/:id", async (req, res) => {
    try {
        let food = await Food.findById(req.params.id).populate("restName");
        if (!food) {
            return sendNotFound(res, "Meal");
        }

        res.json(food);
    } catch (err) {
        handleRouteError(res, err, "Unable to load meal");
    }
});

// POST create food
router.post("/", protect, async (req, res) => {
    try {
        const validated = validateMealPayload(req.body);
        if (validated.message) {
            return res.status(400).json({ message: validated.message });
        }

        let newFood = new Food(validated.value);
        let saved = await newFood.save();
        let populated = await saved.populate("restName");
        res.status(201).json(populated);
    } catch (err) {
        handleRouteError(res, err, "Unable to create meal");
    }
});

// PUT update food
router.put("/:id", protect, async (req, res) => {
    try {
        const validated = validateMealPayload(req.body);
        if (validated.message) {
            return res.status(400).json({ message: validated.message });
        }

        let updated = await Food.findByIdAndUpdate(
            req.params.id,
            validated.value,
            { returnDocument: "after", runValidators: true }
        ).populate("restName");
        if (!updated) {
            return sendNotFound(res, "Meal");
        }

        res.json(updated);
    } catch (err) {
        handleRouteError(res, err, "Unable to update meal");
    }
});

// DELETE food
router.delete("/:id", protect, async (req, res) => {
    try {
        let deleted = await Food.findByIdAndDelete(req.params.id);
        if (!deleted) {
            return sendNotFound(res, "Meal");
        }

        res.json({ message: "Food deleted" });
    } catch (err) {
        handleRouteError(res, err, "Unable to delete meal");
    }
});
