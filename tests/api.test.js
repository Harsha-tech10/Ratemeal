import test from "node:test";
import assert from "node:assert/strict";

import mongoose from "mongoose";
import request from "supertest";
import { MongoMemoryServer } from "mongodb-memory-server";

import { connectDB, createApp, disconnectDB } from "../app.js";
import Restaurant from "../models/restaurant.js";

let mongoServer;
let app;

async function registerAndLogin() {
    const response = await request(app)
        .post("/api/auth/register")
        .send({
            name: "Test User",
            email: `user-${Date.now()}-${Math.random()}@example.com`,
            password: "secret12"
        });

    assert.equal(response.status, 201);
    assert.ok(response.body.token);
    return response.body.token;
}

test.before(async () => {
    process.env.JWT_SECRET = "test-secret";
    process.env.CLIENT_URL = "http://localhost:5174";
    mongoServer = await MongoMemoryServer.create();
    process.env.MONGODB_URI = mongoServer.getUri();
    await connectDB();
    app = createApp();
});

test.after(async () => {
    await disconnectDB();
    if (mongoServer) {
        await mongoServer.stop();
    }
});

test.afterEach(async () => {
    const collections = mongoose.connection.collections;
    await Promise.all(Object.values(collections).map((collection) => collection.deleteMany({})));
});

test("registers, logs in, and returns the current user", async () => {
    const registerResponse = await request(app)
        .post("/api/auth/register")
        .send({
            name: "Codex Tester",
            email: "auth-check@example.com",
            password: "secret12"
        });

    assert.equal(registerResponse.status, 201);
    assert.equal(registerResponse.body.user.email, "auth-check@example.com");
    assert.ok(registerResponse.body.token);

    const loginResponse = await request(app)
        .post("/api/auth/login")
        .send({
            email: "auth-check@example.com",
            password: "secret12"
        });

    assert.equal(loginResponse.status, 200);
    assert.ok(loginResponse.body.token);

    const meResponse = await request(app)
        .get("/api/auth/me")
        .set("Authorization", `Bearer ${loginResponse.body.token}`);

    assert.equal(meResponse.status, 200);
    assert.equal(meResponse.body.user.email, "auth-check@example.com");
});

test("rejects unauthorized and invalid restaurant writes", async () => {
    const unauthorizedResponse = await request(app)
        .post("/api/restaurants")
        .send({ restName: "Blocked" });

    assert.equal(unauthorizedResponse.status, 401);

    const token = await registerAndLogin();
    const invalidResponse = await request(app)
        .post("/api/restaurants")
        .set("Authorization", `Bearer ${token}`)
        .send({
            restName: "",
            rating: 20
        });

    assert.equal(invalidResponse.status, 400);
    assert.match(invalidResponse.body.message, /Restaurant name is required/i);
});

test("creates and filters meals with restaurant relationships", async () => {
    const token = await registerAndLogin();

    const restaurantResponse = await request(app)
        .post("/api/restaurants")
        .set("Authorization", `Bearer ${token}`)
        .send({
            restName: "Olive Garden",
            cuisine: "Italian-American",
            rating: 8
        });

    assert.equal(restaurantResponse.status, 201);
    const restaurantId = restaurantResponse.body._id;

    const mealA = await request(app)
        .post("/api/meals")
        .set("Authorization", `Bearer ${token}`)
        .send({
            restName: restaurantId,
            meal: "Chicken Alfredo",
            rating: 9,
            comments: "Creamy pasta"
        });

    const mealB = await request(app)
        .post("/api/meals")
        .set("Authorization", `Bearer ${token}`)
        .send({
            restName: restaurantId,
            meal: "Five Cheese Ziti al Forno",
            rating: 8,
            comments: "Baked pasta"
        });

    assert.equal(mealA.status, 201);
    assert.equal(mealB.status, 201);

    const filteredResponse = await request(app)
        .get("/api/meals")
        .query({
            search: "alfredo",
            restaurant: restaurantId,
            sort: "desc"
        });

    assert.equal(filteredResponse.status, 200);
    assert.equal(filteredResponse.body.length, 1);
    assert.equal(filteredResponse.body[0].meal, "Chicken Alfredo");
    assert.equal(filteredResponse.body[0].restName.restName, "Olive Garden");
});

test("validates meal query parameters and meal payloads", async () => {
    const invalidQueryResponse = await request(app)
        .get("/api/meals")
        .query({
            restaurant: "not-an-id",
            page: 0
        });

    assert.equal(invalidQueryResponse.status, 400);

    const token = await registerAndLogin();
    const restaurant = await Restaurant.create({
        restName: "Taco Bell",
        cuisine: "Tex-Mex"
    });

    const invalidMealResponse = await request(app)
        .post("/api/meals")
        .set("Authorization", `Bearer ${token}`)
        .send({
            restName: restaurant._id.toString(),
            meal: "",
            rating: 99
        });

    assert.equal(invalidMealResponse.status, 400);
    assert.match(invalidMealResponse.body.message, /Meal name is required/i);
});

test("creates, filters, updates, and deletes wishlist items", async () => {
    const token = await registerAndLogin();
    const restaurant = await Restaurant.create({
        restName: "McDonald's",
        cuisine: "Fast Food"
    });

    const createResponse = await request(app)
        .post("/api/wishlists")
        .set("Authorization", `Bearer ${token}`)
        .send({
            restName: restaurant._id.toString(),
            priority: "Soon",
            notes: "Try the Big Mac"
        });

    assert.equal(createResponse.status, 201);

    const filterResponse = await request(app)
        .get("/api/wishlists")
        .query({
            restaurant: restaurant._id.toString(),
            priority: "Soon"
        });

    assert.equal(filterResponse.status, 200);
    assert.equal(filterResponse.body.length, 1);
    assert.equal(filterResponse.body[0].restName.restName, "McDonald's");

    const updateResponse = await request(app)
        .put(`/api/wishlists/${createResponse.body._id}`)
        .set("Authorization", `Bearer ${token}`)
        .send({
            restName: restaurant._id.toString(),
            priority: "Later",
            notes: "Save for next time"
        });

    assert.equal(updateResponse.status, 200);
    assert.equal(updateResponse.body.priority, "Later");

    const deleteResponse = await request(app)
        .delete(`/api/wishlists/${createResponse.body._id}`)
        .set("Authorization", `Bearer ${token}`);

    assert.equal(deleteResponse.status, 200);
    assert.equal(deleteResponse.body.message, "Removed from wishlist");
});
