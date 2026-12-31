/**
 * Xenomere Coaching - Client Interaction, Coaching Application & Withdrawal Script
 * Strict CSP-friendly (zero inline handlers), XSS-safe (textContent only).
 * Step 3 module preview selections stay 100% browser-local and are NEVER transmitted.
 */
(function () {
  "use strict";

  const CFG = window.XENOMERE_CONFIG || null;

  /* ------------------------------------------------------------------------
     1. Native <dialog> Navigation Drawer (Modern Web Guidance pattern)
     ------------------------------------------------------------------------ */
  function initDrawer() {
    const drawer = document.getElementById("site-drawer");
    const openBtn = document.getElementById("drawer-open");
    if (!drawer || !openBtn) return;

    const scroller = drawer.querySelector(".Drawer-scroller");
    const sheet = drawer.querySelector(".Drawer-sheet");
    const closeBtn = document.getElementById("drawer-close");
    if (!scroller || !sheet || !closeBtn) return;

    let openToken = 0;
    let isOpening = false;
    let openGuardTimer = null;
    let closeFallbackTimer = null;

    function clearDrawerTimers() {
      if (openGuardTimer !== null) {
        window.clearTimeout(openGuardTimer);
        openGuardTimer = null;
      }
      if (closeFallbackTimer !== null) {
        window.clearTimeout(closeFallbackTimer);
        closeFallbackTimer = null;
      }
    }

    function getSheetVisibleWidth() {
      const sheetRect = sheet.getBoundingClientRect();
      const drawerRect = drawer.getBoundingClientRect();
      return Math.max(
        0,
        Math.min(sheetRect.right, drawerRect.right) -
          Math.max(sheetRect.left, drawerRect.left)
      );
    }

    function syncClosedState() {
      openToken += 1;
      isOpening = false;
      clearDrawerTimers();
      openBtn.setAttribute("aria-expanded", "false");
    }

    const visibleThreshold = Math.min(0.05, 1 / Math.max(window.innerWidth, 320));

    async function openDrawer() {
      if (drawer.open) return;
      const token = ++openToken;
      isOpening = true;
      clearDrawerTimers();
      drawer.showModal();

      if (!CSS.supports("scroll-initial-target", "nearest")) {
        scroller.scrollTo({ left: scroller.offsetWidth, behavior: "instant" });
        await new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve))
        );
      }

      if (token !== openToken || !drawer.open) {
        return;
      }

      scroller.scrollTo({ left: 0, behavior: "auto" });
      openBtn.setAttribute("aria-expanded", "true");
      openGuardTimer = window.setTimeout(() => {
        openGuardTimer = null;
        if (token !== openToken) return;
        isOpening = false;
        if (drawer.open) {
          const minVisible = Math.max(2, sheet.offsetWidth * visibleThreshold);
          if (getSheetVisibleWidth() < minVisible) {
            drawer.close();
          }
        }
      }, 650);
    }

    function closeDrawer() {
      if (!drawer.open) return;
      openToken += 1;
      isOpening = false;
      clearDrawerTimers();

      const reducedMotion =
        typeof window.matchMedia === "function" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const minVisible = Math.max(2, sheet.offsetWidth * visibleThreshold);
      if (reducedMotion || getSheetVisibleWidth() < minVisible) {
        openBtn.setAttribute("aria-expanded", "false");
        drawer.close();
        return;
      }

      scroller.scrollTo({ left: scroller.offsetWidth, behavior: "auto" });
      closeFallbackTimer = window.setTimeout(() => {
        closeFallbackTimer = null;
        if (drawer.open) {
          openBtn.setAttribute("aria-expanded", "false");
          drawer.close();
        }
      }, 450);
    }

    function finalizeClose() {
      if (!drawer.open || isOpening) return;
      openBtn.setAttribute("aria-expanded", "false");
      drawer.close();
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (!drawer.open) return;
        const entry = entries[entries.length - 1];
        if (!entry) return;
        if (entry.intersectionRatio >= 0.5) {
          isOpening = false;
          if (openGuardTimer !== null) {
            window.clearTimeout(openGuardTimer);
            openGuardTimer = null;
          }
          openBtn.setAttribute("aria-expanded", "true");
        } else if (entry.intersectionRatio < visibleThreshold) {
          finalizeClose();
        }
      },
      { root: drawer, threshold: [visibleThreshold, 0.5, 0.98] }
    );
    observer.observe(sheet);

    drawer.addEventListener("close", syncClosedState);

    if (!CSS.supports("animation-timeline: scroll()")) {
      scroller.addEventListener(
        "scroll",
        () => {
          const width = Math.max(sheet.offsetWidth, 1);
          const ratio = Math.max(0, Math.min(1, 1 - scroller.scrollLeft / width));
          drawer.style.setProperty("--drawer-backdrop", String(ratio));
        },
        { passive: true }
      );
    }

    openBtn.addEventListener("click", openDrawer);
    closeBtn.addEventListener("click", closeDrawer);

    drawer.addEventListener("click", (event) => {
      if (!sheet.contains(event.target)) {
        closeDrawer();
      }
    });

    drawer.addEventListener("cancel", (event) => {
      if (event.cancelable) {
        event.preventDefault();
        closeDrawer();
      }
    });

    sheet.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        if (drawer.open) {
          drawer.close();
          openBtn.setAttribute("aria-expanded", "false");
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     2. Live Status Region Helper
     ------------------------------------------------------------------------ */
  function announceStatus(message) {
    const live = document.getElementById("site-status-live");
    if (!live) return;
    live.textContent = "";
    requestAnimationFrame(() => {
      live.textContent = message;
    });
  }

  /* ------------------------------------------------------------------------
     3. Currency Switcher (USD / EUR)
     ------------------------------------------------------------------------ */
  let activeCurrency = (CFG && CFG.defaultCurrency) || "USD";
  let onCurrencyChangeHook = null;
  let selectIntakeTierHook = null;

  function applyCurrency(currency, announce) {
    if (currency !== "USD" && currency !== "EUR") return;
    activeCurrency = currency;

    document.querySelectorAll("[data-currency-btn]").forEach((btn) => {
      const isSelected = btn.getAttribute("data-currency-btn") === currency;
      btn.setAttribute("aria-pressed", isSelected ? "true" : "false");
    });

    document.querySelectorAll("[data-price-usd][data-price-eur]").forEach((el) => {
      el.textContent =
        currency === "EUR"
          ? el.getAttribute("data-price-eur")
          : el.getAttribute("data-price-usd");
    });

    document.querySelectorAll("[data-billing-usd][data-billing-eur]").forEach((el) => {
      el.textContent =
        currency === "EUR"
          ? el.getAttribute("data-billing-eur")
          : el.getAttribute("data-billing-usd");
    });

    document.querySelectorAll("[data-alt-usd][data-alt-eur]").forEach((el) => {
      el.textContent =
        currency === "EUR"
          ? el.getAttribute("data-alt-eur")
          : el.getAttribute("data-alt-usd");
    });

    const currencyRadio = document.querySelector(
      'input[name="currency"][value="' + currency + '"]'
    );
    if (currencyRadio) {
      currencyRadio.checked = true;
    }

    if (typeof onCurrencyChangeHook === "function") {
      onCurrencyChangeHook(currency);
    }

    if (announce) {
      announceStatus(
        currency === "EUR"
          ? "Prices updated to Euro (EUR)."
          : "Prices updated to US Dollar (USD)."
      );
    }
  }

  function initCurrencySwitcher() {
    const buttons = document.querySelectorAll("[data-currency-btn]");
    if (!buttons.length) return;

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const next = btn.getAttribute("data-currency-btn");
        applyCurrency(next, true);
      });
    });

    applyCurrency(activeCurrency, false);
  }

  /* ------------------------------------------------------------------------
     4. Direction D Bento Widget: Local Specialist Toggle Preview
     ------------------------------------------------------------------------ */
  function initPreviewToggles() {
    const switches = Array.from(document.querySelectorAll("[data-preview-toggle]"));
    if (!switches.length) return;
    const countEl = document.getElementById("bento-toggle-status");

    function updateCount() {
      const onCount = switches.filter(
        (sw) => sw.getAttribute("aria-checked") === "true"
      ).length;
      if (countEl) {
        countEl.textContent =
          onCount === 0
            ? "0 of 4 active · chosen on your kickoff call"
            : onCount + " of 4 previewed · configured individually with Aleksandar";
      }
    }

    switches.forEach((sw) => {
      sw.addEventListener("click", () => {
        const isChecked = sw.getAttribute("aria-checked") === "true";
        sw.setAttribute("aria-checked", isChecked ? "false" : "true");
        updateCount();
      });
    });

    updateCount();
  }

  /* ------------------------------------------------------------------------
     5. #app Showcase: Interactive 8-View Body Explorer
     ------------------------------------------------------------------------ */
  function initAppScreenSwitcher() {
    const sexButtons = Array.from(document.querySelectorAll("[data-body-sex]"));
    const sideButtons = Array.from(document.querySelectorAll("[data-body-side]"));
    const regionButtons = Array.from(document.querySelectorAll("[data-body-region]"));
    const flipButton = document.querySelector("[data-body-flip]");
    const phoneWrap = document.getElementById("app-spotlight-phone");
    const spotlightEl = document.querySelector(".app-spotlight");
    const img = document.getElementById("app-spotlight-img");
    const caption = document.getElementById("app-spotlight-caption");
    if (!sexButtons.length || !img) return;

    const views = {
      "male-upper-front": {
        src: "/assets/screens/xenomere-male-upper-front.webp",
        alt: "Xenomere app Home screen showing male upper-body front anatomy map, weekly chest set target, and Upper B workout queue",
        label: "Male · Upper Front"
      },
      "male-upper-back": {
        src: "/assets/screens/xenomere-male-upper-back.webp",
        alt: "Xenomere app Home screen showing male upper-body back anatomy map, weekly upper-back set targets, and Upper B workout queue",
        label: "Male · Upper Back"
      },
      "male-lower-front": {
        src: "/assets/screens/xenomere-male-lower-front.webp",
        alt: "Xenomere app Home screen showing male lower-body front anatomy map, weekly quads set target, and active workout queue",
        label: "Male · Lower Front"
      },
      "male-lower-back": {
        src: "/assets/screens/xenomere-male-lower-back.webp",
        alt: "Xenomere app Home screen showing male lower-body back anatomy map, posterior chain weekly set targets, and active workout queue",
        label: "Male · Lower Back"
      },
      "female-upper-front": {
        src: "/assets/screens/xenomere-female-upper-front.webp",
        alt: "Xenomere app Home screen showing female upper-body front anatomy map, weekly set reticle, and session targets",
        label: "Female · Upper Front"
      },
      "female-upper-back": {
        src: "/assets/screens/xenomere-female-upper-back.webp",
        alt: "Xenomere app Home screen showing female upper-body back anatomy map, posterior shoulder and back set reticle, and session targets",
        label: "Female · Upper Back"
      },
      "female-lower-front": {
        src: "/assets/screens/xenomere-female-lower-front.webp",
        alt: "Xenomere app Home screen showing female lower-body front anatomy map, weekly quads set reticle, and Lower A workout queue",
        label: "Female · Lower Front"
      },
      "female-lower-back": {
        src: "/assets/screens/xenomere-female-lower-back.webp",
        alt: "Xenomere app Home screen showing female lower-body back anatomy map, weekly glutes set target, and Lower A workout queue",
        label: "Female · Lower Back"
      }
    };

    const state = {
      sex: "male",
      region: "upper",
      side: "front"
    };

    let preloaded = false;
    function preloadAllViews() {
      if (preloaded) return;
      preloaded = true;
      const currentSrc = img.getAttribute("src");
      Object.keys(views).forEach((key) => {
        if (views[key].src === currentSrc) return;
        const pre = new Image();
        pre.decoding = "async";
        pre.src = views[key].src;
      });
    }

    function renderView(shouldAnnounce) {
      const key = state.sex + "-" + state.region + "-" + state.side;
      const view = views[key];
      if (!view) return;

      sexButtons.forEach((btn) => {
        btn.setAttribute(
          "aria-pressed",
          btn.getAttribute("data-body-sex") === state.sex ? "true" : "false"
        );
      });
      sideButtons.forEach((btn) => {
        btn.setAttribute(
          "aria-pressed",
          btn.getAttribute("data-body-side") === state.side ? "true" : "false"
        );
      });
      regionButtons.forEach((btn) => {
        btn.setAttribute(
          "aria-pressed",
          btn.getAttribute("data-body-region") === state.region ? "true" : "false"
        );
      });

      if (phoneWrap) {
        phoneWrap.setAttribute("data-sex", state.sex);
        phoneWrap.setAttribute("data-region", state.region);
        phoneWrap.setAttribute("data-side", state.side);
      }

      if (img.getAttribute("src") !== view.src) {
        img.src = view.src;
      }
      img.alt = view.alt;

      const captionText =
        "Interactive · " +
        view.label +
        " - tap Front/Back or Upper/Lower inside the phone";
      if (caption) caption.textContent = captionText;
      if (shouldAnnounce) {
        announceStatus("Body Explorer updated to " + view.label + ".");
      }
    }

    if (spotlightEl) {
      spotlightEl.addEventListener("pointerenter", preloadAllViews, { once: true });
      spotlightEl.addEventListener("focusin", preloadAllViews, { once: true });
      spotlightEl.addEventListener("touchstart", preloadAllViews, {
        once: true,
        passive: true
      });
    }

    sexButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextSex = btn.getAttribute("data-body-sex");
        if (nextSex !== "male" && nextSex !== "female") return;
        state.sex = nextSex;
        renderView(true);
        preloadAllViews();
      });
    });

    sideButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextSide = btn.getAttribute("data-body-side");
        if (nextSide !== "front" && nextSide !== "back") return;
        state.side = nextSide;
        renderView(true);
        preloadAllViews();
      });
    });

    regionButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextRegion = btn.getAttribute("data-body-region");
        if (nextRegion !== "upper" && nextRegion !== "lower") return;
        state.region = nextRegion;
        renderView(true);
        preloadAllViews();
      });
    });

    if (flipButton) {
      flipButton.addEventListener("click", () => {
        state.side = state.side === "front" ? "back" : "front";
        renderView(true);
        preloadAllViews();
      });
    }

    renderView(false);
  }

  /* ------------------------------------------------------------------------
     6. Pricing Tier CTA -> Pre-select Intake Tier
     ------------------------------------------------------------------------ */
  function initTierSelectLinks() {
    document.querySelectorAll("[data-select-tier]").forEach((link) => {
      link.addEventListener("click", () => {
        const tier = link.getAttribute("data-select-tier");
        if (typeof selectIntakeTierHook === "function") {
          selectIntakeTierHook(tier);
          return;
        }
        const targetRadio = document.querySelector(
          'input[name="commitment_tier"][value="' + tier + '"]'
        );
        if (targetRadio) {
          targetRadio.checked = true;
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     7. Helpers
     ------------------------------------------------------------------------ */
  function makeId(prefix) {
    const stamp = Date.now().toString(36);
    const rand = Math.random().toString(36).slice(2, 8);
    return prefix + "_" + stamp + "_" + rand;
  }

  function buildMailto(subject, body) {
    const email = (CFG && CFG.contactEmail) || "contact@xenomere.com";
    return (
      "mailto:" +
      email +
      "?subject=" +
      encodeURIComponent(subject) +
      "&body=" +
      encodeURIComponent(body)
    );
  }

  /* ------------------------------------------------------------------------
     8. Interactive 2-Minute Coaching Application (4 Steps, Local Preview Only)
     ------------------------------------------------------------------------ */
  function initIntakeGate() {
    const form = document.getElementById("intake-form");
    if (!form) return;

    const steps = Array.from(form.querySelectorAll("[data-intake-step]"));
    const progressEl = document.getElementById("intake-progress");
    const counterEl = document.getElementById("intake-step-counter");
    const errorEl = document.getElementById("intake-error");
    const errorTextEl = document.getElementById("intake-error-text");
    const backBtn = document.getElementById("intake-back");
    const nextBtn = document.getElementById("intake-next");
    const submitBtn = document.getElementById("intake-submit");
    const intakeJsFallback = document.getElementById("intake-js-fallback");
    const formWrap = document.getElementById("intake-form-wrap");
    const contactGrid = document.getElementById("intake-contact-grid");

    const panelQualified = document.getElementById("outcome-qualified");
    const panelTiming = document.getElementById("outcome-timing");

    const nameInput = document.getElementById("applicant-name");
    const emailInput = document.getElementById("applicant-email");

    let currentStep = 0;
    const totalSteps = steps.length;
    let lastQualifiedState = null;

    // Progressive enhancement: unlock intake controls only once JS binds so
    // native GET submission can never serialize answers into the page URL.
    steps.forEach((stepEl) => {
      stepEl.disabled = false;
    });
    if (nextBtn) nextBtn.disabled = false;
    if (submitBtn) submitBtn.disabled = false;
    if (intakeJsFallback) intakeJsFallback.hidden = true;

    function clearError() {
      if (errorEl) errorEl.hidden = true;
      if (errorTextEl) errorTextEl.textContent = "";
      form.querySelectorAll('[aria-invalid="true"]').forEach((el) => {
        el.removeAttribute("aria-invalid");
      });
    }

    function showError(message, focusTarget, options) {
      const shouldMoveFocus = !options || options.moveFocus !== false;
      if (errorTextEl) errorTextEl.textContent = message;
      if (errorEl) errorEl.hidden = false;
      if (focusTarget) {
        if (focusTarget.matches("input, textarea, select")) {
          focusTarget.setAttribute("aria-invalid", "true");
        }
        if (shouldMoveFocus) {
          focusTarget.focus();
        }
      }
      announceStatus("Error: " + message);
    }

    function syncContactVisibility() {
      const tierChecked = form.querySelector('input[name="commitment_tier"]:checked');
      const isNotReady = Boolean(tierChecked && tierChecked.value === "not_ready");
      const bookingLive = Boolean(CFG && CFG.booking && CFG.booking.live && CFG.booking.url);
      if (contactGrid) {
        contactGrid.hidden = isNotReady;
      }
      if (submitBtn) {
        submitBtn.textContent = isNotReady
          ? "Continue"
          : bookingLive
          ? "Continue to Booking"
          : "Continue to Next Step";
      }
    }

    function renderStep(index, shouldFocus) {
      currentStep = index;
      clearError();

      steps.forEach((stepEl, i) => {
        stepEl.hidden = i !== currentStep;
      });

      const stepNumber = currentStep + 1;
      if (progressEl) {
        progressEl.value = stepNumber;
        progressEl.max = totalSteps;
      }
      if (counterEl) {
        counterEl.textContent = "Question 0" + stepNumber + " / 0" + totalSteps;
      }

      if (backBtn) backBtn.hidden = currentStep === 0;
      if (nextBtn) nextBtn.hidden = currentStep === totalSteps - 1;
      if (submitBtn) submitBtn.hidden = currentStep !== totalSteps - 1;
      syncContactVisibility();

      if (shouldFocus) {
        const legend = steps[currentStep].querySelector(".intake-legend");
        if (legend) legend.focus();
      }
    }

    function isStepValidSilent(index) {
      const stepEl = steps[index];
      if (!stepEl) return false;
      const stepType = stepEl.getAttribute("data-step-type");

      if (stepType === "radio") {
        const name = stepEl.getAttribute("data-field-name");
        return Boolean(stepEl.querySelector('input[name="' + name + '"]:checked'));
      }

      if (stepType === "checkbox") {
        const name = stepEl.getAttribute("data-field-name");
        const checked = Array.from(
          stepEl.querySelectorAll('input[name="' + name + '"]:checked')
        );
        if (!checked.length) return false;
        const hasNone = checked.some((el) => el.value === "clean_core_only");
        if (hasNone && checked.length > 1) return false;
        return true;
      }

      if (stepType === "final") {
        const tierChecked = stepEl.querySelector(
          'input[name="commitment_tier"]:checked'
        );
        if (!tierChecked) return false;
        if (tierChecked.value === "not_ready") return true;
        if (
          tierChecked.value !== "GUIDED" &&
          tierChecked.value !== "PRIVATE" &&
          tierChecked.value !== "UNDECIDED"
        ) {
          return false;
        }
        if (nameInput && !nameInput.value.trim()) return false;
        if (emailInput) {
          const val = emailInput.value.trim();
          if (!val || !emailInput.checkValidity()) return false;
        }
        return true;
      }

      return true;
    }

    function validateStep(index) {
      const stepEl = steps[index];
      const stepType = stepEl.getAttribute("data-step-type");

      if (stepType === "radio") {
        const name = stepEl.getAttribute("data-field-name");
        const checked = stepEl.querySelector('input[name="' + name + '"]:checked');
        if (!checked) {
          const first = stepEl.querySelector('input[name="' + name + '"]');
          showError("Select one option to continue.", first);
          return false;
        }
        return true;
      }

      if (stepType === "checkbox") {
        const name = stepEl.getAttribute("data-field-name");
        const checked = Array.from(
          stepEl.querySelectorAll('input[name="' + name + '"]:checked')
        );
        if (!checked.length) {
          const first = stepEl.querySelector('input[name="' + name + '"]');
          showError("Select at least one option to continue.", first);
          return false;
        }
        const noneBox = checked.find((el) => el.value === "clean_core_only");
        if (noneBox && checked.length > 1) {
          showError(
            "Choose either “None of these” or specific friction points, not both.",
            noneBox
          );
          return false;
        }
        return true;
      }

      if (stepType === "final") {
        const tierChecked = stepEl.querySelector(
          'input[name="commitment_tier"]:checked'
        );
        if (!tierChecked) {
          const first = stepEl.querySelector('input[name="commitment_tier"]');
          showError("Select one option to continue.", first);
          return false;
        }

        if (tierChecked.value === "not_ready") {
          return true;
        }

        if (
          tierChecked.value !== "GUIDED" &&
          tierChecked.value !== "PRIVATE" &&
          tierChecked.value !== "UNDECIDED"
        ) {
          const first = stepEl.querySelector('input[name="commitment_tier"]');
          showError("Select one option to continue.", first);
          return false;
        }

        if (nameInput && !nameInput.value.trim()) {
          showError("Enter your full name.", nameInput);
          return false;
        }

        if (emailInput) {
          const val = emailInput.value.trim();
          if (!val || !emailInput.checkValidity()) {
            showError("Enter a valid email address.", emailInput);
            return false;
          }
        }
        return true;
      }

      return true;
    }

    function hideAllOutcomes() {
      if (panelQualified) panelQualified.hidden = true;
      if (panelTiming) panelTiming.hidden = true;
    }

    function showTimingScreen() {
      lastQualifiedState = null;
      formWrap.hidden = true;
      hideAllOutcomes();
      if (!panelTiming) return;

      const titleEl = document.getElementById("timing-title");
      const copyEl = document.getElementById("timing-copy");
      const mailtoEl = document.getElementById("timing-contact-link");

      if (titleEl && copyEl) {
        titleEl.textContent = "No rush. Start when you have a clear 3-month runway.";
        copyEl.textContent =
          "Steady body recomposition, trigger pattern tracking, and progressive lifting work best with at least 3 months of consistent execution. Browse the FAQ or email us anytime to check back in later.";
      }

      if (mailtoEl) {
        mailtoEl.href = buildMailto(
          "Xenomere Coaching - Check back later",
          "Hi Aleksandar,\n\nI am not ready for a 3-month block today, but I would like to check back in when my schedule opens up.\n"
        );
      }

      panelTiming.hidden = false;
      const heading = panelTiming.querySelector("h3");
      if (heading) heading.focus();
      announceStatus("Plan summary complete. See timing note and next options.");
    }

    // Browser-local preview only - NEVER transmitted off-device
    function deriveLocalPreviewModules(localFrictions) {
      if (
        localFrictions.includes("clean_core_only") &&
        localFrictions.length === 1
      ) {
        return ["Core Training & Nutrition (no optional modules)"];
      }
      const modules = [];
      if (localFrictions.includes("bloating_triggers")) {
        modules.push("Symptoms & 1h Post-Meal Triggers");
      }
      if (localFrictions.includes("cycle_shifts")) {
        modules.push("Cycle Awareness");
      }
      if (localFrictions.includes("joint_limits")) {
        modules.push("Joint-Friendly Swaps + Optional Comfort Notes");
      }
      if (!modules.length) {
        modules.push("Core Training & Nutrition (no optional modules)");
      }
      return modules;
    }

    function labelForGoal(val) {
      const map = {
        plateau_fat_loss: "Fat loss (steady deficit or breaking a stall)",
        strength_muscle: "Build muscle & strength",
        body_recomposition: "Body recomposition",
        strength_consistency: "Consistent, joint-friendly strength"
      };
      return map[val] || "";
    }

    function labelForHistory(val) {
      const map = {
        consistent: "Consistent lifter (1+ years)",
        returning: "Returning after time off",
        beginner: "New to structured lifting"
      };
      return map[val] || "";
    }

    function showQualified(payload, localPreviewModules, options) {
      const opts = options || {};
      const shouldFocus = opts.focus !== false;
      const shouldAnnounce = opts.announce !== false;
      const shouldFireWebhook = opts.fireWebhook !== false;

      formWrap.hidden = true;
      hideAllOutcomes();
      if (!panelQualified) return;

      const intakeWebhookLive = Boolean(
        CFG && CFG.intakeWebhook && CFG.intakeWebhook.live && CFG.intakeWebhook.url
      );
      const webhookStatus =
        opts.webhookStatus ||
        (shouldFireWebhook && intakeWebhookLive ? "pending" : "local");

      lastQualifiedState = {
        payload: Object.assign({}, payload),
        localPreviewModules: localPreviewModules.slice(),
        webhookStatus
      };

      const isUndecided = payload.selectedTier === "UNDECIDED";
      const tierKey =
        payload.selectedTier === "PRIVATE"
          ? "PRIVATE"
          : payload.selectedTier === "GUIDED"
          ? "GUIDED"
          : null;
      const currency = payload.currency === "EUR" ? "EUR" : "USD";
      const tierCfg =
        tierKey && CFG && CFG.tiers && CFG.tiers[tierKey]
          ? CFG.tiers[tierKey]
          : null;
      const priceCfg =
        tierCfg && tierCfg.prices && tierCfg.prices[currency]
          ? tierCfg.prices[currency]
          : null;
      const bookingLive = Boolean(
        CFG && CFG.booking && CFG.booking.live && CFG.booking.url
      );
      const hasPriceCfg = Boolean(priceCfg);
      const checkoutLive = Boolean(
        !isUndecided && hasPriceCfg && priceCfg.checkoutLive && priceCfg.checkoutUrl
      );

      const bannerTextEl = document.getElementById("outcome-qualified-banner-text");
      const titleEl = document.getElementById("outcome-qualified-title");
      const copyEl = document.getElementById("outcome-qualified-copy");
      const sumTier = document.getElementById("sum-tier");
      const sumPrice = document.getElementById("sum-price");
      const sumModules = document.getElementById("sum-modules");
      const sumRef = document.getElementById("sum-ref");
      const checkoutNote = document.getElementById("outcome-checkout-note");
      const previewNotice = document.getElementById("checkout-preview-notice");

      if (bannerTextEl) {
        bannerTextEl.textContent =
          webhookStatus === "confirmed"
            ? "Details Received · Ready for Next Step"
            : "Your summary is ready";
      }
      if (titleEl) {
        titleEl.textContent = isUndecided
          ? "Request a 15-minute fit call."
          : webhookStatus === "confirmed"
          ? "We would like to speak with you, or start right away."
          : "Two ways to start.";
      }

      if (copyEl) {
        const localNote =
          webhookStatus === "confirmed"
            ? " - your contact details have been submitted for scheduling"
            : webhookStatus === "pending"
            ? " - confirming delivery now, or send the pre-filled email below"
            : webhookStatus === "unconfirmed"
            ? " - automatic delivery could not be confirmed; send the pre-filled email below"
            : " - your details stay local until you send the email";
        if (isUndecided) {
          copyEl.textContent = bookingLive
            ? "Book a short 15-minute call directly with Aleksandar to walk through your training week, pick Guided vs. Private, and decide which optional modules belong on your Home screen. Ready to enroll directly? Click Edit answers and choose Guided or Private."
            : "Request a short 15-minute fit call with Aleksandar by email to pick Guided vs. Private and decide which optional modules belong on your Home screen" +
              localNote +
              ". Ready to enroll directly? Click Edit answers and choose Guided or Private.";
        } else if (checkoutLive) {
          copyEl.textContent = bookingLive
            ? "Book a short 15-minute call directly with Aleksandar to walk through your training week, confirm your setup, and decide which optional modules belong on your Home screen. Already spoke with Aleksandar? Go straight to EU Stripe checkout below."
            : "Request a short 15-minute fit call with Aleksandar by email (he replies within 1 business day with call slots" +
              localNote +
              "), or go straight to EU Stripe checkout below.";
        } else {
          copyEl.textContent = bookingLive
            ? "Book a short 15-minute call directly with Aleksandar to walk through your training week and confirm your setup, or request your EU Stripe checkout link by email below."
            : "Request a short 15-minute fit call or your EU Stripe checkout link with Aleksandar by email (he replies within 1 business day" +
              localNote +
              ").";
        }
      }

      if (previewNotice) {
        if (!bookingLive) {
          previewNotice.textContent =
            webhookStatus === "confirmed"
              ? "Email fit-call scheduling: Clicking “Request 15-Minute Fit Call via Email” opens a pre-filled email to contact@xenomere.com. Aleksandar replies within 1 business day."
              : webhookStatus === "pending"
              ? "Email fit-call scheduling: Confirming automatic scheduling handoff - you can also click “Request 15-Minute Fit Call via Email” to open a pre-filled email to contact@xenomere.com."
              : webhookStatus === "unconfirmed"
              ? "Email fit-call scheduling: Automatic scheduling handoff could not be confirmed. Click “Request 15-Minute Fit Call via Email” and press Send to reach contact@xenomere.com."
              : "Email fit-call scheduling: Clicking “Request 15-Minute Fit Call via Email” opens a pre-filled email to contact@xenomere.com - Xenomere receives your inquiry only once you send it. Aleksandar replies within 1 business day.";
          previewNotice.hidden = false;
        } else if (!isUndecided && !checkoutLive) {
          previewNotice.textContent =
            "Direct onboarding with Aleksandar: Clicking the checkout button opens a pre-filled request straight to contact@xenomere.com. Aleksandar replies within 1 business day with your EU Stripe checkout link.";
          previewNotice.hidden = false;
        } else {
          previewNotice.hidden = true;
        }
      }

      if (checkoutNote) {
        checkoutNote.hidden = !checkoutLive;
      }

      const fallbackTierName =
        tierKey === "PRIVATE"
          ? "Private"
          : tierKey === "GUIDED"
          ? "Guided"
          : "";
      const tierName = tierCfg ? tierCfg.name : fallbackTierName;

      if (sumTier) {
        sumTier.textContent = isUndecided
          ? "Decide on fit call (Guided or Private)"
          : tierName
          ? tierName + " Coaching"
          : "";
      }
      if (sumPrice) {
        if (isUndecided) {
          const guidedPrice =
            CFG &&
            CFG.tiers &&
            CFG.tiers.GUIDED &&
            CFG.tiers.GUIDED.prices &&
            CFG.tiers.GUIDED.prices[currency];
          const privatePrice =
            CFG &&
            CFG.tiers &&
            CFG.tiers.PRIVATE &&
            CFG.tiers.PRIVATE.prices &&
            CFG.tiers.PRIVATE.prices[currency];
          sumPrice.textContent =
            guidedPrice && privatePrice
              ? "Guided (" +
                guidedPrice.formatted +
                "/mo · " +
                guidedPrice.totalCommitmentLabel +
                " 3-month minimum) or Private (" +
                privatePrice.formatted +
                "/mo · " +
                privatePrice.totalCommitmentLabel +
                " 3-month minimum) · Final price, no hidden fees"
              : "Confirmed on fit call (3-month minimum · Final price, no hidden fees)";
        } else {
          sumPrice.textContent = hasPriceCfg
            ? priceCfg.billingLabel
            : "Confirmed by email before checkout (3-month minimum · Final price, no hidden fees)";
        }
      }
      if (sumModules) {
        sumModules.textContent = localPreviewModules.join(" · ");
      }
      if (sumRef) {
        sumRef.textContent = payload.intakeSubmissionId;
      }

      const bookBtn = document.getElementById("qualified-book-btn");
      const checkoutBtn = document.getElementById("qualified-checkout-btn");

      const summaryLines = [
        "Hi Aleksandar,",
        "",
        "I completed the 4-question plan match and would like to schedule a 15-minute fit call.",
        "",
        "Reference ID: " + payload.intakeSubmissionId,
        "Name: " + payload.name,
        "Email: " + payload.email,
        "Preferred Tier: " + payload.selectedTier + " (" + currency + ")"
      ];
      if (payload.goalLabel) {
        summaryLines.push("Primary Goal: " + payload.goalLabel);
      }
      if (payload.historyLabel) {
        summaryLines.push("Training Background: " + payload.historyLabel);
      }
      const summaryBody = summaryLines.join("\n");

      if (bookBtn) {
        if (bookingLive) {
          const url = new URL(CFG.booking.url);
          url.searchParams.set("name", payload.name);
          url.searchParams.set("email", payload.email);
          url.searchParams.set("ref", payload.intakeSubmissionId);
          bookBtn.href = url.toString();
          bookBtn.target = "_blank";
          bookBtn.rel = "noopener noreferrer";
          bookBtn.textContent = "Book 15-Minute Fit Call";
        } else {
          const subjectTierLabel = isUndecided ? "Undecided" : tierKey;
          bookBtn.href = buildMailto(
            "15-Min Fit Call Request - " + payload.name + " (" + subjectTierLabel + ")",
            summaryBody
          );
          bookBtn.removeAttribute("target");
          bookBtn.removeAttribute("rel");
          bookBtn.textContent = "Request 15-Minute Fit Call via Email";
        }
      }

      if (checkoutBtn) {
        if (isUndecided) {
          checkoutBtn.hidden = true;
          checkoutBtn.href = "#intake";
          checkoutBtn.removeAttribute("target");
          checkoutBtn.removeAttribute("rel");
          checkoutBtn.removeAttribute("aria-describedby");
        } else {
          checkoutBtn.hidden = false;
          const priceLabel = hasPriceCfg ? priceCfg.billingLabel : "";
          const formattedPrice =
            hasPriceCfg && priceCfg.formatted ? priceCfg.formatted : "";

          if (checkoutLive) {
            const stripeUrl = new URL(priceCfg.checkoutUrl);
            stripeUrl.searchParams.set(
              "client_reference_id",
              payload.intakeSubmissionId
            );
            checkoutBtn.href = stripeUrl.toString();
            checkoutBtn.target = "_blank";
            checkoutBtn.rel = "noopener noreferrer";
            checkoutBtn.setAttribute("aria-describedby", "outcome-checkout-note");
            checkoutBtn.textContent =
              "Continue to Checkout - " +
              tierName +
              (formattedPrice ? " (" + formattedPrice + "/mo)" : "");
          } else {
            const tierDetail = priceLabel
              ? tierName + " (" + priceLabel + ")"
              : tierName + " (" + currency + ")";
            checkoutBtn.href = buildMailto(
              "Direct Enrollment Request: " + tierDetail,
              "Hi Xenomere team,\n\nI completed the coaching application (Ref: " +
                payload.intakeSubmissionId +
                ") and am ready for the EU Stripe checkout link for " +
                tierDetail +
                ".\n\nName: " +
                payload.name +
                "\nEmail: " +
                payload.email +
                "\n"
            );
            checkoutBtn.removeAttribute("target");
            checkoutBtn.removeAttribute("rel");
            checkoutBtn.removeAttribute("aria-describedby");
            checkoutBtn.textContent =
              "Request Checkout Link - " +
              tierName +
              (formattedPrice ? " (" + formattedPrice + "/mo)" : "");
          }
        }
      }

      // Optional non-blocking intake webhook POST (strictly Art. 6(1)(b) fields only).
      // Only confirm delivery after an acknowledged JSON { ok: true } response,
      // re-rendering from live lastQualifiedState so currency switches stay accurate.
      if (shouldFireWebhook && intakeWebhookLive) {
        const expectedSubmissionId = payload.intakeSubmissionId;
        const applyWebhookStatus = (nextStatus) => {
          if (
            panelQualified &&
            !panelQualified.hidden &&
            lastQualifiedState &&
            lastQualifiedState.payload &&
            lastQualifiedState.payload.intakeSubmissionId === expectedSubmissionId
          ) {
            showQualified(
              lastQualifiedState.payload,
              lastQualifiedState.localPreviewModules,
              {
                focus: false,
                announce: false,
                fireWebhook: false,
                webhookStatus: nextStatus
              }
            );
          }
        };

        fetch(CFG.intakeWebhook.url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        })
          .then(async (res) => {
            if (!res || !res.ok) return false;
            const ct =
              res.headers && typeof res.headers.get === "function"
                ? (res.headers.get("content-type") || "").toLowerCase()
                : "";
            if (ct && !ct.includes("application/json")) return false;
            const data = await res.json().catch(() => null);
            if (!data || data.ok !== true) return false;
            if (
              typeof data.intakeSubmissionId === "string" &&
              data.intakeSubmissionId !== expectedSubmissionId
            ) {
              return false;
            }
            return true;
          })
          .then((confirmed) => {
            applyWebhookStatus(confirmed ? "confirmed" : "unconfirmed");
          })
          .catch(() => {
            applyWebhookStatus("unconfirmed");
          });
      }

      panelQualified.hidden = false;
      if (shouldFocus) {
        const heading = panelQualified.querySelector("h3");
        if (heading) heading.focus();
      }
      if (shouldAnnounce) {
        announceStatus(
          isUndecided
            ? bookingLive
              ? "Application complete. You can now book a 15-minute fit call to pick your tier."
              : "Application complete. You can now request a 15-minute fit call by email to pick your tier."
            : checkoutLive
            ? bookingLive
              ? "Application complete. You can now book a 15-minute fit call or continue to checkout."
              : "Application complete. You can now request a 15-minute fit call by email or continue to checkout."
            : bookingLive
            ? "Application complete. You can now book a 15-minute fit call or request your checkout link by email."
            : "Application complete. You can now request a 15-minute fit call or checkout link by email."
        );
      }
    }

    onCurrencyChangeHook = (nextCurrency) => {
      if (panelQualified && !panelQualified.hidden && lastQualifiedState) {
        lastQualifiedState.payload = Object.assign(
          {},
          lastQualifiedState.payload,
          { currency: nextCurrency }
        );
        showQualified(
          lastQualifiedState.payload,
          lastQualifiedState.localPreviewModules,
          {
            focus: false,
            announce: false,
            fireWebhook: false,
            webhookStatus: lastQualifiedState.webhookStatus || "local"
          }
        );
      }
    };

    selectIntakeTierHook = (tier) => {
      const targetRadio = form.querySelector(
        'input[name="commitment_tier"][value="' + tier + '"]'
      );
      if (!targetRadio) return;
      targetRadio.checked = true;
      clearError();

      const outcomeVisible = Boolean(
        (panelQualified && !panelQualified.hidden) ||
          (panelTiming && !panelTiming.hidden)
      );
      if (outcomeVisible) {
        lastQualifiedState = null;
        hideAllOutcomes();
        formWrap.hidden = false;
        let targetStep = totalSteps - 1;
        for (let i = 0; i < totalSteps - 1; i += 1) {
          if (!isStepValidSilent(i)) {
            targetStep = i;
            break;
          }
        }
        renderStep(targetStep, false);
      } else {
        syncContactVisibility();
      }
    };

    [nameInput, emailInput].forEach((input) => {
      if (!input) return;
      input.addEventListener("input", () => {
        if (input.getAttribute("aria-invalid") === "true") {
          input.removeAttribute("aria-invalid");
          clearError();
        }
      });
      input.addEventListener("blur", () => {
        if (
          input === emailInput &&
          emailInput.value.trim() &&
          !emailInput.checkValidity()
        ) {
          showError("Enter a valid email address.", emailInput, {
            moveFocus: false
          });
        }
      });
    });

    form.addEventListener("change", (event) => {
      clearError();
      if (event.target && event.target.name === "frictions") {
        const boxes = Array.from(form.querySelectorAll('input[name="frictions"]'));
        if (event.target.value === "clean_core_only" && event.target.checked) {
          boxes.forEach((box) => {
            if (box !== event.target) box.checked = false;
          });
        } else if (
          event.target.value !== "clean_core_only" &&
          event.target.checked
        ) {
          boxes.forEach((box) => {
            if (box.value === "clean_core_only") box.checked = false;
          });
        }
      }
      if (event.target && event.target.name === "currency") {
        applyCurrency(event.target.value, false);
      }
      if (event.target && event.target.name === "commitment_tier") {
        syncContactVisibility();
      }
    });

    if (backBtn) {
      backBtn.addEventListener("click", () => {
        if (currentStep > 0) renderStep(currentStep - 1, true);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        if (!validateStep(currentStep)) return;
        if (currentStep < totalSteps - 1) {
          renderStep(currentStep + 1, true);
        }
      });
    }

    form.addEventListener("submit", (event) => {
      event.preventDefault();

      if (currentStep < totalSteps - 1) {
        if (!validateStep(currentStep)) return;
        renderStep(currentStep + 1, true);
        return;
      }

      for (let i = 0; i < totalSteps; i += 1) {
        if (!isStepValidSilent(i)) {
          if (i !== currentStep) renderStep(i, false);
          validateStep(i);
          return;
        }
      }

      const tierChecked = form.querySelector(
        'input[name="commitment_tier"]:checked'
      );
      const commitVal = tierChecked ? tierChecked.value : "";

      if (commitVal === "not_ready") {
        showTimingScreen();
        return;
      }

      if (
        commitVal !== "GUIDED" &&
        commitVal !== "PRIVATE" &&
        commitVal !== "UNDECIDED"
      ) {
        showError(
          "Select one option to continue.",
          form.querySelector('input[name="commitment_tier"]')
        );
        return;
      }

      const goalChecked = form.querySelector('input[name="goal"]:checked');
      const histChecked = form.querySelector('input[name="training_history"]:checked');
      const localFrictions = Array.from(
        form.querySelectorAll('input[name="frictions"]:checked')
      ).map((el) => el.value);
      const currencyVal =
        (form.querySelector('input[name="currency"]:checked') || {}).value ||
        activeCurrency;

      // Strictly non-Art. 9 fields; Q3 health friction answers stay exclusively inside this browser tab.
      const sanitizedPayload = {
        intakeSubmissionId: makeId("xno"),
        submittedAt: new Date().toISOString(),
        status: "READY",
        name: nameInput ? nameInput.value.trim() : "",
        email: emailInput ? emailInput.value.trim().toLowerCase() : "",
        currency: currencyVal,
        selectedTier: commitVal,
        commitmentWeeks: 12,
        goalLabel: labelForGoal(goalChecked ? goalChecked.value : ""),
        historyLabel: labelForHistory(histChecked ? histChecked.value : "")
      };

      const localPreviewModules = deriveLocalPreviewModules(localFrictions);
      showQualified(sanitizedPayload, localPreviewModules);
    });

    document.querySelectorAll("[data-intake-restart]").forEach((btn) => {
      btn.addEventListener("click", () => {
        lastQualifiedState = null;
        hideAllOutcomes();
        formWrap.hidden = false;
        renderStep(0, true);
      });
    });

    renderStep(0, false);
  }

  /* ------------------------------------------------------------------------
     9. Statutory EU Withdrawal Function (/withdraw/ - Directive 2023/2673 Art. 11a)
     ------------------------------------------------------------------------ */
  function initWithdrawalForm() {
    const form = document.getElementById("withdrawal-form");
    if (!form) return;

    const fieldset = document.getElementById("wd-fieldset");
    const jsFallback = document.getElementById("wd-js-fallback");
    const nameInput = document.getElementById("wd-name");
    const tierInput = document.getElementById("wd-tier");
    const refInput = document.getElementById("wd-ref");
    const emailInput = document.getElementById("wd-email");
    const errorEl = document.getElementById("wd-error");
    const errorTextEl = document.getElementById("wd-error-text");
    const fallbackWrap = document.getElementById("wd-fallback-wrap");
    const rMailto = document.getElementById("wd-receipt-mailto");
    const submitBtn = document.getElementById("wd-submit");
    const receiptWrap = document.getElementById("wd-receipt");
    const resetBtn = document.getElementById("wd-reset");

    const TIER_LABELS = {
      guided: "Guided Coaching ($199 / €189 mo)",
      private: "Private Coaching ($399 / €379 mo)",
      other: "Other / Unsure"
    };

    const REQUEST_TIMEOUT_MS = 15000;
    let isSubmitting = false;
    let confirmedWithdrawal = false;
    let activeIdempotencyFingerprint = null;
    let activeIdempotencyKey = null;

    // Progressive enhancement: unlock controls only once JS handler binds so
    // native GET submission can never leak PII into the URL or drop a notice.
    if (fieldset) fieldset.disabled = false;
    if (submitBtn) submitBtn.disabled = false;
    if (jsFallback) jsFallback.hidden = true;

    function clearWdError() {
      if (errorEl) errorEl.hidden = true;
      if (errorTextEl) errorTextEl.textContent = "";
      if (fallbackWrap) fallbackWrap.hidden = true;
      if (rMailto) rMailto.hidden = true;
      form.querySelectorAll('[aria-invalid="true"]').forEach((el) => {
        el.removeAttribute("aria-invalid");
      });
    }

    function showWdError(msg, target) {
      if (errorTextEl) errorTextEl.textContent = msg;
      if (errorEl) errorEl.hidden = false;
      if (target) {
        target.setAttribute("aria-invalid", "true");
        target.focus();
      }
      announceStatus("Error: " + msg);
    }

    function formatTallinnTimestamp(isoString) {
      return new Date(isoString).toLocaleString("en-GB", {
        timeZone: "Europe/Tallinn",
        year: "numeric",
        month: "short",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false
      });
    }

    function readWithdrawalFields() {
      return {
        fullName: nameInput ? nameInput.value.trim() : "",
        tier: tierInput ? tierInput.value.trim().toLowerCase() : "",
        contractReference: refInput ? refInput.value.trim() : "",
        confirmationEmail: emailInput
          ? emailInput.value.trim().toLowerCase()
          : ""
      };
    }

    function validateWithdrawalFields() {
      const fields = readWithdrawalFields();
      if (fields.fullName.length < 2 || fields.fullName.length > 120) {
        showWdError(
          "Enter your full name (2 to 120 characters).",
          nameInput
        );
        return null;
      }
      if (
        !fields.tier ||
        (fields.tier !== "guided" &&
          fields.tier !== "private" &&
          fields.tier !== "other")
      ) {
        showWdError("Select the coaching tier you ordered.", tierInput);
        return null;
      }
      if (
        fields.contractReference.length < 2 ||
        fields.contractReference.length > 200
      ) {
        showWdError(
          "Enter your order date or Stripe receipt/reference (2 to 200 characters) so we can locate your contract.",
          refInput
        );
        return null;
      }
      if (
        !fields.confirmationEmail ||
        fields.confirmationEmail.length > 160 ||
        (emailInput && !emailInput.checkValidity())
      ) {
        showWdError(
          "Enter a valid email address (160 characters or fewer) to receive durable-medium confirmation.",
          emailInput
        );
        return null;
      }
      return fields;
    }

    function getIdempotencyKeyForPayload(fields) {
      const fp = JSON.stringify([
        fields.fullName,
        fields.tier,
        fields.contractReference,
        fields.confirmationEmail
      ]);
      if (fp !== activeIdempotencyFingerprint || !activeIdempotencyKey) {
        activeIdempotencyFingerprint = fp;
        activeIdempotencyKey = makeId("wdreq");
      }
      return activeIdempotencyKey;
    }

    function updateFallbackMailtoFromFields() {
      if (!rMailto) return;
      const fields = readWithdrawalFields();
      const tierDisplay =
        TIER_LABELS[fields.tier] || (fields.tier || "(not selected)");
      const nowIso = new Date().toISOString();
      const nowTallinn = formatTallinnTimestamp(nowIso);

      const fallbackMailBody = [
        "Statutory 14-Day EU/EEA Contract Withdrawal Notice (Directive (EU) 2023/2673 Art. 11a / Estonian VÕS § 56)",
        "",
        "To: Xenomere OÜ, Narva mnt 5, 10117 Tallinn, Estonia",
        "Date Prepared: " + nowIso + " (" + nowTallinn + " Europe/Tallinn)",
        "Consumer Name: " + (fields.fullName || "(not entered)"),
        "Service Tier: " +
          tierDisplay +
          (fields.tier ? " (" + fields.tier + ")" : ""),
        "Order Date / Stripe Reference: " +
          (fields.contractReference || "(not entered)"),
        "Email for Durable-Medium Confirmation: " +
          (fields.confirmationEmail || "(not entered)"),
        "",
        "I hereby confirm that I withdraw from my Xenomere Coaching distance contract."
      ].join("\n");

      rMailto.href = buildMailto(
        "Contract Withdrawal Notice - " +
          (fields.fullName || "Xenomere Coaching"),
        fallbackMailBody
      );
    }

    function handleFieldEdit(el) {
      if (el.getAttribute("aria-invalid") === "true") {
        el.removeAttribute("aria-invalid");
        if (fallbackWrap && fallbackWrap.hidden) {
          clearWdError();
        }
      }
      if (fallbackWrap && !fallbackWrap.hidden) {
        updateFallbackMailtoFromFields();
      }
    }

    [nameInput, tierInput, refInput, emailInput].forEach((el) => {
      if (!el) return;
      el.addEventListener("input", () => handleFieldEdit(el));
      el.addEventListener("change", () => handleFieldEdit(el));
    });

    if (rMailto) {
      rMailto.addEventListener("click", (event) => {
        form.querySelectorAll('[aria-invalid="true"]').forEach((el) => {
          el.removeAttribute("aria-invalid");
        });
        const fields = validateWithdrawalFields();
        if (!fields) {
          event.preventDefault();
          return;
        }
        updateFallbackMailtoFromFields();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        confirmedWithdrawal = false;
        isSubmitting = false;
        activeIdempotencyFingerprint = null;
        activeIdempotencyKey = null;
        form.reset();
        clearWdError();
        if (receiptWrap) receiptWrap.hidden = true;
        if (fieldset) fieldset.disabled = false;
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = "Confirm withdrawal";
        }
        if (nameInput) nameInput.focus();
      });
    }

    function extractWithdrawalError(data) {
      if (!data || typeof data !== "object") {
        return { message: "", field: null };
      }
      let baseMsg = "";
      if (typeof data.error === "string" && data.error.trim()) {
        baseMsg = data.error.trim();
      } else if (
        data.error &&
        typeof data.error.message === "string" &&
        data.error.message.trim()
      ) {
        baseMsg = data.error.message.trim();
      } else if (typeof data.message === "string" && data.message.trim()) {
        baseMsg = data.message.trim();
      }

      const firstIssue =
        Array.isArray(data.issues) && data.issues[0] ? data.issues[0] : null;
      const firstIssueMsg =
        firstIssue &&
        typeof firstIssue.message === "string" &&
        firstIssue.message.trim()
          ? firstIssue.message.trim()
          : "";
      const firstIssuePath =
        firstIssue &&
        Array.isArray(firstIssue.path) &&
        typeof firstIssue.path[0] === "string"
          ? firstIssue.path[0]
          : "";
      const fieldMap = {
        fullName: nameInput,
        tier: tierInput,
        contractReference: refInput,
        confirmationEmail: emailInput
      };
      const targetField = fieldMap[firstIssuePath] || null;

      let msg = baseMsg;
      if (firstIssueMsg) {
        if (!msg || msg.toLowerCase() === "invalid input") {
          msg = firstIssueMsg;
        } else if (!msg.includes(firstIssueMsg)) {
          msg = msg + " (" + firstIssueMsg + ")";
        }
      }

      const retrySecs =
        typeof data.retryAfterSeconds === "number" &&
        Number.isFinite(data.retryAfterSeconds) &&
        data.retryAfterSeconds > 0
          ? Math.ceil(data.retryAfterSeconds)
          : 0;
      if (retrySecs > 0) {
        const waitLabel =
          retrySecs >= 120
            ? "about " + Math.ceil(retrySecs / 60) + " minutes"
            : retrySecs === 1
            ? "1 second"
            : retrySecs + " seconds";
        const waitNote = "Retry available in " + waitLabel + ".";
        msg = msg ? msg + " " + waitNote : waitNote;
      }

      return { message: msg, field: targetField };
    }

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (isSubmitting || confirmedWithdrawal) return;
      clearWdError();

      const fields = validateWithdrawalFields();
      if (!fields) return;

      const { fullName, tier, contractReference, confirmationEmail } = fields;
      const tierDisplay = TIER_LABELS[tier] || tier;
      const attemptIso = new Date().toISOString();
      const idempotencyKey = getIdempotencyKeyForPayload(fields);
      updateFallbackMailtoFromFields();

      let serverWithdrawal = null;
      let serverErrorMessage = "";
      let serverErrorField = null;
      let sentViaApi = false;
      let timedOut = false;

      isSubmitting = true;
      if (fieldset) fieldset.disabled = true;
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Submitting withdrawal…";
      }

      if (CFG && CFG.withdrawal && CFG.withdrawal.live && CFG.withdrawal.url) {
        const controller =
          typeof AbortController === "function" ? new AbortController() : null;
        let timeoutId = null;

        try {
          const fetchPromise = fetch(CFG.withdrawal.url, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Idempotency-Key": idempotencyKey
            },
            signal: controller ? controller.signal : undefined,
            body: JSON.stringify({
              fullName,
              tier,
              contractReference,
              confirmationEmail
            })
          });
          fetchPromise.catch(() => {});

          const timeoutPromise = new Promise((_, reject) => {
            timeoutId = window.setTimeout(() => {
              timedOut = true;
              if (controller) controller.abort();
              reject(new Error("WITHDRAWAL_TIMEOUT"));
            }, REQUEST_TIMEOUT_MS);
          });

          const res = await Promise.race([fetchPromise, timeoutPromise]);
          const data = await res.json().catch(() => null);
          if (res.ok) {
            const wd = data && data.withdrawal ? data.withdrawal : data;
            if (wd && wd.withdrawalId) {
              serverWithdrawal = wd;
              sentViaApi = true;
            }
          } else {
            if (
              res.status === 409 ||
              (data && data.code === "IDEMPOTENCY_CONFLICT")
            ) {
              activeIdempotencyKey = null;
              activeIdempotencyFingerprint = null;
            }
            if (data) {
              const parsedErr = extractWithdrawalError(data);
              if (parsedErr.message) serverErrorMessage = parsedErr.message;
              if (parsedErr.field) serverErrorField = parsedErr.field;
            }
          }
        } catch (_) {
          sentViaApi = false;
        } finally {
          if (timeoutId !== null) window.clearTimeout(timeoutId);
        }
      }

      isSubmitting = false;

      // BLOCKER-01: NEVER display the green confirmation card if the live API failed or returned !res.ok.
      if (!sentViaApi || !serverWithdrawal) {
        if (fieldset) fieldset.disabled = false;
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = "Confirm withdrawal";
        }
        if (receiptWrap) receiptWrap.hidden = true;
        updateFallbackMailtoFromFields();
        if (fallbackWrap) fallbackWrap.hidden = false;
        if (rMailto) {
          rMailto.hidden = false;
          rMailto.textContent = "Open pre-filled withdrawal email draft";
        }
        showWdError(
          timedOut
            ? "The withdrawal server took too long to respond - your notice may still have been recorded. You can retry submitting this unchanged form in the same tab to retrieve the original receipt, or click below to open a pre-filled email draft to contact@xenomere.com and press Send (or write to Xenomere OÜ, Narva mnt 5, 10117 Tallinn, Estonia) so your 14-day statutory deadline is preserved."
            : serverErrorMessage
            ? serverErrorMessage +
              (serverErrorMessage.toLowerCase().includes("contact@xenomere.com")
                ? " Click below to open a pre-filled email draft and press Send right now."
                : " You can also click below to open a pre-filled email draft to contact@xenomere.com and press Send.")
            : "Automatic submission could not be completed right now. You can retry submitting this unchanged form in the same tab, or click below to open a pre-filled email draft to contact@xenomere.com and press Send (or write to Xenomere OÜ, Narva mnt 5, 10117 Tallinn, Estonia) so your 14-day statutory deadline is preserved.",
          serverErrorField
        );
        return;
      }

      confirmedWithdrawal = true;
      if (fieldset) fieldset.disabled = true;
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Withdrawal recorded";
      }

      const withdrawalId = String(serverWithdrawal.withdrawalId);
      const submittedAtIso = serverWithdrawal.submittedAt
        ? String(serverWithdrawal.submittedAt)
        : attemptIso;
      const consumerReceiptSent = serverWithdrawal.consumerReceiptSent === true;
      const tallinnStamp = formatTallinnTimestamp(submittedAtIso);

      const rId = document.getElementById("wd-receipt-id");
      const rTime = document.getElementById("wd-receipt-time");
      const rName = document.getElementById("wd-receipt-name");
      const rContract = document.getElementById("wd-receipt-contract");
      const rEmail = document.getElementById("wd-receipt-email");
      const rStatus = document.getElementById("wd-receipt-status");

      if (rId) rId.textContent = withdrawalId;
      if (rTime) rTime.textContent = submittedAtIso + " (" + tallinnStamp + " Europe/Tallinn)";
      if (rName) rName.textContent = fullName;
      if (rContract) rContract.textContent = tierDisplay + " · " + contractReference;
      if (rEmail) rEmail.textContent = confirmationEmail;

      if (consumerReceiptSent) {
        if (rStatus) {
          rStatus.textContent =
            "Your withdrawal notice has been recorded under reference " +
            withdrawalId +
            ". Durable-medium confirmation has been emailed to " +
            confirmationEmail +
            ".";
        }
        if (fallbackWrap) fallbackWrap.hidden = true;
        if (rMailto) rMailto.hidden = true;
      } else {
        if (rStatus) {
          rStatus.textContent =
            "Withdrawal recorded under reference " +
            withdrawalId +
            "; email confirmation delivery is delayed - save or print this receipt or email contact@xenomere.com.";
        }
        if (fallbackWrap) fallbackWrap.hidden = true;
        if (rMailto) rMailto.hidden = true;
      }

      if (receiptWrap) {
        receiptWrap.hidden = false;
        const h = receiptWrap.querySelector("h2");
        if (h) h.focus();
      }

      announceStatus(
        "Withdrawal confirmation recorded. Reference " + withdrawalId + "."
      );
    });
  }

  /* ------------------------------------------------------------------------
     8. Mobile Sticky CTA Bar Visibility (Hide while Hero CTA or #intake visible)
     ------------------------------------------------------------------------ */
  function initMobileStickyCta() {
    const bar = document.getElementById("mobile-sticky-cta");
    if (!bar) return;

    if (typeof IntersectionObserver !== "function") {
      bar.classList.add("is-visible");
      return;
    }

    const targets = [
      document.querySelector(".hero-cta-row"),
      document.getElementById("intake")
    ].filter(Boolean);

    if (!targets.length) return;

    const visibleMap = new Map();
    const syncBar = () => {
      const anyTargetVisible = Array.from(visibleMap.values()).some(Boolean);
      const shouldShow = !anyTargetVisible;
      bar.classList.toggle("is-visible", shouldShow);
      bar.setAttribute("aria-hidden", shouldShow ? "false" : "true");
      const btn = bar.querySelector("a");
      if (btn) {
        if (shouldShow) {
          btn.removeAttribute("tabindex");
        } else {
          if (document.activeElement === btn) {
            const main = document.getElementById("main-content");
            if (main) main.focus({ preventScroll: true });
          }
          btn.setAttribute("tabindex", "-1");
        }
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          visibleMap.set(entry.target, entry.isIntersecting);
        });
        syncBar();
      },
      { threshold: 0.05 }
    );

    targets.forEach((el) => {
      visibleMap.set(el, el.classList.contains("hero-cta-row"));
      observer.observe(el);
    });
    syncBar();
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    initDrawer();
    initCurrencySwitcher();
    initPreviewToggles();
    initAppScreenSwitcher();
    initTierSelectLinks();
    initIntakeGate();
    initWithdrawalForm();
    initMobileStickyCta();
  });
})();
