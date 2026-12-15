let trackingUser = null;

const IDLE_MS = 150;

let lastKeyDown = { key: null, t: null };
let mouseTrajectory = null
let mouseIdleTimer = null

function point(e) {
    return {
        x: e.clientX,
        y: e.clientY,
        t: performance.now()
    }
}

function endMouseTrajectory(type) {
    clearTimeout(mouseIdleTimer);
    mouseIdleTimer = null;
    if (!mouseTrajectory) return;

    const { start, last } = mouseTrajectory;
    mouseTrajectory = null;

    if (start.x === last.x && start.y === last.y) return; // Ignore small jitters

    record({
        type: `mouse-${type}`,
        from: { x: start.x, y: start.y },
        to: { x: last.x, y: last.y },
        duration: last.t - start.t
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
    if (mouseTrajectory) mouseTrajectory.last = point(e);
    endMouseTrajectory("down");
}

function onKeyDown(e) {
    const now = performance.now();
    if (lastKeyDown.key !== null) {
        record({
            type: "key-digraph",
            from: lastKeyDown.key,
            to: e.code,
            duration: now - lastKeyDown.t,
        });
    }
    lastKeyDown.t = now;
    lastKeyDown.key = e.code;
}

function record(sample) {
    // TODO: buffer samples and send them to your model/background script
    console.log(trackingUser, sample);
}

function startTracking(user) {
    trackingUser = user;
    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onKeyDown);
}

function stopTracking() {
    // Reset tracking state
    trackingUser = null;
    clearTimeout(mouseIdleTimer);
    mouseIdleTimer = null;
    mouseTrajectory = null;
    lastKeyDown = { key: null, t: null };

    document.removeEventListener("mousemove", onMouseMove);
    document.removeEventListener("mousedown", onMouseDown);
    document.removeEventListener("keydown", onKeyDown);
}

function handleUser(user) {
    stopTracking();
    if (user) startTracking(user);
}

getCurrentUser().then(handleUser);
onCurrentUserChanged(handleUser);
