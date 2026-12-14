import { getToken, logout } from "../auth/authService.js";

const API_BASE_URL = `${window.location.origin}/api`;

function buildUrl(endpoint, query = {}) {
    const params = new URLSearchParams();

    Object.entries(query).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
            params.set(key, value);
        }
    });

    const queryString = params.toString();
    return `${API_BASE_URL}${endpoint}${queryString ? `?${queryString}` : ""}`;
}

export async function apiRequest(endpoint, options = {}) {
    const {
        auth = false,
        query,
        headers: customHeaders = {},
        ...fetchOptions
    } = options;

    const token = getToken();
    const headers = {
        ...customHeaders
    };

    if (fetchOptions.body && !headers["Content-Type"]) {
        headers["Content-Type"] = "application/json";
    }

    if (auth && token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(buildUrl(endpoint, query), {
        ...fetchOptions,
        headers
    });

    const rawBody = await response.text();
    let data = null;

    if (rawBody) {
        try {
            data = JSON.parse(rawBody);
        } catch {
            data = { message: rawBody };
        }
    }

    if (response.status === 401) {
        logout();
        throw new Error(data?.message || "Session expired. Please log in again.");
    }

    if (!response.ok) {
        throw new Error(data?.message || data?.error || "Request failed");
    }

    return data;
}

export function getRestaurants() {
    return apiRequest("/restaurants");
}

export function getRestaurant(id) {
    return apiRequest(`/restaurants/${id}`);
}

export function createRestaurant(restaurantData) {
    return apiRequest("/restaurants", {
        method: "POST",
        auth: true,
        body: JSON.stringify(restaurantData)
    });
}

export function updateRestaurant(id, restaurantData) {
    return apiRequest(`/restaurants/${id}`, {
        method: "PUT",
        auth: true,
        body: JSON.stringify(restaurantData)
    });
}

export function deleteRestaurant(id) {
    return apiRequest(`/restaurants/${id}`, {
        method: "DELETE",
        auth: true
    });
}

export function getMeals(query = {}) {
    return apiRequest("/meals", {
        query
    });
}

export function getMeal(id) {
    return apiRequest(`/meals/${id}`);
}

export function createMeal(mealData) {
    return apiRequest("/meals", {
        method: "POST",
        auth: true,
        body: JSON.stringify(mealData)
    });
}

export function updateMeal(id, mealData) {
    return apiRequest(`/meals/${id}`, {
        method: "PUT",
        auth: true,
        body: JSON.stringify(mealData)
    });
}

export function deleteMeal(id) {
    return apiRequest(`/meals/${id}`, {
        method: "DELETE",
        auth: true
    });
}

export function getWishlists() {
    return apiRequest("/wishlists");
}

export function addToWishlist(wishlistData) {
    return apiRequest("/wishlists", {
        method: "POST",
        auth: true,
        body: JSON.stringify(wishlistData)
    });
}

export function updateWishlist(id, wishlistData) {
    return apiRequest(`/wishlists/${id}`, {
        method: "PUT",
        auth: true,
        body: JSON.stringify(wishlistData)
    });
}

export function deleteWishlist(id) {
    return apiRequest(`/wishlists/${id}`, {
        method: "DELETE",
        auth: true
    });
}
