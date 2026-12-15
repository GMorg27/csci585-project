// Clean up existing overlay
const existingOverlay = document.getElementById("browserca-overlay-host");
if (existingOverlay) existingOverlay.remove();

// Attach shadow DOM
const host = document.createElement("div");
host.id = "browserca-overlay-host";
document.body.appendChild(host);

const shadow = host.attachShadow({mode: "open"});

// Attach stylesheets
const sharedStyles = document.createElement("link");
sharedStyles.rel = "stylesheet";
sharedStyles.href = browser.runtime.getURL("styles/index.css");

const overlayStyles = document.createElement("link");
overlayStyles.rel = "stylesheet";
overlayStyles.href = browser.runtime.getURL("styles/overlay.css");
shadow.append(sharedStyles, overlayStyles);

// Create sign-in overlay form
const overlay = document.createElement("div");
overlay.id = "authentication-overlay";
shadow.append(overlay);

const title = document.createElement("h1");
title.id = "authentication-title";
title.textContent = "BrowserCA Authentication"
overlay.append(title);

const usernameInput = document.createElement("input");
usernameInput.id = "username-input";
usernameInput.placeholder = "Username";
Object.assign(usernameInput.style, {
    width: "fit-content",
});
overlay.append(usernameInput);

const signInButton = document.createElement("button");
signInButton.id = "sign-in-button";
signInButton.textContent = "Sign In";
overlay.append(signInButton);
