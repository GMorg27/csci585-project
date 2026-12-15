const SESSION_KEY = "browserca-current-user";

async function getCurrentUser() {
    const result = await browser.storage.local.get(SESSION_KEY);
    return result[SESSION_KEY] ?? null;
}

async function setCurrentUser(username) {
    await browser.storage.local.set({ [SESSION_KEY]: username });
}

async function clearCurrentUser() {
    await browser.storage.local.remove(SESSION_KEY);
}

// Call callback(newUser | null) whenever the user changes in any tab
function onCurrentUserChanged(callback) {
    browser.storage.onChanged.addListener((changes, area) => {
        if (area === "local" && SESSION_KEY in changes) {
            callback(changes[SESSION_KEY].newValue ?? null);
        }
    });
}
