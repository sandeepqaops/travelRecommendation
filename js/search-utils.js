const SECTION_KEYWORDS = {
    beaches: ["beach", "beaches"],
    temples: ["temple", "temples"],
    cities: ["city", "cities"],
    countries: ["country", "countries"],
};

function normalizeKeyword(value) {
    return value.toLowerCase().trim();
}

function getKeywordVariants(term) {
    const normalized = normalizeKeyword(term);
    const variants = new Set([normalized]);

    if (normalized.endsWith("ies") && normalized.length > 4) {
        variants.add(`${normalized.slice(0, -3)}y`);
    }

    if (normalized.endsWith("es") && normalized.length > 3) {
        variants.add(normalized.slice(0, -2));
    }

    if (normalized.endsWith("s") && normalized.length > 2 && !normalized.endsWith("ss")) {
        variants.add(normalized.slice(0, -1));
    }

    if (normalized.endsWith("y") && normalized.length > 2) {
        variants.add(`${normalized.slice(0, -1)}ies`);
    }

    if (!normalized.endsWith("s")) {
        variants.add(`${normalized}s`);
    }

    return variants;
}

function keywordsMatch(query, keyword) {
    const queryVariants = getKeywordVariants(query);
    const keywordVariants = getKeywordVariants(keyword);

    for (const variant of queryVariants) {
        if (keywordVariants.has(variant)) {
            return true;
        }
    }

    return false;
}

function getSectionForQuery(query) {
    const normalizedQuery = normalizeKeyword(query);

    for (const [section, keywords] of Object.entries(SECTION_KEYWORDS)) {
        if (keywords.some((keyword) => keywordsMatch(normalizedQuery, keyword))) {
            return section;
        }
    }

    return null;
}

function itemMatchesKeywords(item, query) {
    if (!query) {
        return true;
    }

    const section = getSectionForQuery(query);
    if (section) {
        return item.section === section;
    }

    const keywords = item.keywords || [];
    return keywords.some((keyword) => keywordsMatch(query, keyword));
}

function formatLocalTime(timezone) {
    if (!timezone) {
        return "Local time unavailable";
    }

    try {
        return new Intl.DateTimeFormat("en-US", {
            timeZone: timezone,
            weekday: "short",
            hour: "numeric",
            minute: "2-digit",
            hour12: true,
        }).format(new Date());
    } catch (error) {
        return "Local time unavailable";
    }
}
