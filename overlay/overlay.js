const existingOverlay = document.getElementById("browserca-overlay-host");
if (existingOverlay) existingOverlay.remove();

const host = document.createElement("div");
host.id = "browserca-overlay-host";
document.body.appendChild(host);

const shadow = host.attachShadow({mode: "open"});

const overlay = document.createElement("div");
overlay.id = "authentication-overlay";
Object.assign(overlay.style, {
    all: "initial",
    position: "fixed",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: "5em",
    gap: "1em",
    zIndex: "99",
    backgroundColor: "rgba(255, 255, 255, 0.8)",
    color: "#0000ff",
    borderRadius: "5px",
});
shadow.appendChild(overlay);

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

const passwordInput = document.createElement("input");
passwordInput.id = "password-input";
passwordInput.placeholder = "Password";
Object.assign(passwordInput.style, {
    width: "fit-content",
});
overlay.append(passwordInput);

const signInButton = document.createElement("button");
signInButton.id = "sign-in-button";
signInButton.textContent = "Sign In";
Object.assign(signInButton.style, {
    width: "fit-content",
    padding: "1em",
    backgroundColor: "#0000ff",
    color: "#ffffff"
});
overlay.append(signInButton);
