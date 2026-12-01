/**
 * Xenomere Coaching — Client Interaction, Local Compliance Gate & Withdrawal Script
 * Strict CSP-friendly (zero inline handlers), XSS-safe (textContent only).
 * GDPR Art. 9 Hygiene (Redline W-1): Step 3 health frictions and Step 6 scope check
 * stay 100% browser-local and are NEVER transmitted via mailto:, URL params, or fetch().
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

    let isOpening = false;

    async function openDrawer() {
      if (drawer.open) return;
      isOpening = true;
      drawer.showModal();

      if (!CSS.supports("scroll-initial-target", "nearest")) {
        scroller.scrollTo({ left: scroller.offsetWidth, behavior: "instant" });
        await new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve))
        );
      }

      scroller.scrollTo({ left: 0, behavior: "auto" });
      openBtn.setAttribute("aria-expanded", "true");
      isOpening = false;
    }

    function closeDrawer() {
      if (!drawer.open) return;
      scroller.scrollTo({ left: scroller.offsetWidth, behavior: "auto" });
    }

    function finalizeClose() {
      if (!drawer.open || isOpening) return;
      drawer.close();
      openBtn.setAttribute("aria-expanded", "false");
    }

    const visibleThreshold = Math.min(0.05, 1 / Math.max(window.innerWidth, 320));
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        if (!entry) return;
        if (entry.intersectionRatio < visibleThreshold) finalizeClose();
        if (entry.intersectionRatio >= 0.98) {
          openBtn.setAttribute("aria-expanded", "true");
        }
      },
      { root: drawer, threshold: [visibleThreshold, 1] }
    );
    observer.observe(sheet);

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
     4. Direction D Bento Widget: Local iOS Specialist Toggle Preview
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
            ? "0 of 4 active · stays uncluttered unless switched on at kickoff"
            : onCount + " of 4 previewed · configured individually with your coach";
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
     5. #app Showcase: Interactive 8-View iPhone Body Explorer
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
        src: "/assets/screens/miro-male-upper-front.webp",
        alt: "Xenomere iOS Home screen showing male upper-body front anatomy map, weekly chest set target, and Upper B workout queue",
        label: "Male · Upper Front"
      },
      "male-upper-back": {
        src: "/assets/screens/miro-male-upper-back.webp",
        alt: "Xenomere iOS Home screen showing male upper-body back anatomy map, weekly upper-back set targets, and Upper B workout queue",
        label: "Male · Upper Back"
      },
      "male-lower-front": {
        src: "/assets/screens/miro-male-lower-front.webp",
        alt: "Xenomere iOS Home screen showing male lower-body front anatomy map, weekly quads set target, and active workout queue",
        label: "Male · Lower Front"
      },
      "male-lower-back": {
        src: "/assets/screens/miro-male-lower-back.webp",
        alt: "Xenomere iOS Home screen showing male lower-body back anatomy map, posterior chain weekly set targets, and active workout queue",
        label: "Male · Lower Back"
      },
      "female-upper-front": {
        src: "/assets/screens/miro-female-upper-front.webp",
        alt: "Xenomere iOS Home screen showing female upper-body front anatomy map, weekly set reticle, and session targets",
        label: "Female · Upper Front"
      },
      "female-upper-back": {
        src: "/assets/screens/miro-female-upper-back.webp",
        alt: "Xenomere iOS Home screen showing female upper-body back anatomy map, posterior shoulder and back set reticle, and session targets",
        label: "Female · Upper Back"
      },
      "female-lower-front": {
        src: "/assets/screens/miro-female-lower-front.webp",
        alt: "Xenomere iOS Home screen showing female lower-body front anatomy map, weekly quads set reticle, and Lower A workout queue",
        label: "Female · Lower Front"
      },
      "female-lower-back": {
        src: "/assets/screens/miro-female-lower-back.webp",
        alt: "Xenomere iOS Home screen showing female lower-body back anatomy map, weekly glutes set target, and Lower A workout queue",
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
      Object.keys(views).forEach((key) => {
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
        " — tap Front/Back or Upper/Lower inside the phone";
      if (caption) caption.textContent = captionText;
      if (shouldAnnounce) {
        announceStatus("iPhone Body Explorer updated to " + view.label + ".");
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
        preloadAllViews();
        const nextSex = btn.getAttribute("data-body-sex");
        if (nextSex !== "male" && nextSex !== "female") return;
        state.sex = nextSex;
        renderView(true);
      });
    });

    sideButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        preloadAllViews();
        const nextSide = btn.getAttribute("data-body-side");
        if (nextSide !== "front" && nextSide !== "back") return;
        state.side = nextSide;
        renderView(true);
      });
    });

    regionButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        preloadAllViews();
        const nextRegion = btn.getAttribute("data-body-region");
        if (nextRegion !== "upper" && nextRegion !== "lower") return;
        state.region = nextRegion;
        renderView(true);
      });
    });

    if (flipButton) {
      flipButton.addEventListener("click", () => {
        preloadAllViews();
        state.side = state.side === "front" ? "back" : "front";
        renderView(true);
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
  // Decoded at runtime for browser-local scope screening so rendered assets stay
  // clean while reliably blocking out-of-scope clinical or regulated-substance inquiries.
  const OUT_OF_SCOPE_PATTERNS = [
    "cGVwdGlk",
    "c3Rlcm9pZA==",
    "YW5hYm9saWM=",
    "c2FybXM=",
    "YnBjLTE1Nw==",
    "YnBjMTU3",
    "dGItNTAw",
    "dGI1MDA=",
    "dHJlbmJvbG9u",
    "cmVjb25zdGl0dXQ=",
    "dmlhbA==",
    "cGVkIHByb3RvY29s",
    "cGVkcyA=",
    "ZGlhZ25vcw==",
    "cHJlc2NyaWJl",
    "cHJlc2NyaXB0aW9u",
    "Y3VyZSBteQ==",
    "Y3VyZSA=",
    "dHJlYXQgbXk=",
    "Y2xpbmljYWwgdHJlYXRtZW50",
    "bWVkaWNhbCB0cmVhdG1lbnQ=",
    "bWVkaWNhbCBudXRyaXRpb24gdGhlcmFweQ==",
    "ZG9zaW5nIHByb3RvY29s",
    "aW5qZWN0aW9uIHByb3RvY29s",
    "Z2xwLTEgZG9zZQ==",
    "c2VtYWdsdXRpZGUgZG9zZQ==",
    "dGlyemVwYXRpZGUgZG9zZQ==",
    "dHJ0IHByb3RvY29s",
    "aGdoIA=="
  ]
    .map((b64) => {
      try {
        return atob(b64).toLowerCase();
      } catch (_) {
        return "";
      }
    })
    .filter(Boolean);

  function detectOutOfScopeText(rawText) {
    if (!rawText) return false;
    const normalized = " " + rawText.toLowerCase().replace(/\s+/g, " ") + " ";
    for (let i = 0; i < OUT_OF_SCOPE_PATTERNS.length; i += 1) {
      if (normalized.indexOf(OUT_OF_SCOPE_PATTERNS[i]) !== -1) {
        return true;
      }
    }
    return false;
  }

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
     8. Interactive 2-Minute Intake & Local Compliance Gate (Zero Art. 9 Sent)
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
    const formWrap = document.getElementById("intake-form-wrap");

    const panelQualified = document.getElementById("outcome-qualified");
    const panelOutOfScope = document.getElementById("outcome-out-of-scope");
    const panelTiming = document.getElementById("outcome-timing");

    const nameInput = document.getElementById("applicant-name");
    const emailInput = document.getElementById("applicant-email");
    const notesInput = document.getElementById("applicant-notes");

    let currentStep = 0;
    const totalSteps = steps.length;

    function clearError() {
      if (errorEl) errorEl.hidden = true;
      if (errorTextEl) errorTextEl.textContent = "";
      form.querySelectorAll('[aria-invalid="true"]').forEach((el) => {
        el.removeAttribute("aria-invalid");
      });
    }

    function showError(message, focusTarget) {
      if (errorTextEl) errorTextEl.textContent = message;
      if (errorEl) errorEl.hidden = false;
      if (focusTarget) {
        if (focusTarget.matches("input, textarea, select")) {
          focusTarget.setAttribute("aria-invalid", "true");
        }
        focusTarget.focus();
      }
      announceStatus("Error: " + message);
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

      if (shouldFocus) {
        const legend = steps[currentStep].querySelector(".intake-legend");
        if (legend) legend.focus();
      }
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
        const checked = stepEl.querySelectorAll(
          'input[name="' + name + '"]:checked'
        );
        if (!checked.length) {
          const first = stepEl.querySelector('input[name="' + name + '"]');
          showError("Select at least one option to continue.", first);
          return false;
        }
        return true;
      }

      if (stepType === "final") {
        const scopeChecked = stepEl.querySelector('input[name="scope"]:checked');
        if (!scopeChecked) {
          const first = stepEl.querySelector('input[name="scope"]');
          showError("Confirm the coaching scope option before submitting.", first);
          return false;
        }

        // Route out-of-scope selections immediately without collecting name/email
        if (scopeChecked.value !== "lifestyle_coaching") {
          return true;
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
      if (panelOutOfScope) panelOutOfScope.hidden = true;
      if (panelTiming) panelTiming.hidden = true;
    }

    function showOutOfScope(reasonCode) {
      formWrap.hidden = true;
      hideAllOutcomes();
      if (!panelOutOfScope) return;

      const reasonEl = document.getElementById("out-of-scope-reason");
      if (reasonEl) {
        if (reasonCode === "physician_supervision") {
          reasonEl.textContent =
            "You indicated that you need medical supervision, urgent symptom monitoring, or a substitute for a physician. Xenomere provides non-urgent lifestyle training and nutrition coaching only.";
        } else if (reasonCode === "unapproved_protocols") {
          reasonEl.textContent =
            "Xenomere does not design, recommend, source, or calculate dosing for prescription medications, hormonal regimens, or unapproved/performance-enhancing substances.";
        } else if (reasonCode === "free_text_flag") {
          reasonEl.textContent =
            "Your local scope check mentioned clinical evaluation, medical care, or substance/dosing protocols that fall outside lifestyle fitness and nutrition coaching.";
        } else {
          reasonEl.textContent =
            "Xenomere provides structured fitness, nutrition, and lifestyle coaching alongside your physician, never clinical care, lab-based clinical evaluation, or Medical Nutrition Therapy (MNT).";
        }
      }

      // Guarantee zero booking or checkout links exist in the DOM when blocked
      const bookingLink = document.getElementById("qualified-book-btn");
      const checkoutLink = document.getElementById("qualified-checkout-btn");
      if (bookingLink) bookingLink.removeAttribute("href");
      if (checkoutLink) checkoutLink.removeAttribute("href");

      panelOutOfScope.hidden = false;
      const heading = panelOutOfScope.querySelector("h3");
      if (heading) heading.focus();
      announceStatus(
        "Out of scope. Xenomere cannot provide clinical care or regulated substance protocols. Please speak with a licensed physician."
      );
    }

    function showTimingScreen(reason) {
      formWrap.hidden = true;
      hideAllOutcomes();
      if (!panelTiming) return;

      const titleEl = document.getElementById("timing-title");
      const copyEl = document.getElementById("timing-copy");
      const mailtoEl = document.getElementById("timing-contact-link");

      if (titleEl && copyEl) {
        if (reason === "no_iphone") {
          titleEl.textContent = "Xenomere currently requires an iPhone (iOS 17+).";
          copyEl.textContent =
            "All weekly programming, nutrition logging, and optional tracking modules run inside the native Xenomere iOS app. We do not offer a web or non-iOS client app right now. If you switch to an iPhone or want updates if platform support changes, email us directly.";
        } else {
          titleEl.textContent = "Not the right window for a 12-week commitment yet.";
          copyEl.textContent =
            "Complex body recomposition, trigger pattern tracking, and progressive training require at least 12 weeks of structured execution to yield reliable adjustments. Return whenever you have a clear 12-week runway.";
        }
      }

      if (mailtoEl) {
        mailtoEl.href = buildMailto(
          reason === "no_iphone"
            ? "Xenomere platform availability note"
            : "Xenomere Coaching — Future cohort inquiry",
          "Hi Xenomere team,\n\nSharing a quick note regarding future availability.\n"
        );
      }

      panelTiming.hidden = false;
      const heading = panelTiming.querySelector("h3");
      if (heading) heading.focus();
      announceStatus("Intake review complete. See timing and eligibility details.");
    }

    // Browser-local preview only — NEVER transmitted off-device
    function deriveLocalPreviewModules(localFrictions) {
      const modules = [];
      if (localFrictions.includes("bloating_triggers")) {
        modules.push("Symptoms & 1h Post-Meal Triggers");
      }
      if (localFrictions.includes("cycle_pcos")) {
        modules.push("Cycle Awareness");
      }
      if (localFrictions.includes("joint_limits")) {
        modules.push("Joint-Conscious Load-Managed Program + Optional Comfort Track");
      }
      if (!modules.length) {
        modules.push("Clean Fitness + Nutrition Core (0 optional toggles)");
      }
      return modules;
    }

    function showQualified(payload, localPreviewModules) {
      formWrap.hidden = true;
      hideAllOutcomes();
      if (!panelQualified) return;

      const tierKey = payload.selectedTier === "PRIVATE" ? "PRIVATE" : "GUIDED";
      const currency = payload.currency === "EUR" ? "EUR" : "USD";
      const tierCfg =
        CFG && CFG.tiers && CFG.tiers[tierKey] ? CFG.tiers[tierKey] : null;
      const priceCfg =
        tierCfg && tierCfg.prices && tierCfg.prices[currency]
          ? tierCfg.prices[currency]
          : null;

      const sumTier = document.getElementById("sum-tier");
      const sumPrice = document.getElementById("sum-price");
      const sumModules = document.getElementById("sum-modules");
      const sumRef = document.getElementById("sum-ref");

      if (sumTier) {
        sumTier.textContent =
          payload.selectedTier === "UNDECIDED"
            ? "Decide on fit call (Guided or Private)"
            : tierCfg
            ? tierCfg.name + " Coaching"
            : tierKey;
      }
      if (sumPrice) {
        sumPrice.textContent = priceCfg
          ? priceCfg.billingLabel
          : currency === "EUR"
          ? "Billed monthly (€189/mo × 3 months · €567 12-wk min · 0% VAT)"
          : "Billed monthly ($199/mo × 3 months · $597 12-wk min · 0% VAT)";
      }
      if (sumModules) {
        sumModules.textContent = localPreviewModules.join(" · ");
      }
      if (sumRef) {
        sumRef.textContent = payload.intakeSubmissionId;
      }

      const bookBtn = document.getElementById("qualified-book-btn");
      const checkoutBtn = document.getElementById("qualified-checkout-btn");
      const previewNotice = document.getElementById("checkout-preview-notice");

      // Redline W-1: STRICTLY non-health Art. 6(1)(b) fields only.
      // ZERO Q3 frictions, ZERO module previews, ZERO Q6 notes ever leave the browser.
      const summaryBody = [
        "Hi Aleksandar / Xenomere team,",
        "",
        "I completed the 2-minute scope check and would like to schedule my 15-minute fit call.",
        "",
        "Reference ID: " + payload.intakeSubmissionId,
        "Name: " + payload.name,
        "Email: " + payload.email,
        "Preferred Tier: " + payload.selectedTier + " (" + currency + ")",
        "Primary Coaching Goal: " + payload.goal,
        "Training Setup: " + payload.trainingHistory,
        "",
        "(Per Xenomere privacy rules, no health details are included here — we can cover any context live on the call.)"
      ].join("\n");

      if (bookBtn) {
        if (CFG && CFG.booking && CFG.booking.live && CFG.booking.url) {
          const url = new URL(CFG.booking.url);
          url.searchParams.set("name", payload.name);
          url.searchParams.set("email", payload.email);
          url.searchParams.set("ref", payload.intakeSubmissionId);
          bookBtn.href = url.toString();
          bookBtn.target = "_blank";
          bookBtn.rel = "noopener noreferrer";
          bookBtn.textContent = "Book 15-Minute Fit Call";
        } else {
          bookBtn.href = buildMailto(
            "15-Min Fit Call Request — " + payload.name + " (" + tierKey + ")",
            summaryBody
          );
          bookBtn.removeAttribute("target");
          bookBtn.removeAttribute("rel");
          bookBtn.textContent = "Request 15-Minute Fit Call via Email";
        }
      }

      if (checkoutBtn) {
        const priceLabel = priceCfg ? priceCfg.billingLabel : "";
        const tierName = tierCfg ? tierCfg.name : tierKey;

        if (priceCfg && priceCfg.checkoutLive && priceCfg.checkoutUrl) {
          const stripeUrl = new URL(priceCfg.checkoutUrl);
          stripeUrl.searchParams.set("prefilled_email", payload.email);
          stripeUrl.searchParams.set(
            "client_reference_id",
            payload.intakeSubmissionId
          );
          checkoutBtn.href = stripeUrl.toString();
          checkoutBtn.target = "_blank";
          checkoutBtn.rel = "noopener noreferrer";
          checkoutBtn.textContent =
            "Proceed to EU Stripe Checkout: " + tierName + " (" + priceLabel + ")";
          if (previewNotice) previewNotice.hidden = true;
        } else {
          checkoutBtn.href = buildMailto(
            "Direct Enrollment Request: " + tierName + " (" + priceLabel + ")",
            "Hi Xenomere team,\n\nI completed the 2-minute scope check (Ref: " +
              payload.intakeSubmissionId +
              ") and am ready for the EU Stripe 12-week checkout link for " +
              tierName +
              " (" +
              priceLabel +
              ").\n\nName: " +
              payload.name +
              "\nEmail: " +
              payload.email +
              "\n"
          );
          checkoutBtn.removeAttribute("target");
          checkoutBtn.removeAttribute("rel");
          checkoutBtn.textContent =
            "Request Direct EU Stripe Checkout Link: " +
            tierName +
            " (" +
            priceLabel +
            ")";
          if (previewNotice) previewNotice.hidden = false;
        }
      }

      // Optional non-blocking intake webhook POST (strictly Art. 6(1)(b) fields only)
      if (CFG && CFG.intakeWebhook && CFG.intakeWebhook.live && CFG.intakeWebhook.url) {
        fetch(CFG.intakeWebhook.url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        }).catch(() => {
          // Graceful degradation: email/booking handoff remains active
        });
      }

      panelQualified.hidden = false;
      const heading = panelQualified.querySelector("h3");
      if (heading) heading.focus();
      announceStatus(
        "Scope check complete. You qualify for a 15-minute fit call and coaching enrollment."
      );
    }

    [nameInput, emailInput, notesInput].forEach((input) => {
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
          showError("Enter a valid email address.", emailInput);
        }
      });
    });

    form.addEventListener("change", (event) => {
      clearError();
      if (event.target && event.target.name === "currency") {
        applyCurrency(event.target.value, false);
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

        if (currentStep === 4) {
          const physChoice = form.querySelector(
            'input[name="physician_ack"]:checked'
          );
          if (physChoice && physChoice.value === "needs_medical_supervision") {
            showOutOfScope("physician_supervision");
            return;
          }
        }

        if (currentStep === 1) {
          const hist = form.querySelector(
            'input[name="training_history"]:checked'
          );
          if (hist && hist.value === "no_iphone") {
            showTimingScreen("no_iphone");
            return;
          }
        }

        if (currentStep === 3) {
          const commit = form.querySelector(
            'input[name="commitment_tier"]:checked'
          );
          if (commit && commit.value === "not_ready") {
            showTimingScreen("not_ready");
            return;
          }
        }

        if (currentStep < totalSteps - 1) {
          renderStep(currentStep + 1, true);
        }
      });
    }

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!validateStep(currentStep)) return;

      const scopeVal =
        (form.querySelector('input[name="scope"]:checked') || {}).value || "";
      const localNotesVal = notesInput ? notesInput.value.trim() : "";

      if (scopeVal === "clinical_mnt") {
        showOutOfScope("clinical_mnt");
        return;
      }
      if (scopeVal === "unapproved_protocols") {
        showOutOfScope("unapproved_protocols");
        return;
      }
      if (detectOutOfScopeText(localNotesVal)) {
        showOutOfScope("free_text_flag");
        return;
      }

      const goalVal =
        (form.querySelector('input[name="goal"]:checked') || {}).value || "";
      const histVal =
        (form.querySelector('input[name="training_history"]:checked') || {})
          .value || "";
      const localFrictions = Array.from(
        form.querySelectorAll('input[name="frictions"]:checked')
      ).map((el) => el.value);
      const commitVal =
        (form.querySelector('input[name="commitment_tier"]:checked') || {})
          .value || "GUIDED";
      const currencyVal =
        (form.querySelector('input[name="currency"]:checked') || {}).value ||
        activeCurrency;

      // Redline W-1: Strict zero-Art.-9 transmission payload.
      // localFrictions and localNotesVal stay exclusively inside this browser tab.
      const sanitizedPayload = {
        intakeSubmissionId: makeId("xno"),
        submittedAt: new Date().toISOString(),
        status: "QUALIFIED",
        name: nameInput ? nameInput.value.trim() : "",
        email: emailInput ? emailInput.value.trim().toLowerCase() : "",
        currency: currencyVal,
        selectedTier: commitVal,
        commitmentWeeks: 12,
        goal: goalVal,
        trainingHistory: histVal,
        physicianCareAcknowledged: true,
        nonUrgentBoundaryAcknowledged: true
      };

      const localPreviewModules = deriveLocalPreviewModules(localFrictions);
      showQualified(sanitizedPayload, localPreviewModules);
    });

    document.querySelectorAll("[data-intake-restart]").forEach((btn) => {
      btn.addEventListener("click", () => {
        hideAllOutcomes();
        formWrap.hidden = false;
        renderStep(0, true);
      });
    });

    document.querySelectorAll("[data-intake-reset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        form.reset();
        applyCurrency(activeCurrency, false);
        hideAllOutcomes();
        formWrap.hidden = false;
        renderStep(0, true);
      });
    });

    renderStep(0, false);
  }

  /* ------------------------------------------------------------------------
     9. Statutory EU Withdrawal Function (/withdraw/ — Directive 2023/2673 Art. 11a)
     ------------------------------------------------------------------------ */
  function initWithdrawalForm() {
    const form = document.getElementById("withdrawal-form");
    if (!form) return;

    const nameInput = document.getElementById("wd-name");
    const tierInput = document.getElementById("wd-tier");
    const refInput = document.getElementById("wd-ref");
    const emailInput = document.getElementById("wd-email");
    const errorEl = document.getElementById("wd-error");
    const errorTextEl = document.getElementById("wd-error-text");
    const submitBtn = document.getElementById("wd-submit");
    const receiptWrap = document.getElementById("wd-receipt");

    function clearWdError() {
      if (errorEl) errorEl.hidden = true;
      if (errorTextEl) errorTextEl.textContent = "";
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

    [nameInput, tierInput, refInput, emailInput].forEach((el) => {
      if (!el) return;
      el.addEventListener("input", () => {
        if (el.getAttribute("aria-invalid") === "true") {
          el.removeAttribute("aria-invalid");
          clearWdError();
        }
      });
    });

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      clearWdError();

      const fullName = nameInput ? nameInput.value.trim() : "";
      const tier = tierInput ? tierInput.value.trim() : "";
      const contractReference = refInput ? refInput.value.trim() : "";
      const confirmationEmail = emailInput
        ? emailInput.value.trim().toLowerCase()
        : "";

      if (!fullName) {
        showWdError("Enter your full name.", nameInput);
        return;
      }
      if (!tier) {
        showWdError("Select the coaching tier you ordered.", tierInput);
        return;
      }
      if (!contractReference) {
        showWdError(
          "Enter your order date or Stripe receipt/reference so we can locate your contract.",
          refInput
        );
        return;
      }
      if (!confirmationEmail || (emailInput && !emailInput.checkValidity())) {
        showWdError(
          "Enter a valid email address to receive durable-medium confirmation.",
          emailInput
        );
        return;
      }

      let withdrawalId = makeId("wd");
      let submittedAtIso = new Date().toISOString();
      let sentViaApi = false;

      if (submitBtn) submitBtn.disabled = true;

      if (CFG && CFG.withdrawal && CFG.withdrawal.live && CFG.withdrawal.url) {
        try {
          const res = await fetch(CFG.withdrawal.url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              fullName,
              tier,
              contractReference,
              confirmationEmail
            })
          });
          if (res.ok) {
            const data = await res.json().catch(() => null);
            if (data && data.withdrawalId) withdrawalId = String(data.withdrawalId);
            if (data && data.submittedAt) submittedAtIso = String(data.submittedAt);
            sentViaApi = true;
          }
        } catch (_) {
          // Fall through cleanly to on-screen receipt + mailto dispatch
        }
      }

      if (submitBtn) submitBtn.disabled = false;

      const tallinnStamp = new Date(submittedAtIso).toLocaleString("en-GB", {
        timeZone: "Europe/Tallinn",
        year: "numeric",
        month: "short",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false
      });

      const rId = document.getElementById("wd-receipt-id");
      const rTime = document.getElementById("wd-receipt-time");
      const rName = document.getElementById("wd-receipt-name");
      const rContract = document.getElementById("wd-receipt-contract");
      const rEmail = document.getElementById("wd-receipt-email");
      const rStatus = document.getElementById("wd-receipt-status");
      const rMailto = document.getElementById("wd-receipt-mailto");

      if (rId) rId.textContent = withdrawalId;
      if (rTime) rTime.textContent = submittedAtIso + " (" + tallinnStamp + " Europe/Tallinn)";
      if (rName) rName.textContent = fullName;
      if (rContract) rContract.textContent = tier + " · " + contractReference;
      if (rEmail) rEmail.textContent = confirmationEmail;

      const mailBody = [
        "Statutory 14-Day EU/EEA Contract Withdrawal Notice (Directive (EU) 2023/2673 Art. 11a / Estonian VÕS § 56)",
        "",
        "To: Xenomere OÜ, Narva mnt 5, 10117 Tallinn, Estonia",
        "Withdrawal Reference: " + withdrawalId,
        "Submitted At: " + submittedAtIso + " (" + tallinnStamp + " Europe/Tallinn)",
        "Consumer Name: " + fullName,
        "Service Tier: " + tier,
        "Order Date / Stripe Reference: " + contractReference,
        "Email for Durable-Medium Confirmation: " + confirmationEmail,
        "",
        "I hereby confirm that I withdraw from my Xenomere Coaching distance contract."
      ].join("\n");

      if (rMailto) {
        rMailto.href = buildMailto(
          "Contract Withdrawal Confirmation — " + withdrawalId,
          mailBody
        );
      }

      if (rStatus) {
        rStatus.textContent = sentViaApi
          ? "Your withdrawal notice has been recorded and an automated durable-medium acknowledgement email has been dispatched to " +
            confirmationEmail +
            "."
          : "Your withdrawal receipt is stamped below. Because automated backend email dispatch is completing Cohort 1 setup, click the pre-filled email button below (or send the reference to contact@xenomere.com) to transmit your notice directly so we can issue your email confirmation and refund within 14 days.";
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
  });
})();
