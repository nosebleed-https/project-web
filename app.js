const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".navigation");
const dropdown = navigation.querySelector("details");

const desktopHover = window.matchMedia("(min-width: 700px) and (hover: hover)");

dropdown.addEventListener("pointerenter", function (event) {
    if (desktopHover.matches && event.pointerType === "mouse") {
        dropdown.open = true;
    }
});

dropdown.addEventListener("pointerleave", function (event) {
    const pointerIsMouse = event.pointerType === "mouse";
    const focusLeft = !dropdown.contains(document.activeElement);
    if (desktopHover.matches && pointerIsMouse && focusLeft) {
        dropdown.open = false;
    }
});

dropdown.addEventListener("focusout", function (event) {
    const focusLeft = !dropdown.contains(event.relatedTarget);
    if (focusLeft && !dropdown.matches(":hover")) {
        dropdown.open = false;
    }
});

function closeMenu() {
    navigation.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    dropdown.open = false;
}

menuToggle.addEventListener("click", function () {
    if (navigation.classList.contains("open")) {
        closeMenu();
        return;
    }
    navigation.classList.add("open");
    menuToggle.setAttribute("aria-expanded", "true");
});

navigation.addEventListener("click", function (event) {
    if (event.target.closest("a")) {
        closeMenu();
    }
});

document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape") {
        return;
    }
    if (dropdown.open) {
        dropdown.open = false;
        dropdown.querySelector("summary").focus();
    } else if (navigation.classList.contains("open")) {
        closeMenu();
        menuToggle.focus();
    }
});

const slides = Array.from(document.querySelectorAll(".slide article"));
const counter = document.querySelector("#counter");
let slideIndex = 0;

function changeSlide(step) {
    slides[slideIndex].hidden = true;
    slideIndex = (slideIndex + step + slides.length) % slides.length;
    slides[slideIndex].hidden = false;
    counter.textContent = (slideIndex + 1) + " / " + slides.length;
}

const previous = document.querySelector("#prev");
const next = document.querySelector("#next");
previous.addEventListener("click", () => changeSlide(-1));
next.addEventListener("click", () => changeSlide(1));

const form = document.querySelector("#form");
const submitButton = form.querySelector("button[type=submit]");
const role = form.elements.namedItem("role");
const game = form.elements.namedItem("game");
const demo = form.elements.namedItem("demo");
const selection = document.querySelector("#selection");
const gameField = document.querySelector("#game-field");
const demoField = document.querySelector("#demo-field");
const status = document.querySelector("#status");

function updateForm() {
    const isDeveloper = role.value === "developer";
    gameField.hidden = role.value !== "player";
    game.disabled = gameField.hidden;
    selection.hidden = game.disabled || !game.value;
    selection.textContent = (
        selection.hidden
        ? ""
        : "Выбрана игра «" + game.value + "»"
    );
    demoField.hidden = !isDeveloper;
    demo.disabled = !isDeveloper;
    demo.required = isDeveloper;
    status.textContent = "";
}

role.addEventListener("change", updateForm);
game.addEventListener("change", updateForm);
form.addEventListener("input", function () {
    status.textContent = "";
});

document.querySelectorAll("[data-game], [data-role]").forEach(function (link) {
    link.addEventListener("click", function () {
        role.value = link.dataset.role || "player";
        game.value = link.dataset.game || "";
        updateForm();
    });
});

