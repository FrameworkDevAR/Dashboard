// Constants
const MAX_RECENT = 24;
const RECENT_KEY = "emojis-recent";

const LOADERS = {
    es : () => import("../Data/Emojis.es.json"),
    en : () => import("../Data/Emojis.en.json"),
};

const CATEGORIES = [
    { key : "smileys",    icon : "emoji-smileys",    text : "EMOJI_SMILEYS"    },
    { key : "animals",    icon : "emoji-animals",    text : "EMOJI_ANIMALS"    },
    { key : "food",       icon : "emoji-food",       text : "EMOJI_FOOD"       },
    { key : "travel",     icon : "emoji-travel",     text : "EMOJI_TRAVEL"     },
    { key : "activities", icon : "emoji-activities", text : "EMOJI_ACTIVITIES" },
    { key : "objects",    icon : "emoji-objects",    text : "EMOJI_OBJECTS"    },
    { key : "symbols",    icon : "emoji-symbols",    text : "EMOJI_SYMBOLS"    },
    { key : "flags",      icon : "emoji-flags",      text : "EMOJI_FLAGS"      },
];

// Variables
const cache = {};



/**
 * Returns the given text without the accents and in lower case, so it can be searched
 * @param {string} text
 * @returns {string}
 */
function normalize(text) {
    return text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

/**
 * Loads the Emojis of the given Language, grouped in their Categories
 * @param {string} language
 * @returns {Promise<{key: string, icon: string, text: string, emojis: object[]}[]>}
 */
async function load(language) {
    const code = LOADERS[language] ? language : "en";
    if (cache[code]) {
        return cache[code];
    }

    // Each file has the emojis of a Category as the emoji and the text it is searched by, in
    // the order they are shown. They were taken once from emojibase-data, without the newest
    // emojis, which the devices that are not up to date show as boxes, nor the skin tones
    const module = await LOADERS[code]();
    cache[code]  = CATEGORIES.map((category) => ({
        ...category,
        emojis : module.default[category.key].map(([ emoji, search ]) => ({ emoji, search })),
    }));
    return cache[code];
}

/**
 * Returns the Emojis of the given Categories that match the given text
 * @param {object[]} categories
 * @param {string}   text
 * @returns {object[]}
 */
function search(categories, text) {
    const words = normalize(text).split(" ").filter(Boolean);
    const list  = categories.flatMap((category) => category.emojis);
    return list.filter((elem) => words.every((word) => elem.search.includes(word)));
}

/**
 * Returns the Emojis that were used last, which are kept in the device
 * @returns {string[]}
 */
function getRecent() {
    try {
        const list = JSON.parse(window.localStorage.getItem(RECENT_KEY) || "[]");
        return Array.isArray(list) ? list : [];
    } catch {
        return [];
    }
}

/**
 * Adds the given Emoji first in the ones that were used last
 * @param {string} emoji
 * @returns {void}
 */
function addRecent(emoji) {
    const list = [ emoji, ...getRecent().filter((elem) => elem !== emoji) ].slice(0, MAX_RECENT);
    try {
        window.localStorage.setItem(RECENT_KEY, JSON.stringify(list));
    } catch {
        // The device may not let it keep them, and then they are not kept
    }
}



// The public API
export default {
    load,
    search,
    getRecent,
    addRecent,
};
