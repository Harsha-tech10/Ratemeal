function firstValidationMessage(error) {
    return Object.values(error.errors || {})[0]?.message;
}

export function handleRouteError(res, error, fallbackMessage) {
    if (error.name === "ValidationError") {
        return res.status(400).json({
            message: firstValidationMessage(error) || "Validation failed"
        });
    }

    if (error.name === "CastError") {
        return res.status(400).json({
            message: `Invalid ${error.path || "identifier"}`
        });
    }

    return res.status(500).json({
        message: fallbackMessage
    });
}

export function sendNotFound(res, resourceName) {
    return res.status(404).json({
        message: `${resourceName} not found`
    });
}
