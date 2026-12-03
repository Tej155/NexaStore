
document.addEventListener("DOMContentLoaded", () => {

    const loginForm = document.getElementById("loginForm");
    const loginMessage = document.getElementById("loginMessage");

    loginForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;
        const rememberMe = document.getElementById("rememberMe").checked;

        loginMessage.textContent = "Checking your account...";
        loginMessage.style.color = "blue";

        try {

            const response = await fetch(
                "http://localhost:8080/api/auth/login",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        email: email,
                        password: password
                    })
                }
            );

            const contentType = response.headers.get("content-type") || "";

            const result = contentType.includes("application/json")
                ? await response.json()
                : await response.text();

            if (!response.ok) {
                throw new Error(
                    typeof result === "string"
                        ? result
                        : result.message || "Invalid email or password"
                );
            }

            // Save login information
            const storage = rememberMe ? localStorage : sessionStorage;

            storage.setItem("loggedIn", "true");
            storage.setItem("username", result.name);
            storage.setItem("userEmail", result.email);

            loginMessage.textContent = "Login successful!";
            loginMessage.style.color = "green";

            // Redirect to home page
            setTimeout(() => {
                window.location.href = "Index.html";
            }, 1000);

        } catch (error) {

            console.error("Login error:", error);

            loginMessage.textContent =
                error.message || "Unable to connect to server.";

            loginMessage.style.color = "red";

        }

    });

    // Forgot password placeholder
    const forgotPassword = document.getElementById("forgotPassword");

    if (forgotPassword) {
        forgotPassword.addEventListener("click", (event) => {
            event.preventDefault();

            loginMessage.textContent =
                "Password recovery is coming soon.";

            loginMessage.style.color = "blue";
        });
    }

});
