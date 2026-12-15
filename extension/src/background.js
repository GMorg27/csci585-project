const API_URL = "http://localhost:8000/records";
 
browser.runtime.onMessage.addListener((msg) => {
    if (msg?.type !== "browserca-records") return;
 
    return fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: msg.username, records: msg.records }),
    })
        .then((res) => ({ ok: res.ok }))
        .catch(() => ({ ok: false }));
});
 