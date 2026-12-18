
const newsInput = document.getElementById("newsInput");
const wordCount = document.getElementById("wordCount");
const clearBtn = document.getElementById("clearBtn");
const analysisForm = document.getElementById("analysisForm");
const checkBtn = document.getElementById("checkBtn");
const error = document.getElementById("error");

const emptyResult = document.getElementById("emptyResult");
const result = document.getElementById("result");
const verdict = document.getElementById("verdict");
const resultMessage = document.getElementById("resultMessage");
const percent = document.getElementById("percent");
const meterFill = document.getElementById("meterFill");

// Word Counter
function updateWordCount() {
    const text = newsInput.value.trim();
    const words = text ? text.split(/\s+/).length : 0;
    wordCount.textContent = `${words} words`;
}

newsInput.addEventListener("input", updateWordCount);

// Clear News
clearBtn.addEventListener("click", () => {
    newsInput.value = "";
    updateWordCount();
    error.textContent = "";

    result.classList.add("hidden");
    emptyResult.classList.remove("hidden");

    verdict.textContent = "--";
    percent.textContent = "0%";
    meterFill.style.width = "0%";
});

// Analyze News
analysisForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const news = newsInput.value.trim();
    const words = news ? news.split(/\s+/).length : 0;

    error.textContent = "";

    if (words < 20) {
        error.textContent = "Please enter at least 20 words.";
        return;
    }

    checkBtn.disabled = true;
    checkBtn.textContent = "Analyzing...";

    try {
        const response = await fetch("/predict", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                text: news
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Something went wrong.");
        }

        emptyResult.classList.add("hidden");
        result.classList.remove("hidden");

        verdict.textContent = data.verdict.toUpperCase();
        percent.textContent = `${data.percent}%`;
        meterFill.style.width = `${data.percent}%`;

        if (data.verdict === "true") {
            verdict.className = "true";
            resultMessage.textContent =
                "The analysis indicates that this news is likely to be TRUE.";
        } else {
            verdict.className = "fake";
            resultMessage.textContent =
                "The analysis indicates that this news is likely to be FAKE.";
        }

    } catch (err) {
        error.textContent = err.message;
    } finally {
        checkBtn.disabled = false;
        checkBtn.innerHTML = 'Analyze News <span>→</span>';
    }
});

// Navigation
const homePage = document.getElementById("homePage");
const learnPage = document.getElementById("learnPage");

function showHome() {
    homePage.classList.remove("hidden");
    learnPage.classList.add("hidden");
    window.scrollTo(0, 0);
}

function showLearn() {
    homePage.classList.add("hidden");
    learnPage.classList.remove("hidden");
    window.scrollTo(0, 0);
}

document.getElementById("homeLink").addEventListener("click", (e) => {
    e.preventDefault();
    showHome();
});

document.getElementById("footerHomeLink").addEventListener("click", (e) => {
    e.preventDefault();
    showHome();
});

document.getElementById("homeNav").addEventListener("click", (e) => {
    e.preventDefault();
    showHome();
});

document.getElementById("learnNav").addEventListener("click", (e) => {
    e.preventDefault();
    showLearn();
});

document.getElementById("backHomeBtn").addEventListener("click", showHome);

document.getElementById("howNav").addEventListener("click", (e) => {
    e.preventDefault();
    showHome();

    document.getElementById("how-it-works").scrollIntoView({
        behavior: "smooth"
    });
});

// Go to Analyzer
function goToAnalyzer(e) {
    e.preventDefault();
    showHome();

    document.getElementById("analyzer").scrollIntoView({
        behavior: "smooth"
    });
}

document.getElementById("analyzeNav").addEventListener("click", goToAnalyzer);
document.getElementById("heroAnalyzeBtn").addEventListener("click", goToAnalyzer);

// Mobile Navigation
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

menuToggle.addEventListener("click", () => {
    navLinks.classList.toggle("active");
});
