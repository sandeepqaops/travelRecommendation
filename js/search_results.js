let travelData = null;
let localTimeIntervalId = null;

function getAllSearchItems() {
    const countries = travelData.countries.map((country) => ({
        name: country.name,
        imageUrl: country.imageUrl,
        description: country.description,
        keywords: country.keywords || [],
        timezone: country.timezone,
        category: "Country",
        section: "countries",
    }));

    const cities = travelData.countries.flatMap((country) =>
        country.cities.map((city) => ({
            ...city,
            category: "City",
            country: country.name,
            section: "cities",
        }))
    );

    const temples = travelData.temples.map((item) => ({
        ...item,
        category: "Temple",
        section: "temples",
    }));

    const beaches = travelData.beaches.map((item) => ({
        ...item,
        category: "Beach",
        section: "beaches",
    }));

    return [...countries, ...cities, ...temples, ...beaches];
}

function createCard(item) {
    const card = document.createElement("article");
    card.className = "recommendation-card";
    const localTime = formatLocalTime(item.timezone);
    card.innerHTML = `
        <img src="${item.imageUrl}" alt="${item.name}">
        <h3>${item.name}</h3>
        <p class="recommendation-card__category">${item.category}${item.country ? ` · ${item.country}` : ""}</p>
        <p class="recommendation-card__time" data-timezone="${item.timezone || ""}">Local time: ${localTime}</p>
        <p>${item.description}</p>
    `;
    return card;
}

function updateLocalTimes() {
    document.querySelectorAll(".recommendation-card__time[data-timezone]").forEach((element) => {
        const timezone = element.dataset.timezone;
        if (!timezone) return;
        element.textContent = `Local time: ${formatLocalTime(timezone)}`;
    });
}

function startLocalTimeUpdates() {
    if (localTimeIntervalId) {
        clearInterval(localTimeIntervalId);
    }

    updateLocalTimes();
    localTimeIntervalId = setInterval(updateLocalTimes, 60000);
}

function updateSummary(query, resultCount) {
    const summary = document.getElementById("search-summary");
    if (!summary) return;

    if (!query) {
        summary.textContent = `Showing all ${resultCount} destinations. Search by keyword such as beach, temple, city, or country.`;
        return;
    }

    summary.textContent = `Showing ${resultCount} result${resultCount === 1 ? "" : "s"} for keyword "${query}".`;
}

function renderResults(query) {
    const container = document.getElementById("search-results");
    const noResults = document.getElementById("no-results");
    if (!container || !travelData) return;

    const trimmedQuery = query.trim();
    const filteredItems = getAllSearchItems().filter((item) => itemMatchesKeywords(item, trimmedQuery));

    container.innerHTML = "";
    filteredItems.forEach((item) => {
        container.appendChild(createCard(item));
    });

    startLocalTimeUpdates();

    updateSummary(trimmedQuery, filteredItems.length);

    if (noResults) {
        noResults.hidden = filteredItems.length > 0 || !trimmedQuery;
    }
}

function updateQueryInUrl(query) {
    const url = new URL(window.location.href);

    if (query) {
        url.searchParams.set("q", query);
    } else {
        url.searchParams.delete("q");
    }

    window.history.replaceState({}, "", url);
}

async function initSearchResults() {
    try {
        const response = await fetch("travel_recommendation_api.json");
        if (!response.ok) {
            throw new Error("Failed to load travel recommendations.");
        }

        travelData = await response.json();
    } catch (error) {
        console.error(error);
        const summary = document.getElementById("search-summary");
        if (summary) {
            summary.setAttribute("role", "alert");
            summary.textContent = "Could not load search results. Run the site from a local server.";
        }
        return;
    }

    const searchInput = document.getElementById("site-search-input");
    const initialQuery =
        (searchInput && searchInput.value.trim()) ||
        new URLSearchParams(window.location.search).get("q") ||
        "";

    renderResults(initialQuery);

    document.addEventListener("travelSearch", (event) => {
        const query = event.detail.query;
        renderResults(query);
        updateQueryInUrl(query);
    });

    document.addEventListener("travelSearchClear", () => {
        renderResults("");
        updateQueryInUrl("");
    });
}

function startSearchResults() {
    if (!document.getElementById("search-results")) return;
    initSearchResults();
}

if (document.getElementById("site-search-input")) {
    startSearchResults();
} else {
    document.addEventListener("siteIncludesLoaded", startSearchResults, { once: true });
}
