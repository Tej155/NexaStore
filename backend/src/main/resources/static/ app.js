
/* ==========================================================================
   NexaStore — Full Stack JavaScript
   Spring Boot + MySQL + Cart + Checkout
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {

  const CART_KEY = "nexastore_cart_v1";

  // Backend API
  const API_URL = "/api/products";

  // INR currency formatter
  function formatINR(amount) {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(amount);
  }

  // Initial catalog (fallback data)
  const CATALOG = {
    "prod-1": {
      name: "KeyChronos Pro Mechanical Keyboard",
      sku: "NX-KB-01",
      price: 13858
    },
    "prod-2": {
      name: "AuraSound ANC Studio Headphones",
      sku: "NX-HD-02",
      price: 25948
    },
    "prod-3": {
      name: 'VisionUltra 34" Curved OLED Monitor',
      sku: "NX-MN-03",
      price: 74310
    },
    "prod-4": {
      name: "ErgoGlide Precision Wireless Mouse",
      sku: "NX-MS-04",
      price: 8277
    },
    "prod-5": {
      name: "ThunderDock 14-in-1 Thunderbolt 4 Hub",
      sku: "NX-DK-05",
      price: 21298
    },
    "prod-6": {
      name: "VoxCast USB/XLR Dynamic Microphone",
      sku: "NX-MC-06",
      price: 15718
    },
    "prod-7": {
      name: "LumiBar Asymmetric Desk Monitor Light",
      sku: "NX-LT-07",
      price: 6045
    },
    "prod-8": {
      name: "StreamCam 4K HDR Pro Webcam",
      sku: "NX-WC-08",
      price: 12928
    },
    "prod-9": {
      name: "TitanArm Heavy-Duty Gas Spring Monitor Arm",
      sku: "NX-AR-09",
      price: 11067
    },
    "prod-10": {
      name: "VelocityNVMe 2TB Portable Rugged SSD",
      sku: "NX-SD-10",
      price: 17578
    }
  };

  /* ------------------------------------------------------------------------
     0. Scroll Reveal Animation
     ------------------------------------------------------------------------ */

  const animatedTargets = document.querySelectorAll(
    "main article, main fieldset, main details, section[aria-labelledby='categories-heading'] li, table"
  );

  if ("IntersectionObserver" in window && animatedTargets.length > 0) {

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {

          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }

        });
      },
      {
        threshold: 0.1,
        rootMargin: "0px 0px -30px 0px"
      }
    );

    animatedTargets.forEach((el, index) => {

      el.classList.add("reveal-on-scroll");
      el.style.transitionDelay = `${(index % 4) * 70}ms`;

      observer.observe(el);

    });
  }

  /* ------------------------------------------------------------------------
     1. Cart Storage Helpers
     ------------------------------------------------------------------------ */

  function getCart() {

    try {
      return JSON.parse(localStorage.getItem(CART_KEY)) || [];
    } catch {
      return [];
    }

  }

  function saveCart(cart) {

    localStorage.setItem(CART_KEY, JSON.stringify(cart));

    updateNavCartBadge(true);

  }

  function updateNavCartBadge(animate = false) {

    const checkoutLink = document.querySelector(
      'nav a[href="checkout.html"]'
    );

    if (!checkoutLink) return;

    const totalQty = getCart().reduce(
      (sum, item) => sum + item.quantity,
      0
    );

    checkoutLink.textContent =
      totalQty > 0 ? `Checkout (${totalQty})` : "Checkout";

    if (animate) {

      checkoutLink.classList.remove("cart-pop");

      void checkoutLink.offsetWidth;

      checkoutLink.classList.add("cart-pop");

    }

  }

  function showBanner(message, isError = false) {

    const main = document.getElementById("main-content");

    if (!main) return;

    const existing = main.querySelector(".status-banner");

    if (existing) existing.remove();

    const banner = document.createElement("div");

    banner.className = isError
      ? "status-banner error"
      : "status-banner";

    banner.setAttribute("role", "status");

    banner.textContent = message;

    main.prepend(banner);

    banner.scrollIntoView({
      behavior: "smooth",
      block: "nearest"
    });

  }

  updateNavCartBadge(false);

  /* ------------------------------------------------------------------------
     2. Products Page — Backend Integration
     ------------------------------------------------------------------------ */

  const productArticles = document.querySelectorAll(
    'main article[id^="prod-"]'
  );

  if (productArticles.length > 0) {

    // Fetch products from Spring Boot and MySQL

    async function loadProductsFromBackend() {

      try {

        const response = await fetch(API_URL);

        if (!response.ok) {
          throw new Error("Unable to retrieve products from backend");
        }

        const products = await response.json();

        products.forEach((product) => {

          // Ignore test records without a product code

          if (
            !product.productCode ||
            !product.productCode.startsWith("prod-")
          ) {
            return;
          }

          // Update JavaScript catalog

          CATALOG[product.productCode] = {
            name: product.name,
            sku: product.sku,
            price: Number(product.price)
          };

          // Find matching HTML product card

          const article = document.getElementById(
            product.productCode
          );

          if (!article) return;

          const heading = article.querySelector("h2");

          const priceElement = article.querySelector("data");

          // Update product name

          if (heading) {
            heading.textContent = product.name;
          }

          // Update product price

          if (priceElement) {

            priceElement.value = product.price;

            priceElement.textContent = formatINR(
              product.price
            );

          }

        });

        console.log(
          "Products successfully loaded from MySQL"
        );

      } catch (error) {

        console.error(
          "Backend connection failed:",
          error
        );

        console.log(
          "Using fallback product catalog."
        );

      }

    }

    // Start backend loading

    const catalogReady = loadProductsFromBackend();

    /* ----------------------------------------------------------------------
       Product Search
       ---------------------------------------------------------------------- */

    function applyProductSearch() {

      const params = new URLSearchParams(
        window.location.search
      );

      const query = (params.get("q") || "")
        .trim()
        .toLowerCase();

      if (!query) return;

      let matchCount = 0;

      productArticles.forEach((article) => {

        const text = article.textContent.toLowerCase();

        const isMatch = text.includes(query);

        article.style.display = isMatch ? "" : "none";

        if (
          article.nextElementSibling?.tagName === "HR"
        ) {

          article.nextElementSibling.style.display =
            isMatch ? "" : "none";

        }

        if (isMatch) matchCount++;

      });

      const subtitle = document.querySelector("main > p");

      if (subtitle) {

        const safeQuery = query.replace(/</g, "&lt;");

        subtitle.innerHTML =
          `Showing <strong>${matchCount}</strong> result(s) for "<em>${safeQuery}</em>". <a href="products.html">Show all products</a>`;

      }

    }

    // Apply search after backend data is loaded

    catalogReady.then(() => {
      applyProductSearch();
    });

    /* ----------------------------------------------------------------------
       Add to Cart
       ---------------------------------------------------------------------- */

    productArticles.forEach((article) => {

      const form = article.querySelector("form");

      if (!form) return;

      form.addEventListener("submit", async (event) => {

        event.preventDefault();

        // Wait for backend catalog loading

        await catalogReady;

        const productId = form.querySelector(
          'input[name="product_id"]'
        ).value;

        const qtyInput = form.querySelector(
          'input[name="quantity"]'
        );

        const qty = Math.max(
          1,
          parseInt(qtyInput.value, 10) || 1
        );

        const product = CATALOG[productId];

        if (!product) {

          showBanner(
            "Product information is unavailable.",
            true
          );

          return;

        }

        const cart = getCart();

        const existingItem = cart.find(
          (item) => item.id === productId
        );

        if (existingItem) {

          existingItem.quantity += qty;

        } else {

          cart.push({

            id: productId,
            name: product.name,
            sku: product.sku,
            price: product.price,
            quantity: qty

          });

        }

        saveCart(cart);

        showBanner(
          `Added ${qty} × "${product.name}" to your cart.`
        );

      });

    });

  }

  /* ------------------------------------------------------------------------
     3. Checkout Page
     ------------------------------------------------------------------------ */

  const orderSummaryTable = document.querySelector(
    'section[aria-labelledby="order-summary-heading"] table'
  );

  if (orderSummaryTable) {

    const tbody = orderSummaryTable.querySelector("tbody");

    const tfoot = orderSummaryTable.querySelector("tfoot");

    const submitBtn = document.querySelector(
      'form button[type="submit"]'
    );

    function renderCheckoutSummary() {

      const cart = getCart();

      // Sample cart if the cart is empty

      const items = cart.length > 0
        ? cart
        : [
            {
              id: "prod-1",
              name: "KeyChronos Pro Mechanical Keyboard",
              sku: "NX-KB-01",
              price: 13858,
              quantity: 1
            },
            {
              id: "prod-4",
              name: "ErgoGlide Precision Wireless Mouse",
              sku: "NX-MS-04",
              price: 8277,
              quantity: 1
            },
            {
              id: "prod-7",
              name: "LumiBar Asymmetric Desk Monitor Light",
              sku: "NX-LT-07",
              price: 6045,
              quantity: 2
            }
          ];

      tbody.innerHTML = "";

      let subtotal = 0;

      items.forEach((item) => {

        const lineTotal = item.price * item.quantity;

        subtotal += lineTotal;

        const row = document.createElement("tr");

        const nameCell = document.createElement("td");
        nameCell.textContent = item.name;

        const skuCell = document.createElement("td");
        skuCell.textContent = item.sku;

        const priceCell = document.createElement("td");
        priceCell.textContent = formatINR(item.price);

        const quantityCell = document.createElement("td");
        quantityCell.textContent = item.quantity;

        const totalCell = document.createElement("td");
        totalCell.textContent = formatINR(lineTotal);

        row.append(
          nameCell,
          skuCell,
          priceCell,
          quantityCell,
          totalCell
        );

        tbody.appendChild(row);

      });

      // Existing estimated tax calculation: 8%

      const tax = subtotal * 0.08;

      const grandTotal = subtotal + tax;

      tfoot.innerHTML = `
        <tr>
          <th scope="row" colspan="4">Subtotal</th>
          <td>${formatINR(subtotal)}</td>
        </tr>

        <tr>
          <th scope="row" colspan="4">Standard Insured Shipping</th>
          <td>${formatINR(0)}</td>
        </tr>

        <tr>
          <th scope="row" colspan="4">Estimated Tax (8%)</th>
          <td>${formatINR(tax)}</td>
        </tr>

        <tr>
          <th scope="row" colspan="4">
            <strong>Grand Total</strong>
          </th>
          <td>
            <strong>${formatINR(grandTotal)}</strong>
          </td>
        </tr>
      `;

      if (submitBtn) {

        submitBtn.textContent =
          `Place Order (${formatINR(grandTotal)})`;

      }

    }

    renderCheckoutSummary();

    /* ----------------------------------------------------------------------
       Billing to Shipping Address Copy
       ---------------------------------------------------------------------- */

    const sameAsBilling = document.getElementById(
      "same-as-billing"
    );

    const addressPairs = [
      ["bill-street", "ship-street"],
      ["bill-city", "ship-city"],
      ["bill-state", "ship-state"],
      ["bill-zip", "ship-zip"],
      ["bill-country", "ship-country"]
    ];

    if (sameAsBilling) {

      sameAsBilling.addEventListener("change", () => {

        addressPairs.forEach(([billId, shipId]) => {

          const billEl = document.getElementById(billId);

          const shipEl = document.getElementById(shipId);

          if (
            billEl &&
            shipEl &&
            sameAsBilling.checked
          ) {

            shipEl.value = billEl.value;

          }

        });

      });

    }

    /* ----------------------------------------------------------------------
       Card Number Formatting
       ---------------------------------------------------------------------- */

    const cardNumberInput = document.getElementById(
      "card-number"
    );

    if (cardNumberInput) {

      cardNumberInput.addEventListener("input", (e) => {

        const digits = e.target.value
          .replace(/\D/g, "")
          .slice(0, 16);

        e.target.value = digits
          .replace(/(.{4})/g, "$1 ")
          .trim();

      });

    }

    /* ----------------------------------------------------------------------
       Card Expiry Formatting
       ---------------------------------------------------------------------- */

    const cardExpiryInput = document.getElementById(
      "card-expiry"
    );

    if (cardExpiryInput) {

      cardExpiryInput.addEventListener("input", (e) => {

        const digits = e.target.value
          .replace(/\D/g, "")
          .slice(0, 4);

        e.target.value =
          digits.length > 2
            ? `${digits.slice(0, 2)}/${digits.slice(2)}`
            : digits;

      });

    }

    /* ----------------------------------------------------------------------
       Checkout Form
       ---------------------------------------------------------------------- */

    const checkoutForm = document.querySelector("main form");

    if (checkoutForm) {

      checkoutForm.addEventListener("submit", (event) => {

        event.preventDefault();

        const customerName =
          document.getElementById("cust-name")?.value ||
          "Customer";

        const orderId =
          `NX-2026-${Math.floor(1000 + Math.random() * 9000)}`;

        localStorage.removeItem(CART_KEY);

        updateNavCartBadge(false);

        checkoutForm.reset();

        showBanner(
          `Thank you, ${customerName}! Your order (${orderId}) has been placed successfully.`
        );

      });

    }

  }

  /* ------------------------------------------------------------------------
     4. Registration Page
     ------------------------------------------------------------------------ */

  const registerForm = document.querySelector(
    'form[enctype="multipart/form-data"]'
  );

  if (registerForm) {

    registerForm.addEventListener("submit", (event) => {

      event.preventDefault();

      const name = document.getElementById(
        "full-name"
      )?.value.trim();

      const email = document.getElementById(
        "email"
      )?.value.trim();

      const selectedSkills = Array.from(
        registerForm.querySelectorAll(
          'input[name="skills[]"]:checked'
        )
      ).map((cb) => cb.value);

      registerForm.reset();

      showBanner(
        `Welcome to NexaStore, ${name}! Account registered for ${email} (${selectedSkills.length} skill(s) saved).`
      );

    });

  }

  /* ------------------------------------------------------------------------
     5. Contact Page
     ------------------------------------------------------------------------ */

  const faqSection = document.getElementById("faq");

  if (faqSection) {

    const contactForm = document.querySelector(
      'section[aria-labelledby="contact-form-heading"] form'
    );

    if (contactForm) {

      contactForm.addEventListener("submit", (event) => {

        event.preventDefault();

        const sender = document.getElementById(
          "contact-name"
        )?.value.trim();

        const subjectSelect = document.getElementById(
          "subject"
        );

        const topic =
          subjectSelect?.options[
            subjectSelect.selectedIndex
          ]?.text || "Support";

        contactForm.reset();

        showBanner(
          `Thanks, ${sender}! Your "${topic}" inquiry has been received. Ticket #SUP-${Date.now().toString().slice(-5)}.`
        );

      });

    }

    // FAQ Accordion

    const allDetails = faqSection.querySelectorAll(
      "details"
    );

    allDetails.forEach((targetDetail) => {

      targetDetail.addEventListener("toggle", () => {

        if (targetDetail.open) {

          allDetails.forEach((otherDetail) => {

            if (otherDetail !== targetDetail) {

              otherDetail.removeAttribute("open");

            }

          });

        }

      });

    });

  }

});
