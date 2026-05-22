/**
 * ==========================================================================
 * HUNGRY HUB — FULL FIXED SCRIPT.JS
 * API INTEGRATED + VALIDATION + REVIEWS + GALLERY FIX
 * ==========================================================================
 */

// ==========================================================================
// GLOBAL DATABASE
// ==========================================================================

let RESTAURANT_FOOD_DATABASE = [];

const PRESS_CRITIQUES_ARRAY = [
    {
        name: "Julian Vance",
        role: "Food Critic",
        text: "Outstanding premium dining experience and excellent service."
    },
    {
        name: "Sophia Loren",
        role: "Luxury Reviewer",
        text: "One of the best gourmet experiences I have ever had."
    },
    {
        name: "Marcus Sterling",
        role: "Restaurant Journalist",
        text: "Beautiful atmosphere and high quality food presentation."
    },
    {
        name: "Emily Carter",
        role: "Travel Blogger",
        text: "Absolutely loved the ambiance and menu variety."
    }
];

const GALLERY_ARCHIVES_ARRAY = [
    {
        tag: "dishes",
        cap: "Luxury Gourmet Dish",
        src: "https://images.unsplash.com/photo-1544025162-d76694265947"
    },
    {
        tag: "interior",
        cap: "Premium Restaurant Interior",
        src: "https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c"
    },
    {
        tag: "kitchen",
        cap: "Kitchen Operations",
        src: "https://images.unsplash.com/photo-1577219491135-ce391730fb2c"
    },
    {
        tag: "dessert",
        cap: "Premium Dessert Collection",
        src: "https://images.unsplash.com/photo-1551024601-bec78aea704b"
    }
];

const HERO_CAROUSEL_IMAGES = [
    "https://images.unsplash.com/photo-1514933651103-005eec06c04b",
    "https://images.unsplash.com/photo-1414235077428-338989a2e8c0",
    "https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c"
];

const HERO_TYPING_STRINGS = [
    "Luxury Dining Experience",
    "Premium Gourmet Collection",
    "Elite Restaurant Platform"
];

// ==========================================================================
// GLOBAL STATES
// ==========================================================================

let systemSessionCart = [];
let globalLikesMap = {};
let activePageIdentifier = "";

// ==========================================================================
// APPLICATION START
// ==========================================================================

document.addEventListener("DOMContentLoaded", async () => {

    activePageIdentifier =
        document.body.getAttribute("data-page");

    loadStateFromStorage();

    initializeGlobalCommonHardware();

    await fetchMealAPIData();

    routeToSpecificPageModules();

    runIntersectionRevealPipeline();
});

// ==========================================================================
// FETCH API DATA
// ==========================================================================

async function fetchMealAPIData() {

    try {

        const response = await fetch(
            "https://www.themealdb.com/api/json/v1/1/search.php?s="
        );

        if (!response.ok) {
            throw new Error("API fetch failed");
        }

        const data = await response.json();

        if (!data.meals) {
            throw new Error("No meals found");
        }

        RESTAURANT_FOOD_DATABASE = data.meals
            .slice(0, 15)
            .map((meal, index) => {

                return {
                    id: `meal-${index}`,
                    category: "mains",
                    title: meal.strMeal,
                    description:
                        meal.strInstructions.substring(0, 120) + "...",
                    price:
                        Math.floor(Math.random() * 50) + 20,
                    rating:
                        (Math.random() * 1 + 4).toFixed(1),
                    img: meal.strMealThumb
                };
            });

        console.log("API Connected Successfully");

    } catch (error) {

        console.error(error);

        triggerToastPopup(
            "Failed to load meals from API"
        );
    }
}

// ==========================================================================
// LOCAL STORAGE
// ==========================================================================

function loadStateFromStorage() {

    try {

        const rawCart =
            localStorage.getItem("hub_session_cart_2026");

        if (rawCart) {
            systemSessionCart = JSON.parse(rawCart);
        }

        const rawLikes =
            localStorage.getItem("hub_likes_map_2026");

        if (rawLikes) {
            globalLikesMap = JSON.parse(rawLikes);
        }

    } catch (e) {

        systemSessionCart = [];
        globalLikesMap = {};
    }

    updateNavbarCartStateBadges();
}

