
document.addEventListener("DOMContentLoaded", function () {

    const contactForm = document.getElementById("contactForm");
    const formStatus = document.getElementById("formStatus");
    const sendMessageBtn = document.getElementById("sendMessageBtn");

    if (!contactForm || !formStatus || !sendMessageBtn) {
        console.error("Contact form elements not found!");
        return;
    }

    contactForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        if (!contactForm.checkValidity()) {
            contactForm.reportValidity();
            return;
        }

        const requestData = {
            name: document.getElementById("contact-name").value.trim(),
            email: document.getElementById("contact-email").value.trim(),
            ordernumber: document.getElementById("order-ref").value.trim(),
            subject: document.getElementById("subject").value,
            message: document.getElementById("message").value.trim()
        };

        formStatus.textContent = "Sending your message...";
        formStatus.style.color = "blue";

        sendMessageBtn.disabled = true;

        try {

            const response = await fetch("/api/support/contact", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json"
                },
                body: JSON.stringify(requestData)
            });

            // Read response as text to support both JSON and plain-text errors
            const responseText = await response.text();

            let data;

            try {
                data = responseText ? JSON.parse(responseText) : {};
            } catch {
                data = { message: responseText };
            }

            if (!response.ok) {
                throw new Error(
                    data.message || "Failed to submit your request"
                );
            }

            formStatus.textContent =
                data.message || "Your support request was submitted successfully!";

            formStatus.style.color = "green";

            contactForm.reset();

            console.log("CONTACT SUCCESS:", data);

        } catch (error) {

            console.error("CONTACT FORM ERROR:", error);

            formStatus.textContent =
                error.message || "Unable to submit your request. Please try again.";

            formStatus.style.color = "red";

        } finally {

            sendMessageBtn.disabled = false;

        }

    });

});
