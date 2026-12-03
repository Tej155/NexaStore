
document.addEventListener("DOMContentLoaded", () => {

    const signupForm = document.getElementById("signupForm");
    const message = document.getElementById("message");

    signupForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        // Get form values
        const username = document.getElementById("username").value.trim();
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;
        const confirmPassword = document.getElementById("confirmPassword").value;

        message.textContent = "";

        // Validate password
        if (password.length < 8) {
            message.textContent = "Password must contain at least 8 characters.";
            message.style.color = "red";
            return;
        }

        // Check password match
        if (password !== confirmPassword) {
            message.textContent = "Passwords do not match!";
            message.style.color = "red";
            return;
        }

        // Prepare signup data
        const signupData = {
            name: username,
            email: email,
            password: password
        };

        try {

            message.textContent = "Creating your account...";
            message.style.color = "blue";

            // Send request to Spring Boot backend
            const response = await fetch(
                "http://localhost:8080/api/auth/signup",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(signupData)
                }
            );

            const result = await response.text();

            // Check server response
            if (!response.ok) {
                throw new Error(result || "Signup failed!");
            }

            if (result.includes("successfully")) {

                // Show success message
                message.textContent = "Account created successfully!";
                message.style.color = "green";

                // Clear form
                signupForm.reset();

                // Redirect to home page after 1.5 seconds
                setTimeout(() => {
                    window.location.href = "Index.html";
                }, 1500);

            } else {

                message.textContent = result;
                message.style.color = "red";

            }

        } catch (error) {

            console.error("Signup error:", error);

            message.textContent =
                error.message || "Unable to connect to server.";

            message.style.color = "red";

        }

    });

});
