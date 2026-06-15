let travelData = null;

function createCard(item) {
    const card = document.createElement("article");
    card.className = "recommendation-card";
    card.innerHTML = `
        <img src="${item.imageUrl}" alt="${item.name}">
        <h3>${item.name}</h3>
        <p>${item.description}</p>
    `;
    return card;
}

function renderSection(containerId, items) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = "";

    items.forEach((item) => {
        container.appendChild(createCard(item));
    });

    const heading = container.previousElementSibling;
    if (heading && heading.tagName === "H2") {
        heading.hidden = items.length === 0;
    }

    container.hidden = items.length === 0;
}

function getAllItems() {
    return {
        temples: travelData.temples,
        beaches: travelData.beaches,
    };
}

function filterResults(query) {
    const items = getAllItems();
    const filteredTemples = items.temples.filter((item) => itemMatchesKeywords(item, query));
    const filteredBeaches = items.beaches.filter((item) => itemMatchesKeywords(item, query));

    renderSection("temples-results", filteredTemples);
    renderSection("beaches-results", filteredBeaches);

    const noResults = document.getElementById("no-results");
    const hasResults = filteredTemples.length > 0 || filteredBeaches.length > 0;

    if (noResults) {
        noResults.hidden = hasResults || !query;
    }
}

async function initTravelRecommendations() {
    const searchInput = document.getElementById("site-search-input");

    try {
        const response = await fetch("travel_recommendation_api.json");
        if (!response.ok) {
            throw new Error("Failed to load travel recommendations.");
        }

        travelData = await response.json();
    } catch (error) {
        console.error(error);
        const main = document.querySelector(".page-main");
        if (main) {
            const alert = document.createElement("p");
            alert.className = "recommendations-empty";
            alert.setAttribute("role", "alert");
            alert.textContent = "Could not load recommendations. Run the site from a local server.";
            main.appendChild(alert);
        }
        return;
    }

    const initialQuery = searchInput ? searchInput.value.trim() : "";
    filterResults(initialQuery);

    document.addEventListener("travelSearch", (event) => {
        filterResults(event.detail.query);
    });

    document.addEventListener("travelSearchClear", () => {
        filterResults("");
    });
}

function startTravelRecommendations() {
    if (!document.getElementById("temples-results")) return;
    initTravelRecommendations();
}

if (document.getElementById("site-search-input")) {
    startTravelRecommendations();
} else {
    document.addEventListener("siteIncludesLoaded", startTravelRecommendations, { once: true });
}
