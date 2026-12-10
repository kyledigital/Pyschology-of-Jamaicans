document.addEventListener("DOMContentLoaded", () => {
  initThemeToggle();
  initVibeTest();
});

const VIBE_OUTCOMES = {
  Sweet: {
    insight: "That fits. The road feels good when the music, costume, and company line up."
  },
  Hype: {
    insight: "You are catching the loud part: truck pressure, big hooks, and everybody wanting the moment."
  },
  Flirty: {
    insight: "That makes sense. Styling, waistline, confidence, and being seen are part of the language."
  },
  Watchful: {
    insight: "That is a real read. People are having fun, but still watching timing, transport, and who is around."
  },
  "Too much": {
    insight: "That is part of it too. The energy is real, but not every moment lands clean."
  }
};

function initThemeToggle() {
  const body = document.body;
  const toggle = document.getElementById("theme-toggle");
  const label = toggle?.querySelector(".theme-toggle-label");
  const themeColor = document.querySelector('meta[name="theme-color"]');

  if (!body || !toggle || !label) return;

  const themeMap = {
    pulse: {
      label: "Green ink",
      nextLabel: "Red ink",
      color: "#263b2e"
    },
    carnival: {
      label: "Red ink",
      nextLabel: "Green ink",
      color: "#912d23"
    }
  };

  let storedTheme = "";

  try {
    storedTheme = window.localStorage.getItem("carnivalSignalTheme") || "";
  } catch (error) {
    storedTheme = "";
  }

  const initialTheme = themeMap[storedTheme] ? storedTheme : body.dataset.theme || "pulse";

  const applyTheme = (theme, shouldStore) => {
    const nextTheme = themeMap[theme] ? theme : "pulse";
    const config = themeMap[nextTheme];

    body.dataset.theme = nextTheme;
    label.textContent = config.label;
    toggle.setAttribute("aria-pressed", nextTheme === "pulse" ? "true" : "false");
    toggle.setAttribute("aria-label", `Switch to ${config.nextLabel} theme`);

    if (themeColor) {
      themeColor.setAttribute("content", config.color);
    }

    if (shouldStore) {
      try {
        window.localStorage.setItem("carnivalSignalTheme", nextTheme);
      } catch (error) {
        // Theme choice is still applied even when storage is unavailable.
      }
    }
  };

  applyTheme(initialTheme, false);

  toggle.addEventListener("click", () => {
    applyTheme(body.dataset.theme === "pulse" ? "carnival" : "pulse", true);
  });
}

function initVibeTest() {
  const options = Array.from(document.querySelectorAll(".vibe-option"));
  const panel = document.getElementById("vibe-results");
  const selected = document.getElementById("selected-vibe");
  const insight = document.getElementById("vibe-insight");
  if (!panel || !selected || !insight) return;
  options.forEach(option => option.addEventListener("click", () => {
    const choice = option.dataset.option;
    for (const button of options) {
      button.classList.toggle("is-selected", button === option);
      button.setAttribute("aria-pressed", String(button === option));
    }
    panel.hidden = false;
    panel.classList.add("is-visible");
    selected.textContent = choice;
    insight.textContent = VIBE_OUTCOMES[choice].insight;
  }));
}
