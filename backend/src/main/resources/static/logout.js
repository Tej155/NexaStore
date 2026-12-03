
document.addEventListener("DOMContentLoaded", function () {

    const logoutBtn = document.getElementById("logoutBtn");

    if (!logoutBtn) {
        console.error("Logout button not found!");
        return;
    }

    logoutBtn.addEventListener("click", function () {

        // Clear login information
        sessionStorage.clear();
        localStorage.clear();

        alert("You have been logged out successfully!");

        // Redirect to login page
        window.location.replace("login.html");

    });

});