function saveStateToStorage() {

    localStorage.setItem(
        "hub_session_cart_2026",
        JSON.stringify(systemSessionCart)
    );

    localStorage.setItem(
        "hub_likes_map_2026",
        JSON.stringify(globalLikesMap)
    );

    updateNavbarCartStateBadges();
}

// ==========================================================================
// COMMON FUNCTIONS
// ==========================================================================

function initializeGlobalCommonHardware() {

    const burger =
        document.getElementById("burger-menu");

    const navLinks =
        document.getElementById("nav-links");

    if (burger && navLinks) {

        burger.addEventListener("click", () => {

            navLinks.classList.toggle(
                "mobile-nav-active"
            );

            burger.classList.toggle("toggle");
        });
    }

    window.addEventListener("scroll", () => {

        const scrollIndicator =
            document.getElementById("scroll-progress");

        if (scrollIndicator) {

            const documentHeight =
                document.documentElement.scrollHeight -
                document.documentElement.clientHeight;

            const scrollPercentage =
                (window.scrollY / documentHeight) * 100;

            scrollIndicator.style.width =
                scrollPercentage + "%";
        }
    });
}

function updateNavbarCartStateBadges() {

    const totalCount =
        systemSessionCart.reduce(
            (acc, item) => acc + item.quantity,
            0
        );

    const badge =
        document.getElementById("cart-badge");

    if (badge) {
        badge.textContent = totalCount;
    }
}

function triggerToastPopup(message) {

    const container =
        document.getElementById(
            "notification-container"
        );

    if (!container) return;

    const toast =
        document.createElement("div");

    toast.className = "toast glass-card";

    toast.innerHTML = `
        <span>${message}</span>
    `;

    container.appendChild(toast);

    setTimeout(() => {
        toast.style.transform = "translateX(0)";
    }, 100);

    setTimeout(() => {

        toast.style.transform =
            "translateX(120%)";

        setTimeout(() => {
            toast.remove();
        }, 300);

    }, 3000);
}

// ==========================================================================
// ROUTING
// ==========================================================================

function routeToSpecificPageModules() {

    switch (activePageIdentifier) {

        case "home":
            executeHomePageModule();
            break;

        case "menu":
            executeMenuPageModule();
            break;

        case "gallery":
            executeGalleryPageModule();
            break;

        case "reviews":
            executeReviewsPageModule();
            break;

        case "cart":
            executeCartPageModule();
            break;

        case "booking":
            executeBookingPageModule();
            break;

        case "contact":
            executeContactPageModule();
            break;
    }
}

// ==========================================================================
// HOME PAGE
// ==========================================================================

function executeHomePageModule() {

    const loader =
        document.getElementById("loading-screen");

    if (loader) {

        setTimeout(() => {

            loader.style.opacity = "0";
            loader.style.visibility = "hidden";

        }, 1000);
    }

    const heroCarousel =
        document.getElementById("hero-carousel");

    if (heroCarousel) {

        let current = 0;

        heroCarousel.style.backgroundImage =
            `url('${HERO_CAROUSEL_IMAGES[0]}')`;

        setInterval(() => {

            current++;

            if (current >= HERO_CAROUSEL_IMAGES.length) {
                current = 0;
            }

            heroCarousel.style.backgroundImage =
                `url('${HERO_CAROUSEL_IMAGES[current]}')`;

        }, 5000);
    }

    startTypingEffect();

    const featuredGrid =
        document.getElementById(
            "featured-grid-target"
        );

    if (featuredGrid) {

        renderFoodGridTemplate(
            RESTAURANT_FOOD_DATABASE.slice(0, 3),
            featuredGrid
        );
    }
}

// ==========================================================================
// TYPING EFFECT
// ==========================================================================

function startTypingEffect() {

    const target =
        document.getElementById("typing-target");

    if (!target) return;

    let stringIndex = 0;
    let charIndex = 0;
    let deleting = false;

    function typeLoop() {

        const currentText =
            HERO_TYPING_STRINGS[stringIndex];

        if (!deleting) {

            target.textContent =
                currentText.substring(0, charIndex + 1);

            charIndex++;

            if (charIndex === currentText.length) {

                deleting = true;

                setTimeout(typeLoop, 1500);

                return;
            }

        } else {

            target.textContent =
                currentText.substring(0, charIndex - 1);

            charIndex--;

            if (charIndex === 0) {

                deleting = false;

                stringIndex++;

                if (
                    stringIndex >=
                    HERO_TYPING_STRINGS.length
                ) {
                    stringIndex = 0;
                }
            }
        }

        setTimeout(
            typeLoop,
            deleting ? 50 : 100
        );
    }

    typeLoop();
}

