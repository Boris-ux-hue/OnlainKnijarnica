const cards = [...document.querySelectorAll(".book-card")];
const categoryButtons = document.querySelectorAll(".category-card");
const searchInput = document.getElementById("book-search");
const favoritesToggle = document.querySelector(".favorites-toggle");
const emptyState = document.getElementById("empty-state");
const cartButton = document.querySelector(".cart-button");
const cartDialog = document.getElementById("cart-dialog");
const cartItems = document.getElementById("cart-items");
const cartCount = document.getElementById("cart-count");
const cartTotal = document.getElementById("cart-total");
const cartEmpty = document.getElementById("cart-empty");
const navLinks = document.querySelectorAll(".main-nav a");
const favoriteStorageKey = "litera-favorites";
const cartStorageKey = "litera-cart";
let favorites = new Set();
let cart = new Map();
let showFavorites = false;

navLinks.forEach((link) => {
    link.addEventListener("click", () => {
        navLinks.forEach((item) => {
            item.classList.remove("active");
            item.removeAttribute("aria-current");
        });
        link.classList.add("active");
        link.setAttribute("aria-current", "page");
    });
});

const products = new Map([...document.querySelectorAll(".add-button")].map((button) => [
    button.dataset.title,
    {
        title: button.dataset.title,
        price: Number(button.dataset.price),
        author: button.closest(".book-card").querySelector(".author").textContent.trim(),
    },
]));

try {
    const savedCart = JSON.parse(localStorage.getItem(cartStorageKey) || "[]");
    if (Array.isArray(savedCart)) {
        savedCart.forEach((item) => {
            if (
                item &&
                products.has(item.title) &&
                Number.isInteger(item.quantity) &&
                item.quantity > 0
            ) {
                cart.set(item.title, item.quantity);
            }
        });
    }
} catch (error) {
    console.warn("Could not load saved cart.", error);
}

try {
    const savedFavorites = JSON.parse(localStorage.getItem(favoriteStorageKey) || "[]");
    if (Array.isArray(savedFavorites)) {
        favorites = new Set(savedFavorites.filter((title) => typeof title === "string"));
    }
} catch (error) {
    console.warn("Could not load saved favorites.", error);
}

function saveCart() {
    try {
        localStorage.setItem(
            cartStorageKey,
            JSON.stringify([...cart].map(([title, quantity]) => ({ title, quantity })))
        );
    } catch (error) {
        console.warn("Could not save cart.", error);
    }
}

function renderCart() {
    cartItems.replaceChildren();
    let itemCount = 0;
    let total = 0;

    cart.forEach((quantity, title) => {
        const product = products.get(title);
        if (!product) return;

        itemCount += quantity;
        total += product.price * quantity;

        const row = document.createElement("article");
        row.className = "cart-item";

        const details = document.createElement("div");
        details.className = "cart-item-details";
        const name = document.createElement("strong");
        name.textContent = product.title;
        const author = document.createElement("span");
        author.textContent = product.author;
        details.append(name, author);

        const controls = document.createElement("div");
        controls.className = "cart-item-controls";
        const quantityLabel = document.createElement("span");
        quantityLabel.textContent = `× ${quantity}`;
        const price = document.createElement("strong");
        price.textContent = `${(product.price * quantity).toFixed(2)} лв.`;
        const remove = document.createElement("button");
        remove.className = "cart-remove";
        remove.type = "button";
        remove.dataset.removeTitle = title;
        remove.setAttribute("aria-label", `Премахни ${title} от кошницата`);
        remove.textContent = "Премахни";
        controls.append(quantityLabel, price, remove);
        row.append(details, controls);
        cartItems.append(row);
    });

    cartCount.textContent = itemCount;
    cartTotal.textContent = `${total.toFixed(2)} лв.`;
    cartEmpty.hidden = itemCount > 0;
    cartItems.hidden = itemCount === 0;
}

document.querySelectorAll(".add-button").forEach((button) => {
    button.addEventListener("click", () => {
        const title = button.dataset.title;
        cart.set(title, (cart.get(title) || 0) + 1);
        saveCart();
        renderCart();
        button.textContent = "✓";
        setTimeout(() => { button.textContent = "+"; }, 900);
    });
});

cartButton.addEventListener("click", () => cartDialog.showModal());
document.querySelector(".cart-close").addEventListener("click", () => cartDialog.close());
cartDialog.addEventListener("click", (event) => {
    if (event.target === cartDialog) cartDialog.close();
});
cartItems.addEventListener("click", (event) => {
    const removeButton = event.target.closest("[data-remove-title]");
    if (!removeButton) return;

    cart.delete(removeButton.dataset.removeTitle);
    saveCart();
    renderCart();
});

function updateFavoriteButtons() {
    document.querySelectorAll(".favorite").forEach((button) => {
        const isFavorite = favorites.has(button.dataset.title);
        button.classList.toggle("active", isFavorite);
        button.setAttribute("aria-pressed", String(isFavorite));
        button.setAttribute(
            "aria-label",
            `${isFavorite ? "Премахни" : "Добави"} ${button.dataset.title} ${isFavorite ? "от" : "в"} любими`
        );
        button.textContent = isFavorite ? "♥" : "♡";
    });
}

function saveFavorites() {
    try {
        localStorage.setItem(favoriteStorageKey, JSON.stringify([...favorites]));
    } catch (error) {
        console.warn("Could not save favorites.", error);
    }
}

document.querySelectorAll(".favorite").forEach((button) => {
    button.addEventListener("click", () => {
        const title = button.dataset.title;
        if (favorites.has(title)) {
            favorites.delete(title);
        } else {
            favorites.add(title);
        }
        saveFavorites();
        updateFavoriteButtons();
        renderCart();
        filterBooks();
    });
});

function filterBooks() {
    const selectedCategory = document.querySelector(".category-card.selected");
    const selected = selectedCategory ? selectedCategory.dataset.category : "Всички";
    const term = searchInput.value.trim().toLocaleLowerCase("bg");
    let visibleCount = 0;

    cards.forEach((card) => {
        const matchesCategory = selected === "Всички" || card.dataset.category === selected;
        const matchesSearch = card.dataset.title.toLocaleLowerCase("bg").includes(term);
        const matchesFavorites = !showFavorites || favorites.has(card.querySelector(".favorite").dataset.title);
        const isVisible = matchesCategory && matchesSearch && matchesFavorites;
        card.classList.toggle("hidden", !isVisible);
        if (isVisible) visibleCount += 1;
    });

    emptyState.hidden = visibleCount > 0;
}

categoryButtons.forEach((button) => {
    button.addEventListener("click", () => {
        categoryButtons.forEach((item) => item.classList.remove("selected"));
        button.classList.add("selected");
        filterBooks();
        document.getElementById("catalog").scrollIntoView({ behavior: "smooth" });
    });
});

searchInput.addEventListener("input", filterBooks);
document.querySelector(".search-toggle").addEventListener("click", () => {
    searchInput.focus({ preventScroll: true });
    searchInput.scrollIntoView({ behavior: "smooth", block: "center" });
});

favoritesToggle.addEventListener("click", () => {
    showFavorites = !showFavorites;
    favoritesToggle.classList.toggle("active", showFavorites);
    favoritesToggle.setAttribute("aria-pressed", String(showFavorites));
    favoritesToggle.setAttribute(
        "aria-label",
        showFavorites ? "Покажи всички книги" : "Показване на харесаните книги"
    );
    filterBooks();
    document.getElementById("catalog").scrollIntoView({ behavior: "smooth" });
});

updateFavoriteButtons();
filterBooks();
