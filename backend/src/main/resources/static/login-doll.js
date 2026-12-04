
document.addEventListener("DOMContentLoaded", () => {

    const doll = document.getElementById("loginDoll");
    const head = document.getElementById("dollHead");
    const message = document.getElementById("dollMessage");

    const email = document.getElementById("email");
    const password = document.getElementById("password");

    const leftPupil = document.getElementById("leftPupil");
    const rightPupil = document.getElementById("rightPupil");

    if (!doll || !head || !email || !password) return;

    let targetX = 0;
    let targetY = 0;

    let currentX = 0;
    let currentY = 0;

    let isCovering = false;

    let messageTimer;

    // Smooth cursor tracking

    function animateDoll() {

        currentX += (targetX - currentX) * 0.10;
        currentY += (targetY - currentY) * 0.10;

        if (!isCovering) {

            // Head turns and tilts

            head.style.transform =
                `rotate(${currentX * 0.35}deg)`;

            // Eyes follow the cursor

            leftPupil.setAttribute(
                "transform",
                `translate(${currentX * 0.8} ${currentY * 0.8})`
            );

            rightPupil.setAttribute(
                "transform",
                `translate(${currentX * 0.8} ${currentY * 0.8})`
            );

        }

        requestAnimationFrame(animateDoll);

    }

    // Cursor position

    document.addEventListener("mousemove", (event) => {

        const rect = doll.getBoundingClientRect();

        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;

        const dx = event.clientX - centerX;
        const dy = event.clientY - centerY;

        targetX = Math.max(-12, Math.min(12, dx / 18));
        targetY = Math.max(-8, Math.min(8, dy / 22));

    });

    // Reset gaze when mouse leaves

    document.addEventListener("mouseleave", () => {

        targetX = 0;
        targetY = 0;

    });

    // Change speech bubble

    function setMessage(text) {

        clearTimeout(messageTimer);

        message.textContent = text;

    }

    // Password selected: cover eyes

    function coverEyes() {

        isCovering = true;

        doll.classList.add("covering");

        setMessage("Oops! I won't peek! 🙈");

    }

    // Password deselected: open eyes

    function openEyes() {

        isCovering = false;

        doll.classList.remove("covering");

        setMessage("Your secret is safe with me! 💗");

    }

    // Email interaction

    email.addEventListener("focus", () => {

        if (!isCovering) {

            setMessage("Let's get you signed in! 😊");

        }

    });

    email.addEventListener("input", () => {

        if (!isCovering) {

            setMessage("Looking good! 💕");

        }

    });

    // Password interaction

    password.addEventListener("focus", coverEyes);

    password.addEventListener("blur", openEyes);

    password.addEventListener("input", () => {

        if (isCovering) {

            setMessage("I promise I can't see it! 🙈");

        }

    });

    // Login button interaction

    const loginForm = document.getElementById("loginForm");

    if (loginForm) {

        loginForm.addEventListener("submit", () => {

            setMessage("Good luck! Logging you in! ✨");

        });

    }

    // Initial message

    setMessage("Hi! Welcome back! 😊");

    // Start animation

    animateDoll();

});
