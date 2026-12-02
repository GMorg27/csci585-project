const host = document.createElement("div");
host.id = "browserca-overlay-host";
document.body.appendChild(host);

const shadow = host.attachShadow({mode: "open"});

const overlay = document.createElement("div");
overlay.id = "authentication-overlay";
overlay.textContent = "BrowserCA Authentication";
Object.assign(overlay.style, {
    position: "fixed",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    display: "flex",
    padding: "5em",
    zIndex: "99",
    backgroundColor: "rgba(0, 0, 255, 0.8)",
    color: "#ffffff"
});
shadow.appendChild(overlay);
