let trackingUser = null;

const FLUSH_MS = 2000;
const MAX_BUFFER = 500;
const MAX_PENDING = 2000;

let buffer = [];
let flushTimer = null;

const IDLE_MS = 150;

const lastKeyDown = { key: null, t: null };
const keyDownTimes = new Map();
let mouseDown = null; // { button, x, y, count, prev, t }
let lastClick = null; // { x, y, t, t }
let mouseTrajectory = null; // { { x, y, t }, { x, y, t } }
let mouseIdleTimer = null;

function point(e) {
    return {
        x: e.clientX,
        y: e.clientY,
        t: performance.now()
    }
}

function isPasswordField(e) {
    return e.target instanceof HTMLInputElement && e.target.type === "password";
}

function endMouseTrajectory(type) {
    clearTimeout(mouseIdleTimer);
    mouseIdleTimer = null;
    if (!mouseTrajectory) return;

    const { start, last } = mouseTrajectory;
    mouseTrajectory = null;

    if (start.x === last.x && start.y === last.y) return; // Ignore small jitters

    record({
        class: `mouse`,
        type: type,
        duration: last.t - start.t,
        distance: Math.hypot(last.x - start.x, last.y - start.y)
    });
}

function onMouseMove(e) {
    const pt = point(e);
    if (!mouseTrajectory) mouseTrajectory = { start: pt, last: pt };
    else mouseTrajectory.last = pt;

    clearTimeout(mouseIdleTimer);
    mouseIdleTimer = setTimeout(() => endMouseTrajectory("move"), IDLE_MS);
}

function onMouseDown(e) {
    const pt = point(e);

    mouseDown = {
        button: e.button,
        x: pt.x,
        y: pt.y,
        count: e.detail,
        prev: e.detail > 1 ? lastClick : null,
        t: pt.t
    };
    lastClick = { x: pt.x, y: pt.y, t1: pt.t, t2: null };

    if (mouseTrajectory) mouseTrajectory.last = pt;
    endMouseTrajectory("down");
}

function onMouseUp(e) {
    if (!mouseDown || e.button !== mouseDown.button) return;

    const { button, x, y, count, prev, t } = mouseDown;
    mouseDown = null;

    const now = performance.now();
    if (lastClick) lastClick.t2 = now;

    record({
        class: "mouse",
        type: "dwell",
        button: button,
        count: count,
        duration: performance.now() - t,
        distance: Math.hypot(e.clientX - x, e.clientY - y)
    });

    if (prev && prev.t2 !== null) {
        record({
            class: "mouse",
            type: "multiclick",
            button: button,
            count: count,
            duration: t - prev.t1,
            distance: Math.hypot(x - prev.x, y - prev.y)
        });
    }
}

function onKeyDown(e) {
    if (e.repeat || isPasswordField(e)) return;
    
    const now = performance.now();
    keyDownTimes.set(e.code, now);

    if (lastKeyDown.key !== null) {
        record({
            class: "key",
            type: "digraph",
            from: lastKeyDown.key,
            to: e.code,
            duration: now - lastKeyDown.t,
        });
    }
    lastKeyDown.t = now;
    lastKeyDown.key = e.code;
}

function onKeyUp(e) {
    const down = keyDownTimes.get(e.code);
    if (down === undefined) return;
    keyDownTimes.delete(e.code);

    record({
        class: "key",
        type: "dwell",
        from: e.code,
        to: null,
        duration: performance.now() - down
    });
}

function clearHeldInputs() {
    keyDownTimes.clear();
    mouseDown = null;
}

async function flush() {
    if (!trackingUser || buffer.length === 0) return;

    const username = trackingUser;
    const records = buffer;
    buffer = [];

    try {
        const res = await browser.runtime.sendMessage({
            type: "browserca-records",
            username,
            records,
        });
        if (!res?.ok) throw new Error("Batch rejected");
    } catch {
        // Return the records to the buffer for the next attempt
        if (trackingUser === username) {
            buffer = records.concat(buffer).slice(-MAX_PENDING);
        }
    }
}

function record(sample) {
    if (!trackingUser) return;
    buffer.push({ timestamp: Date.now(), record: sample });
    if (buffer.length >= MAX_BUFFER) flush();
}

function onVisibilityChange() {
    if (document.visibilityState === "hidden") flush();
}

function startTracking(user) {
    trackingUser = user;
    flushTimer = setInterval(flush, FLUSH_MS);
    
    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("mouseup", onMouseUp);
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("keyup", onKeyUp);
    document.addEventListener("visibilityChange", onVisibilityChange);
    window.addEventListener("blur", clearHeldInputs); // Clear held inputs when window out of focus
    window.addEventListener("pagehide", flush);
}

function stopTracking() {
    trackingUser = null;
    clearInterval(flushTimer)
    flushTimer = null;
    buffer = [];

    clearTimeout(mouseIdleTimer);
    lastClick = null;
    mouseIdleTimer = null;
    mouseTrajectory = null;
    lastKeyDown.key = null;
    lastKeyDown.t = null;
    clearHeldInputs();

    document.removeEventListener("mousemove", onMouseMove);
    document.removeEventListener("mousedown", onMouseDown);
    document.removeEventListener("mouseup", onMouseUp);
    document.removeEventListener("keydown", onKeyDown);
    document.removeEventListener("keyup", onKeyUp);
    document.removeEventListener("visibilityChange", onVisibilityChange);
    window.removeEventListener("blur", clearHeldInputs);
    window.removeEventListener("pagehide", flush);
}

function handleUser(user) {
    flush();
    stopTracking();
    if (user) startTracking(user);
}

getCurrentUser().then(handleUser);
onCurrentUserChanged(handleUser);
