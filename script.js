// ==========================================
// Feature 1: Live GitHub Pages URL Previewer
// ==========================================
const userInput = document.getElementById("gh-user");
const repoInput = document.getElementById("gh-repo");
const liveUrlText = document.getElementById("live-url-text");
const repoWarning = document.getElementById("repo-warning");
const copyUrlBtn = document.getElementById("copy-url-btn");

function updateLiveUrl() {
  const rawUser = userInput.value.trim();
  const rawRepo = repoInput.value.trim();

  const cleanUser = (rawUser || "username").replace(/\s+/g, "-");
  const cleanRepo = (rawRepo || "my-first-site").replace(/\s+/g, "-");

  // Warn beginners about spaces or uppercase letters that often cause broken links
  const warnings = [];
  if (/\s/.test(rawRepo)) {
    warnings.push("GitHub replaces spaces in repository names with hyphens (-).");
  }
  if (/[A-Z]/.test(rawRepo)) {
    warnings.push("Tip: lowercase repo names are easier to share and avoid case-sensitive typos.");
  }

  if (warnings.length > 0) {
    repoWarning.textContent = warnings.join(" ");
    repoWarning.hidden = false;
  } else {
    repoWarning.hidden = true;
  }

  liveUrlText.textContent = `https://${cleanUser.toLowerCase()}.github.io/${cleanRepo}/`;
}

userInput.addEventListener("input", updateLiveUrl);
repoInput.addEventListener("input", updateLiveUrl);

copyUrlBtn.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(liveUrlText.textContent);
    const original = copyUrlBtn.textContent;
    copyUrlBtn.textContent = "Copied!";
    setTimeout(() => {
      copyUrlBtn.textContent = original;
    }, 1500);
  } catch {
    copyUrlBtn.textContent = "Select & Ctrl+C";
  }
});

// ===================================================
// Feature 2: Interactive Step Progress & localStorage
// ===================================================
const STORAGE_KEY = "gh_pages_guide_completed_steps_v1";
const checkboxes = document.querySelectorAll(".step-check");
const progressLabel = document.getElementById("progress-label");
const progressFill = document.getElementById("progress-fill");
const resetBtn = document.getElementById("reset-progress-btn");

function loadCompletedSteps() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return new Set(saved);
  } catch {
    return new Set();
  }
}

function saveCompletedSteps(set) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...set]));
}

function renderProgress() {
  const completed = loadCompletedSteps();
  const total = checkboxes.length;

  checkboxes.forEach((cb) => {
    const stepNum = cb.dataset.step;
    const isDone = completed.has(stepNum);
    cb.checked = isDone;
    const card = cb.closest(".step-card");
    if (card) {
      card.classList.toggle("is-done", isDone);
    }
  });

  const count = completed.size;
  const pct = Math.round((count / total) * 100);
  progressLabel.textContent = `${count} / ${total} steps completed`;
  progressFill.style.width = `${pct}%`;
}

checkboxes.forEach((cb) => {
  cb.addEventListener("change", () => {
    const completed = loadCompletedSteps();
    if (cb.checked) {
      completed.add(cb.dataset.step);
    } else {
      completed.delete(cb.dataset.step);
    }
    saveCompletedSteps(completed);
    renderProgress();
  });
});

resetBtn.addEventListener("click", () => {
  localStorage.removeItem(STORAGE_KEY);
  renderProgress();
});

renderProgress();

// =======================================================
// Feature 3: Troubleshooting Drawer & Category Filtering
// =======================================================
const toggleDrawerBtn = document.getElementById("toggle-drawer-btn");
const troubleshootBody = document.getElementById("troubleshoot-body");
const filterBtns = document.querySelectorAll(".filter-btn");
const gotchaItems = document.querySelectorAll(".gotcha-item");

toggleDrawerBtn.addEventListener("click", () => {
  const isHidden = troubleshootBody.hidden;
  troubleshootBody.hidden = !isHidden;
  toggleDrawerBtn.textContent = isHidden ? "Hide Fixes" : "Show Fixes";
  toggleDrawerBtn.setAttribute("aria-expanded", String(isHidden));
});

filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    const filter = btn.dataset.filter;
    gotchaItems.forEach((item) => {
      const cats = (item.dataset.category || "").split(" ");
      item.hidden = filter !== "all" && !cats.includes(filter);
    });
  });
});
