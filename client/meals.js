import { getMeals, getRestaurants } from "./services/apiService.js";

const message = document.getElementById("message");
const results = document.getElementById("results");
const searchInput = document.getElementById("search");
const restaurantSelect = document.getElementById("restaurant");
const sortSelect = document.getElementById("sort");
const searchButton = document.getElementById("search-button");
const clearButton = document.getElementById("clear-button");

function showMessage(text, type = "") {
    message.className = type;
    message.textContent = text;
}

function renderMeals(meals) {
    if (!meals.length) {
        results.innerHTML = `<p class="empty">No meals matched those filters.</p>`;
        return;
    }

    results.innerHTML = meals.map((meal) => {
        const restaurantName = meal.restName?.restName || "Unknown restaurant";
        const rating = meal.rating ?? "Unrated";
        const visitDate = meal.visitDate
            ? new Date(meal.visitDate).toLocaleDateString()
            : "No date";

        return `
            <article class="item-card">
                <div class="item-heading">
                    <h3>${meal.meal}</h3>
                    <span class="badge">${rating}</span>
                </div>
                <p><strong>Restaurant:</strong> ${restaurantName}</p>
                <p><strong>Visited:</strong> ${visitDate}</p>
                <p>${meal.comments || "No comments yet."}</p>
            </article>
        `;
    }).join("");
}

async function loadRestaurantOptions() {
    const restaurants = await getRestaurants();
    const options = restaurants.map((restaurant) => `
        <option value="${restaurant._id}">${restaurant.restName}</option>
    `).join("");

    restaurantSelect.innerHTML = `<option value="">All restaurants</option>${options}`;
}

async function runSearch() {
    showMessage("Loading meals...");

    try {
        const meals = await getMeals({
            search: searchInput.value.trim(),
            restaurant: restaurantSelect.value,
            sort: sortSelect.value
        });

        renderMeals(meals);
        showMessage(`Loaded ${meals.length} meal${meals.length === 1 ? "" : "s"}.`, "success");
    } catch (error) {
        results.innerHTML = "";
        showMessage(error.message || "Unable to load meals.", "error");
    }
}

function clearFilters() {
    searchInput.value = "";
    restaurantSelect.value = "";
    sortSelect.value = "";
    runSearch();
}

searchButton.addEventListener("click", runSearch);
clearButton.addEventListener("click", clearFilters);

window.addEventListener("DOMContentLoaded", async () => {
    try {
        await loadRestaurantOptions();
        await runSearch();
    } catch (error) {
        showMessage(error.message || "Unable to load the meals page.", "error");
    }
});