form.addEventListener("submit", async function (event) {
    event.preventDefault();
    if (submitButton.disabled) {
        return;
    }
    const nickname = form.elements.namedItem("nickname");
    if (!nickname.value.trim()) {
        status.textContent = "Введи имя или ник.";
        nickname.focus();
        return;
    }
    const webLink = /^https?:\/\//i;
    if (!demo.disabled && !webLink.test(demo.value)) {
        status.textContent = "Начни ссылку на демо с https:// или http://.";
        demo.focus();
        return;
    }
    const endpoint = form.dataset.endpoint;
    if (!endpoint) {
        status.textContent = "Приём заявок ещё не подключён.";
        return;
    }

    const application = new FormData(form);
    application.set("nickname", nickname.value.trim());
    application.set("role", role.selectedOptions[0].textContent);
    submitButton.disabled = true;
    status.textContent = "Отправляем заявку…";
    const retryMessage = "Не удалось отправить заявку. Попробуй ещё раз.";

    try {
        const response = await fetch(endpoint, {
            body: application,
            headers: {Accept: "application/json"},
            method: "POST"
        });
        if (response.status === 429) {
            status.textContent = "Слишком много заявок. Попробуй чуть позже.";
            return;
        }
        if (!response.ok) {
            status.textContent = retryMessage;
            return;
        }

        form.reset();
        updateForm();
        status.textContent = "Заявка отправлена организатору.";
    } catch {
        status.textContent = retryMessage;
    } finally {
        submitButton.disabled = false;
    }
});

updateForm();


const filters = document.querySelector(".filters");
const filterButtons = filters.querySelectorAll("button");
const gameList = document.querySelector(".games");
const gameCards = gameList.querySelectorAll(".game");

filters.addEventListener("click", function (event) {
    const button = event.target.closest("[data-filter]");
    if (!button) {
        return;
    }

    const genre = button.dataset.filter;
    gameList.classList.toggle("filtered", genre !== "all");
    filterButtons.forEach(function (item) {
        item.setAttribute("aria-pressed", String(item === button));
    });
    gameCards.forEach(function (card) {
        card.hidden = genre !== "all" && card.dataset.genre !== genre;
    });
});

filters.hidden = false;

const video = document.querySelector("#hero-video");
const videoToggle = document.querySelector(".video-toggle");

function updateVideoButton() {
    videoToggle.textContent = (
        video.paused
        ? "Запустить видео"
        : "Поставить видео на паузу"
    );
}

function playVideo() {
    return video.play().catch(updateVideoButton);
}

videoToggle.hidden = false;
video.addEventListener("play", updateVideoButton);
video.addEventListener("pause", updateVideoButton);
videoToggle.addEventListener("click", function () {
    if (video.paused) {
        playVideo();
    } else {
        video.pause();
    }
});

updateVideoButton();

const merchForm = document.querySelector("#merch-calculator");
const merchProduct = merchForm.elements.namedItem("product");
const merchQuantity = merchForm.elements.namedItem("quantity");
const merchOptions = merchForm.querySelectorAll("[data-product]");
const merchTotal = document.querySelector("#merch-total");
const merchDetail = document.querySelector("#merch-detail");
const rubles = new Intl.NumberFormat("ru-RU", {
    currency: "RUB",
    maximumFractionDigits: 0,
    style: "currency"
});

function updateMerch() {
    let unitPrice = Number(merchProduct.selectedOptions[0].dataset.price);
    for (const option of merchOptions) {
        const control = option.querySelector("input, select");
        option.hidden = option.dataset.product !== merchProduct.value;
        control.disabled = option.hidden;
        const selected = control.type !== "checkbox" || control.checked;
        if (!control.disabled && selected) {
            unitPrice += Number(control.value);
        }
    }

    const enteredQuantity = merchQuantity.value.trim();
    const quantity = Number(enteredQuantity);
    const total = unitPrice * quantity;
    const wholeNumber = (/^[1-9]\d*$/).test(enteredQuantity);
    const valid = wholeNumber && Number.isSafeInteger(total);
    merchQuantity.setAttribute("aria-invalid", String(!valid));
    if (!valid) {
        merchTotal.textContent = "—";
        merchDetail.textContent = "Введи целое положительное число поменьше.";
        return;
    }
    merchTotal.textContent = rubles.format(total);
    const units = quantity.toLocaleString("ru-RU");
    merchDetail.textContent = rubles.format(unitPrice) + " × " + units + " шт.";
}

merchForm.addEventListener("input", updateMerch);
merchForm.addEventListener("submit", (event) => event.preventDefault());
updateMerch();
