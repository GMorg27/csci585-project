const status = document.getElementById("status");
const signOutButton = document.getElementById("sign-out-button");

function render(user) {
    if (user) {
        status.textContent = `Signed in as ${user}`;
        signOutButton.hidden = false;
    } else {
        status.textContent = "Not signed in";
        signOutButton.hidden = true;
    }
}

signOutButton.addEventListener("click", async () => {
    await clearCurrentUser();
    window.close();
});

getCurrentUser().then(render);
onCurrentUserChanged(render);
