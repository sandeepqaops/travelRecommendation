async function loadInclude(elementId, filePath) {
    const container = document.getElementById(elementId);
    if (!container) return;

    try {
        const response = await fetch(filePath);
        if (!response.ok) {
            throw new Error(`Failed to load ${filePath}`);
        }
        container.innerHTML = await response.text();
    } catch (error) {
        console.error(error);
        container.innerHTML = `<p role="alert">Could not load ${filePath}. Run the site from a local server.</p>`;
    }
}

function highlightActiveNav() {
    const currentPage = window.location.pathname.split("/").pop() || "travel_recommendation.html";

    document.querySelectorAll(".site-nav a").forEach((link) => {
        if (link.getAttribute("href") === currentPage) {
            link.classList.add("active");
            link.setAttribute("aria-current", "page");
        }
    });
}

function isSearchResultsPage() {
    return window.location.pathname.split("/").pop() === "search_results.html";
}

function initSiteSearch() {
    const form = document.querySelector(".site-search");
    const input = document.getElementById("site-search-input");
    const clearButton = document.getElementById("site-search-clear");

    if (!form || !input || !clearButton) return;

    const queryParam = new URLSearchParams(window.location.search).get("q");
    if (queryParam) {
        input.value = queryParam;
    }

    form.addEventListener("submit", (event) => {
        event.preventDefault();
        const query = input.value.trim();

        if (isSearchResultsPage()) {
            document.dispatchEvent(new CustomEvent("travelSearch", { detail: { query } }));
            const url = new URL(window.location.href);
            if (query) {
                url.searchParams.set("q", query);
            } else {
                url.searchParams.delete("q");
            }
            window.history.replaceState({}, "", url);
            return;
        }

        if (query) {
            window.location.href = `search_results.html?q=${encodeURIComponent(query)}`;
        } else {
            window.location.href = "search_results.html";
        }
    });

    clearButton.addEventListener("click", () => {
        input.value = "";
        input.focus();

        if (isSearchResultsPage()) {
            document.dispatchEvent(new CustomEvent("travelSearchClear"));
            window.history.replaceState({}, "", "search_results.html");
            return;
        }

        window.location.href = "search_results.html";
    });
}

document.addEventListener("DOMContentLoaded", async () => {
    await Promise.all([
        loadInclude("site-header", "includes/header.html"),
        loadInclude("site-footer", "includes/footer.html"),
        loadInclude("site-social", "includes/social-sidebar.html"),
    ]);
    highlightActiveNav();
    initSiteSearch();
    document.dispatchEvent(new CustomEvent("siteIncludesLoaded"));
});