// ==========================================================================
// MENU PAGE
// ==========================================================================

function executeMenuPageModule() {

    const grid =
        document.getElementById(
            "catalog-grid-target"
        );

    if (!grid) return;

    renderFoodGridTemplate(
        RESTAURANT_FOOD_DATABASE,
        grid
    );

    const searchInput =
        document.getElementById(
            "menu-search-input"
        );

    if (searchInput) {

        searchInput.addEventListener("input", () => {

            const query =
                searchInput.value.toLowerCase();

            const filtered =
                RESTAURANT_FOOD_DATABASE.filter(
                    item =>
                        item.title
                            .toLowerCase()
                            .includes(query)
                );

            renderFoodGridTemplate(
                filtered,
                grid
            );
        });
    }
}

// ==========================================================================
// FOOD CARD RENDER
// ==========================================================================

function renderFoodGridTemplate(dataList, target) {

    if (!target) return;

    target.innerHTML = "";

    if (dataList.length === 0) {

        target.innerHTML =
            `<h2>No food items found</h2>`;

        return;
    }

    dataList.forEach(dish => {

        const card =
            document.createElement("div");

        card.className = "food-card";

        card.innerHTML = `
            <div class="card-img-holder">
                <img 
                    src="${dish.img}"
                    alt="${dish.title}"
                    style="
                        width:100%;
                        height:250px;
                        object-fit:cover;
                    "
                >
            </div>

            <div class="card-details">

                <div class="card-header-row">
                    <h3>${dish.title}</h3>
                    <span class="card-price">
                        $${dish.price}
                    </span>
                </div>

                <p>${dish.description}</p>

                <div class="card-footer-row">

                    <span class="card-rating-badge">
                        ⭐ ${dish.rating}
                    </span>

                    <button
                        class="btn btn-primary add-cart-btn"
                        data-id="${dish.id}"
                    >
                        Add To Cart
                    </button>

                </div>

            </div>
        `;

        target.appendChild(card);
    });

    attachCartEvents();
}

// ==========================================================================
// CART EVENTS
// ==========================================================================

function attachCartEvents() {

    document.querySelectorAll(".add-cart-btn")
        .forEach(btn => {

            btn.addEventListener("click", () => {

                const id = btn.dataset.id;

                const product =
                    RESTAURANT_FOOD_DATABASE.find(
                        item => item.id === id
                    );

                if (!product) return;

                const existing =
                    systemSessionCart.find(
                        item => item.id === id
                    );

                if (existing) {

                    existing.quantity++;

                } else {

                    systemSessionCart.push({
                        ...product,
                        quantity: 1
                    });
                }

                saveStateToStorage();

                triggerToastPopup(
                    `${product.title} added to cart`
                );
            });
        });
}

// ==========================================================================
// CART PAGE
// ==========================================================================

function executeCartPageModule() {

    const target =
        document.getElementById(
            "cart-items-page-target"
        );

    if (!target) return;

    target.innerHTML = "";

    if (systemSessionCart.length === 0) {

        target.innerHTML =
            `<h2>Your Cart Is Empty</h2>`;

        return;
    }

    let subtotal = 0;

    systemSessionCart.forEach(item => {

        subtotal +=
            item.price * item.quantity;

        const div =
            document.createElement("div");

        div.className = "glass-card";

        div.style.marginBottom = "20px";

        div.innerHTML = `
            <h3>${item.title}</h3>
            <p>Quantity: ${item.quantity}</p>
            <p>Price: $${item.price}</p>
        `;

        target.appendChild(div);
    });

    updatePrice("price-subtotal", subtotal);
    updatePrice("price-tax", subtotal * 0.1);
    updatePrice("price-delivery", 15);
    updatePrice(
        "price-grand",
        subtotal + subtotal * 0.1 + 15
    );
}

