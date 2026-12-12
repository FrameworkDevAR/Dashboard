// Constants
const UPDATE_TIME = 15 * 60 * 1000;
const ERROR_KEY   = "worker-preload-error";
const ERROR_TIME  = 10 * 1000;

// The State
const listeners = new Set();
let   worker    = null;
let   version   = "";
let   hasUpdate = false;



/**
 * Registers the Service Worker of the App
 * @param {{url: string, version: string, withNotice?: boolean}} options
 * @returns {void}
 */
function register(options) {
    if (!import.meta.env.PROD || !("serviceWorker" in navigator)) {
        return;
    }

    // The worker answers the pages of its own folder, so it is the one at the root of the App
    const workerUrl = new URL("sw.js", options.url);
    if (workerUrl.origin !== window.location.origin) {
        return;
    }

    version = options.version;
    window.addEventListener("vite:preloadError", handlePreloadError);
    window.addEventListener("load", async () => {
        let registration = null;
        try {
            registration = await navigator.serviceWorker.register(workerUrl.href);
        } catch {
            return;
        }

        // The files that the page loaded are not in the cache of a worker that takes over after
        // it, as on the first visit or when the one of a release takes over without a reload,
        // so they are sent to it to keep them for the next page, and also on each load, as
        // the worker checks that the page without connection has what it shows
        storeFiles();
        navigator.serviceWorker.addEventListener("controllerchange", storeFiles);

        // A worker that is waiting is a release that came out while the page was open
        if (registration.waiting && navigator.serviceWorker.controller) {
            handleWaiting(registration.waiting, options.withNotice);
        }
        registration.addEventListener("updatefound", () => {
            const installing = registration.installing;
            installing?.addEventListener("statechange", () => {
                if (installing.state === "installed" && navigator.serviceWorker.controller) {
                    handleWaiting(installing, options.withNotice);
                }
            });
        });

        // The browser only looks for a release when a page loads, and an App that
        // stays open all day never loads another one, so it is asked from time to time
        const checkUpdate = () => registration.update().catch(() => null);
        window.setInterval(checkUpdate, UPDATE_TIME);
        document.addEventListener("visibilitychange", () => {
            if (document.visibilityState === "visible") {
                checkUpdate();
            }
        });
    });
}

/**
 * Sends the files that the page loaded to the Service Worker, so it stores them
 * @returns {void}
 */
function storeFiles() {
    const urls = window.performance.getEntriesByType("resource").map((entry) => entry.name);
    navigator.serviceWorker.controller?.postMessage({ action : "storeFiles", urls });
}

/**
 * Handles the Service Worker of a new release that is waiting to take over
 * @param {ServiceWorker} newWorker
 * @param {boolean=}      withNotice
 * @returns {Promise<void>}
 */
async function handleWaiting(newWorker, withNotice) {
    // A page that already has the files of the release, as the one that was loaded after
    // it, or an App without a notice, lets the worker take over without reloading, and
    // the next page that is opened uses the release
    const newVersion = await getVersion(newWorker);
    if (!withNotice || newVersion === version) {
        newWorker.postMessage({ action : "skipWaiting" });
        return;
    }

    worker    = newWorker;
    hasUpdate = true;
    for (const listener of listeners) {
        listener();
    }
}

/**
 * Returns the Version of the given Service Worker
 * @param {ServiceWorker} newWorker
 * @returns {Promise<string>}
 */
function getVersion(newWorker) {
    return new Promise((resolve) => {
        const channel = new MessageChannel();
        channel.port1.onmessage = (event) => resolve(String(event.data || ""));
        newWorker.postMessage({ action : "getVersion" }, [ channel.port2 ]);
        window.setTimeout(() => resolve(""), 1000);
    });
}

/**
 * Handles a file of the App that could not be loaded, reloading the page once
 * @param {Event} event
 * @returns {void}
 */
function handlePreloadError(event) {
    // A file of a section is missing while a release is uploaded, and a new page gets the
    // files that are there, but only once in a while so a missing file does not loop
    const lastTime = Number(window.sessionStorage.getItem(ERROR_KEY) || 0);
    if (Date.now() - lastTime < ERROR_TIME) {
        return;
    }
    window.sessionStorage.setItem(ERROR_KEY, String(Date.now()));
    event.preventDefault();
    window.location.reload();
}



/**
 * Lets the Service Worker of the new release take over, and reloads the page
 * @returns {void}
 */
function applyUpdate() {
    // When the update was applied in another tab, the worker already took over this page too,
    // and it would not change again, so the page is only reloaded
    if (!worker || worker.state === "activated" || worker.state === "redundant") {
        window.location.reload();
        return;
    }

    // The page reloads when the worker takes over, or once it is active if that happened
    // while another tab was applying it
    let isReloading = false;
    const reload = () => {
        if (!isReloading) {
            isReloading = true;
            window.location.reload();
        }
    };
    navigator.serviceWorker.addEventListener("controllerchange", reload);
    worker.addEventListener("statechange", () => {
        if (worker.state === "activated") {
            reload();
        }
    });
    worker.postMessage({ action : "skipWaiting" });
}

/**
 * Adds a listener for when there is a new release, and returns how to remove it
 * @param {Function} listener
 * @returns {Function}
 */
function subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
}

/**
 * Returns true if there is a new release waiting
 * @returns {boolean}
 */
function getHasUpdate() {
    return hasUpdate;
}




// The public API
export default {
    register,
    applyUpdate,
    subscribe,
    getHasUpdate,
};
