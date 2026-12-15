HOST_ID = "browserca-overlay-host";

function removeOverlay() {
    document.getElementById(HOST_ID)?.remove();
}

function showOverlay() {
    removeOverlay();

    // Attach shadow DOM
    const host = document.createElement("div");
    host.id = "browserca-overlay-host";
    document.body.appendChild(host);

    const shadow = host.attachShadow({mode: "open"});

    // Attach stylesheets
    for (const file of ["styles/index.css", "styles/overlay.css"]) {
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = browser.runtime.getURL(file);
        shadow.appendChild(link);
    }

    // Create sign-in overlay form
    const overlay = document.createElement("div");
    overlay.id = "authentication-overlay";
    shadow.appendChild(overlay)

    const title = document.createElement("h1");
    title.id = "authentication-title";
    title.textContent = "BrowserCA Authentication"

    const usernameInput = document.createElement("input");
    usernameInput.id = "username-input";
    usernameInput.placeholder = "Username";

    const signInButton = document.createElement("button");
    signInButton.id = "sign-in-button";
    signInButton.textContent = "Sign In";
    overlay.append(title, usernameInput, signInButton);

    async function signIn() {
        const username = usernameInput.value.trim();
        if (!username) return;
        await setCurrentUser(username);
        removeOverlay();
    }

    // Stop page from detecting key presses
    for (const type of ["keydown", "keyup", "keypress"]) {
        host.addEventListener(type, (e) => e.stopPropagation());
    }

    signInButton.addEventListener("click", signIn);
    usernameInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") signIn();
    });
}

(async () => {
    if (!(await getCurrentUser())) showOverlay();
})();

onCurrentUserChanged((user) => {
    if (user) removeOverlay(); // Signed in from another tab
    else showOverlay(); // Signed out
});