function updatePrice(id, value) {

    const el =
        document.getElementById(id);

    if (el) {

        el.textContent =
            `$${value.toFixed(2)}`;
    }
}

// ==========================================================================
// GALLERY PAGE FIXED
// ==========================================================================

function executeGalleryPageModule() {

    const grid =
        document.getElementById(
            "masonry-grid-target"
        );

    if (!grid) return;

    grid.innerHTML = "";

    GALLERY_ARCHIVES_ARRAY.forEach(item => {

        const card =
            document.createElement("div");

        card.className = "glass-card";

        card.style.marginBottom = "25px";

        card.innerHTML = `
            <div style="
                overflow:hidden;
                border-radius:12px;
            ">
                <img
                    src="${item.src}?auto=format&fit=crop&w=800&q=80"
                    alt="${item.cap}"
                    style="
                        width:100%;
                        height:320px;
                        object-fit:cover;
                        display:block;
                        border-radius:12px;
                    "
                >
            </div>

            <h3 style="
                margin-top:15px;
                color:white;
            ">
                ${item.cap}
            </h3>
        `;

        grid.appendChild(card);
    });
}

// ==========================================================================
// REVIEWS PAGE FIXED
// ==========================================================================

function executeReviewsPageModule() {

    const target =
        document.getElementById(
            "static-reviews-grid-target"
        );

    if (!target) return;

    target.innerHTML = "";

    PRESS_CRITIQUES_ARRAY.forEach(review => {

        const card =
            document.createElement("div");

        card.className = "glass-card";

        card.style.padding = "25px";

        card.innerHTML = `
            <h3>${review.name}</h3>

            <small style="color:#aaa;">
                ${review.role}
            </small>

            <p style="
                margin-top:15px;
                line-height:1.7;
            ">
                "${review.text}"
            </p>

            <div style="
                margin-top:15px;
                color:gold;
            ">
                ★★★★★
            </div>
        `;

        target.appendChild(card);
    });
}

// ==========================================================================
// BOOKING PAGE FIXED
// ==========================================================================

function executeBookingPageModule() {

    const form =
        document.getElementById(
            "realtime-booking-form"
        );

    if (!form) return;

    form.addEventListener("submit", e => {

        e.preventDefault();

        const name =
            document.getElementById("book-name")
            .value.trim();

        const email =
            document.getElementById("book-email")
            .value.trim();

        const phone =
            document.getElementById("book-phone")
            .value.trim();

        const guests =
            document.getElementById("book-guests")
            .value.trim();

        const date =
            document.getElementById("book-date")
            .value;

        const time =
            document.getElementById("book-time")
            .value;

        if (
            name === "" ||
            email === "" ||
            phone === "" ||
            guests === "" ||
            date === "" ||
            time === ""
        ) {

            triggerToastPopup(
                "Please fill all reservation fields"
            );

            return;
        }

        const emailRegex =
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(email)) {

            triggerToastPopup(
                "Invalid email address"
            );

            return;
        }

        if (phone.length < 8) {

            triggerToastPopup(
                "Invalid phone number"
            );

            return;
        }

        triggerToastPopup(
            "Reservation submitted successfully"
        );

        form.reset();
    });
}

// ==========================================================================
// CONTACT PAGE
// ==========================================================================

function executeContactPageModule() {

    const form =
        document.getElementById(
            "contact-message-form"
        );

    if (!form) return;

    form.addEventListener("submit", e => {

        e.preventDefault();

        const name =
            document.getElementById(
                "contact-name"
            ).value.trim();

        const email =
            document.getElementById(
                "contact-email"
            ).value.trim();

        const message =
            document.getElementById(
                "contact-body"
            ).value.trim();

        if (
            name === "" ||
            email === "" ||
            message === ""
        ) {

            triggerToastPopup(
                "Please fill all contact fields"
            );

            return;
        }

        triggerToastPopup(
            "Message sent successfully"
        );

        form.reset();
    });
}

// ==========================================================================
// INTERSECTION OBSERVER
// ==========================================================================

function runIntersectionRevealPipeline() {

    const observer =
        new IntersectionObserver(entries => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    entry.target.classList.add(
                        "revealed"
                    );
                }
            });

        }, {
            threshold: 0.1
        });

    document
        .querySelectorAll(".js-reveal")
        .forEach(el => observer.observe(el));
}