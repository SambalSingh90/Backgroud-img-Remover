// ===== DOM REFS =====
const addCard = document.getElementById("addCard");
const displayCard = document.getElementById("displayCard");
const downloadCard = document.getElementById("downloadCard");
const fileInput = document.getElementById("fileInput");
const displayImg = document.getElementById("display-img");
const startBtn = document.getElementById("startBtn");
const afterImg = document.getElementById("afterImg");
const beforeThumb = document.getElementById("beforeThumb");
const downloadHref = document.getElementById("downloadHref");
const loader = document.getElementById("loader");
const loaderText = document.getElementById("loaderText");

const reader = new FileReader();
const formData = new FormData();
let file = null;

const API_URL = "https://api.remove.bg/v1.0/removebg";
const API_KEY = "MKcutZL9EBkjFmhEEtjkggqP";

// ===== SCREEN MANAGEMENT =====
function showCard(card) {
    // Hide all
    [addCard, displayCard, downloadCard].forEach(c => {
        if (c.classList.contains("active")) {
            c.classList.remove("active");
            c.style.display = "none";
        }
    });
    // Show target
    card.style.display = "flex";
    // Force reflow for animation
    void card.offsetWidth;
    card.classList.add("active");
}

// Start with add card
showCard(addCard);

// ===== RIPPLE EFFECT =====
document.querySelectorAll('.card button').forEach(btn => {
    btn.addEventListener('click', function(e) {
        const rect = this.getBoundingClientRect();
        const ripple = document.createElement('span');
        ripple.className = 'ripple';
        const size = Math.max(rect.width, rect.height);
        ripple.style.width = ripple.style.height = size + 'px';
        ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
        ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
        this.appendChild(ripple);
        setTimeout(() => ripple.remove(), 600);
    });
});

// ===== FILE UPLOAD =====
fileInput.addEventListener("change", () => {
    file = fileInput.files[0];
    if (!file) return;

    reader.readAsDataURL(file);
    reader.onloadend = () => {
        displayImg.src = reader.result;
        beforeThumb.src = reader.result;
    };
    // Reset loader state
    loader.classList.remove("active");
    loaderText.style.display = "none";
    showCard(displayCard);
});

// ===== REMOVE BACKGROUND =====
startBtn.addEventListener("click", () => {
    if (!file) {
        alert("Please select an image first.");
        return;
    }

    // Show loader
    loader.classList.add("active");
    loaderText.style.display = "block";
    startBtn.disabled = true;
    startBtn.textContent = "⏳ Processing...";

    formData.append("image_file", file);

    fetch(API_URL, {
            method: "POST",
            headers: { "X-Api-key": API_KEY },
            body: formData,
        })
        .then((res) => {
            if (!res.ok) throw new Error("API error: " + res.status);
            return res.blob();
        })
        .then((blob) => {
            reader.readAsDataURL(blob);
            reader.onloadend = () => {
                afterImg.src = reader.result;
                downloadHref.setAttribute("href", reader.result);
                // Hide loader
                loader.classList.remove("active");
                loaderText.style.display = "none";
                startBtn.disabled = false;
                startBtn.textContent = "🚀 Remove Background";
                // Show download card
                showCard(downloadCard);
                // Show thumbnail with delay
                setTimeout(() => {
                    beforeThumb.classList.add("show");
                }, 300);
            };
        })
        .catch((err) => {
            console.error(err);
            alert("Something went wrong. Please try again.");
            loader.classList.remove("active");
            loaderText.style.display = "none";
            startBtn.disabled = false;
            startBtn.textContent = "🚀 Remove Background";
        });
});

// ===== KEYBOARD SHORTCUT: Enter to remove =====
document.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && displayCard.classList.contains("active")) {
        startBtn.click();
    }
});