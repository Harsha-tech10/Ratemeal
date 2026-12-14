import mongoose from "mongoose";

export function isNonEmptyString(value) {
    return typeof value === "string" && value.trim().length > 0;
}

export function toTrimmedString(value) {
    return typeof value === "string" ? value.trim() : "";
}

export function toOptionalNumber(value) {
    if (value === undefined || value === null || value === "") {
        return undefined;
    }

    return Number(value);
}

export function toOptionalDate(value) {
    if (!value) {
        return undefined;
    }

    const parsed = new Date(value);
    return Number.isNaN(parsed.valueOf()) ? null : parsed;
}

export function isValidObjectId(value) {
    return mongoose.Types.ObjectId.isValid(value);
}

export function validateRestaurantPayload(payload = {}) {
    const restName = toTrimmedString(payload.restName);
    const cuisine = toTrimmedString(payload.cuisine);
    const rating = toOptionalNumber(payload.rating);
    const visitDate = toOptionalDate(payload.visitDate);

    if (!isNonEmptyString(restName)) {
        return { message: "Restaurant name is required" };
    }

    if (rating !== undefined && (!Number.isFinite(rating) || rating < 1 || rating > 10)) {
        return { message: "Rating must be a number from 1 to 10" };
    }

    if (payload.visitDate && visitDate === null) {
        return { message: "Visit date must be a valid date" };
    }

    return {
        value: {
            restName,
            cuisine: cuisine || undefined,
            rating,
            visitDate: visitDate || undefined
        }
    };
}

export function validateMealPayload(payload = {}) {
    const restName = payload.restName;
    const meal = toTrimmedString(payload.meal);
    const comments = toTrimmedString(payload.comments);
    const rating = toOptionalNumber(payload.rating);
    const visitDate = toOptionalDate(payload.visitDate);

    if (!isValidObjectId(restName)) {
        return { message: "A valid restaurant is required" };
    }

    if (!isNonEmptyString(meal)) {
        return { message: "Meal name is required" };
    }

    if (rating !== undefined && (!Number.isFinite(rating) || rating < 1 || rating > 10)) {
        return { message: "Rating must be a number from 1 to 10" };
    }

    if (payload.visitDate && visitDate === null) {
        return { message: "Visit date must be a valid date" };
    }

    return {
        value: {
            restName,
            meal,
            rating,
            comments: comments || undefined,
            visitDate: visitDate || undefined
        }
    };
}

export function validateWishlistPayload(payload = {}) {
    const restName = payload.restName;
    const priority = payload.priority || undefined;
    const notes = toTrimmedString(payload.notes);
    const addedDate = toOptionalDate(payload.addedDate);
    const validPriorities = new Set(["Soon", "Later", "Whenever"]);

    if (!isValidObjectId(restName)) {
        return { message: "A valid restaurant is required" };
    }

    if (priority !== undefined && !validPriorities.has(priority)) {
        return { message: "Priority must be Soon, Later, or Whenever" };
    }

    if (payload.addedDate && addedDate === null) {
        return { message: "Added date must be a valid date" };
    }

    return {
        value: {
            restName,
            priority,
            notes: notes || undefined,
            addedDate: addedDate || undefined
        }
    };
}

export function validatePaginationQuery(query = {}) {
    const page = query.page === undefined ? 1 : Number(query.page);
    const limit = query.limit === undefined ? undefined : Number(query.limit);

    if (!Number.isInteger(page) || page < 1) {
        return { message: "Page must be a positive integer" };
    }

    if (limit !== undefined && (!Number.isInteger(limit) || limit < 1)) {
        return { message: "Limit must be a positive integer" };
    }

    return {
        value: {
            page,
            limit
        }
    };
}
