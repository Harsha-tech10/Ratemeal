# CS375 Final

RateMeals is a RESTful API built with Node.js, Express, and MongoDB. It exposes CRUD endpoints for restaurants, meals, and wishlists, with support for filtering, search, sorting, and populated Mongoose relationships.

## Tech Stack

- Node.js
- Express
- MongoDB Atlas
- Mongoose
- Postman

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a `.env` file from `.env.example` and set the values for your environment, including `JWT_SECRET`.
3. Start the server:
   ```bash
   npm start
   ```

The API listens on `PORT`, defaulting to `3000` when the environment variable is not set.

## Endpoints

### Restaurants

- `GET /api/restaurants`
- `GET /api/restaurants/:id`
- `POST /api/restaurants`
- `PUT /api/restaurants/:id`
- `DELETE /api/restaurants/:id`

### Meals

- `GET /api/meals`
- `GET /api/meals/:id`
- `POST /api/meals`
- `PUT /api/meals/:id`
- `DELETE /api/meals/:id`

Query support includes:

- `restaurant=<restaurantId>` to filter by restaurant
- `search=<text>` for case-insensitive meal name matching
- `sort=true` to sort returned meals by rating
- `page` and `limit` for pagination

### Wishlists

- `GET /api/wishlists`
- `POST /api/wishlists`
- `PUT /api/wishlists/:id`
- `DELETE /api/wishlists/:id`

Authentication details are documented in [AUTHENTICATION.md](C:/Users/James/Downloads/CS375-Final/AUTHENTICATION.md).

## Notes

- The original repository included committed `node_modules` and a hardcoded database connection string. This cleanup removes generated files from source control and moves configuration to environment variables.
- The included Postman collection can still be used for manual API testing.

- # CS375 Final: RateMeals Full-Stack Application

RateMeals is a full-stack web application that acts as a personal tracking system for food. It keeps track of restaurants and specific menu items, allowing users to order meals, provide ratings, leave comments, and save spots they want to try next to a wishlist. 

The backend is a RESTful API built with Node.js, Express, and MongoDB. It exposes CRUD endpoints with support for filtering, search, sorting, and populated Mongoose relationships. The frontend is an interactive client-side application that communicates with the API using asynchronous Fetch requests and secure JWT authentication.

## Team Members & Responsibilities
* **Ashley:** Searching and filtering functionality.
* **Alex:** User Interface (UI) design and implementation.
* **Destin:** Fetch API server communication (Centralized API service module).
* **James:** JWT-based Authentication flow and token management.
* **Shared Roles:** Debugging, testing, and full-stack integration.

## Tech Stack
**Frontend (Client)**
- HTML5 & CSS3
- Vanilla JavaScript (ES6 Modules)
- Fetch API & `localStorage` (JWT State Management)

**Backend (Server)**
- Node.js & Express
- MongoDB Atlas & Mongoose
- JSON Web Tokens (JWT) & bcryptjs
- Postman

## Setup & Installation

1. Install dependencies:
   ```bash
   npm install
