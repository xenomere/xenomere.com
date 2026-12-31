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
     3. Region Zone & Currency Switcher (EU -> EUR, US -> USD, Other -> Both)
     ------------------------------------------------------------------------ */
  const EU_EXTRA_TIMEZONES = new Set([
    "Atlantic/Canary",
    "Atlantic/Madeira",
    "Atlantic/Azores",
    "Asia/Nicosia",
    "America/Martinique",
    "America/Guadeloupe",
    "America/Cayenne",
    "Indian/Reunion",
    "Indian/Mayotte"
  ]);

  const US_TIMEZONES = new Set([
    "America/New_York",
    "America/Detroit",
    "America/Kentucky/Louisville",
    "America/Kentucky/Monticello",
    "America/Indiana/Indianapolis",
    "America/Indiana/Vincennes",
    "America/Indiana/Winamac",
    "America/Indiana/Marengo",
    "America/Indiana/Petersburg",
    "America/Indiana/Vevay",
    "America/Chicago",
    "America/Indiana/Tell_City",
    "America/Indiana/Knox",
    "America/Menominee",
    "America/North_Dakota/Center",
    "America/North_Dakota/New_Salem",
    "America/North_Dakota/Beulah",
    "America/Denver",
    "America/Boise",
    "America/Phoenix",
    "America/Los_Angeles",
    "America/Anchorage",
    "America/Juneau",
    "America/Sitka",
    "America/Metlakatla",
    "America/Yakutat",
    "America/Nome",
    "America/Adak",
    "America/Shiprock",
    "America/Puerto_Rico",
    "America/Virgin",
    "Pacific/Honolulu",
    "Pacific/Guam",
    "Pacific/Saipan",
    "Pacific/Pago_Pago",
    "EST5EDT",
    "CST6CDT",
    "MST7MDT",
    "PST8PDT",
    "EST",
    "MST",
    "HST"
  ]);

  function detectRegionZone() {
    try {
      const tz =
        typeof Intl !== "undefined" &&
        Intl.DateTimeFormat &&
        Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (typeof tz === "string" && tz) {
        if (tz.startsWith("Europe/") || EU_EXTRA_TIMEZONES.has(tz)) {
          return "EU";
        }
        if (tz.startsWith("US/") || US_TIMEZONES.has(tz)) {
          return "US";
        }
      }
    } catch (_) {
      // Fallback to OTHER so both currency choices remain available
    }
    return "OTHER";
  }

  const regionZone = detectRegionZone();

  function detectInitialCurrency() {
    if (regionZone === "EU") return "EUR";
    if (regionZone === "US") return "USD";
    return (CFG && CFG.defaultCurrency) || "USD";
  }

  let activeCurrency = detectInitialCurrency();
  let onCurrencyChangeHook = null;
  let selectIntakeTierHook = null;

  function applyZoneCopy() {
    const attrName =
      regionZone === "EU"
        ? "data-zone-eu"
        : regionZone === "US"
        ? "data-zone-us"
        : "data-zone-other";
    document.querySelectorAll("[" + attrName + "]").forEach((el) => {
      const val = el.getAttribute(attrName);
      if (val) el.textContent = val;
    });
  }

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
    applyZoneCopy();
    const buttons = document.querySelectorAll("[data-currency-btn]");
    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const next = btn.getAttribute("data-currency-btn");
        applyCurrency(next, true);
      });
    });

    applyCurrency(activeCurrency, false);
  }

  /* ------------------------------------------------------------------------
     4. Tier Availability / Waitlist Guard (config.js tiers.*.available)
     ------------------------------------------------------------------------ */
  function initTierAvailability() {
    if (!CFG || !CFG.tiers) return;
    ["GUIDED", "PRIVATE"].forEach((code) => {
      const tierCfg = CFG.tiers[code];
      if (!tierCfg || tierCfg.available !== false) return;

      const label = tierCfg.name || code;
      const waitlistHref = buildMailto(
        label + " Coaching Waitlist Request",
        "Hi Aleksandar,\n\nI saw that " +
          label +
          " Coaching is currently full and would like to join the waitlist for the next open spot.\n"
      );

      document
        .querySelectorAll('[data-select-tier="' + code + '"]')
        .forEach((link) => {
          link.removeAttribute("data-select-tier");
          link.href = waitlistHref;
          link.textContent = "Join " + label + " waitlist";
        });

      const radio = document.querySelector(
        'input[name="commitment_tier"][value="' + code + '"]'
      );
      if (radio) {
        radio.disabled = true;
        radio.checked = false;
        const optTitle = radio
          .closest(".option-item")
          ?.querySelector(".option-title");
        if (optTitle && !optTitle.textContent.includes("Currently full")) {
          optTitle.appendChild(document.createTextNode(" (Currently full)"));
        }
      }
    });
  }

  /* ------------------------------------------------------------------------
     4b. Stripe Customer Portal Links (config.js stripePortal)
     ------------------------------------------------------------------------ */
  function initPortalLinks() {
    const portalCfg = CFG && CFG.stripePortal;
    if (!portalCfg) return;
    const links = document.querySelectorAll("[data-portal-link]");
    if (!links.length) return;

    const fallbackMailto = buildMailto(
      "Billing Portal Request",
      "Hi Aleksandar,\n\nPlease help me manage or cancel my Xenomere coaching billing.\n"
    );
    const targetHref =
      portalCfg.live && portalCfg.url ? portalCfg.url : fallbackMailto;

    links.forEach((link) => {
      link.setAttribute("href", targetHref);
      if (!portalCfg.live) {
        link.removeAttribute("target");
      }
    });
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
     6. Pricing Tier CTA -> Direct Step 4 Fast-Track; Standard Intake Links -> Step 1
     ------------------------------------------------------------------------ */
  let resetIntakeFlowHook = null;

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

    document.querySelectorAll('a[href="#intake"]:not([data-select-tier])').forEach((link) => {
      link.addEventListener("click", () => {
        if (typeof resetIntakeFlowHook === "function") {
          resetIntakeFlowHook();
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
    const recBox = document.getElementById("intake-recommendation");
    const recTitle = document.getElementById("intake-rec-title");
    const recReason = document.getElementById("intake-rec-reason");
    const fastTrackBox = document.getElementById("intake-fasttrack-note");
    const fastTrackText = document.getElementById("intake-fasttrack-text");
    const fastTrackQuizBtn = document.getElementById("intake-fasttrack-quiz");
    const guidedRecTag = document.getElementById("tier-guided-rec");
    const privateRecTag = document.getElementById("tier-private-rec");
    const localBadgeEl = document.getElementById("intake-local-badge-text");
    const currencyHelpEl = document.getElementById("currency-help");
    const currencyRadioGroup = document.getElementById("currency-radio-group");
    const currencyLabelUsd = document.getElementById("currency-label-usd");
    const currencyLabelEur = document.getElementById("currency-label-eur");
    const currencySingleDisplay = document.getElementById("currency-single-display");
    const currencySingleText = document.getElementById("currency-single-text");

    if (
      localBadgeEl &&
      CFG &&
      CFG.intakeWebhook &&
      CFG.intakeWebhook.live &&
      CFG.intakeWebhook.url
    ) {
      localBadgeEl.textContent = "Contact details used only for onboarding";
    }

    let currentStep = 0;
    const totalSteps = steps.length;
    let lastQualifiedState = null;
    let fastTrackMode = false;
    let userPickedTierManually = false;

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

    function getTierMonthlyPrice(tierCode, currencyCode) {
      const tierCfg = CFG && CFG.tiers && CFG.tiers[tierCode];
      const priceObj = tierCfg && tierCfg.prices && tierCfg.prices[currencyCode];
      if (priceObj && priceObj.formatted) return priceObj.formatted;
      if (tierCode === "PRIVATE") {
        return currencyCode === "EUR" ? "€379" : "$399";
      }
      if (tierCode === "GUIDED") {
        return currencyCode === "EUR" ? "€189" : "$199";
      }
      return "";
    }

    function syncCurrencyField() {
      const tierChecked = form.querySelector('input[name="commitment_tier"]:checked');
      const tierVal = tierChecked ? tierChecked.value : "";
      const hasPickedTier = tierVal === "GUIDED" || tierVal === "PRIVATE";
      const showBothCurrencies = regionZone === "OTHER";

      const usdPrice = hasPickedTier ? getTierMonthlyPrice(tierVal, "USD") : "";
      const eurPrice = hasPickedTier ? getTierMonthlyPrice(tierVal, "EUR") : "";

      if (currencyLabelUsd) {
        currencyLabelUsd.textContent = usdPrice
          ? "USD (" + usdPrice + "/mo)"
          : "USD ($)";
      }
      if (currencyLabelEur) {
        currencyLabelEur.textContent = eurPrice
          ? "EUR (" + eurPrice + "/mo)"
          : "EUR (€)";
      }

      const activeRadio = form.querySelector(
        'input[name="currency"][value="' + activeCurrency + '"]'
      );
      if (activeRadio) {
        activeRadio.checked = true;
      }

      if (showBothCurrencies) {
        if (currencyHelpEl) {
          currencyHelpEl.textContent = "Billing currency (billed monthly)";
        }
        if (currencyRadioGroup) currencyRadioGroup.hidden = false;
        if (currencySingleDisplay) currencySingleDisplay.hidden = true;
        return;
      }

      if (currencyHelpEl) {
        currencyHelpEl.textContent = "Billing currency";
      }
      if (currencyRadioGroup) currencyRadioGroup.hidden = true;
      if (currencySingleDisplay) currencySingleDisplay.hidden = false;
      if (currencySingleText) {
        const displayPrice = activeCurrency === "EUR" ? eurPrice : usdPrice;
        currencySingleText.textContent = displayPrice
          ? activeCurrency + " (" + displayPrice + "/mo · billed monthly)"
          : activeCurrency + " (billed monthly · tier chosen on call)";
      }
    }

    function syncContactVisibility() {
      const tierChecked = form.querySelector('input[name="commitment_tier"]:checked');
      const isNotReady = Boolean(tierChecked && tierChecked.value === "not_ready");
      if (contactGrid) {
        contactGrid.hidden = isNotReady;
      }
      if (submitBtn) {
        submitBtn.textContent = isNotReady
          ? "Continue"
          : "View my plan summary";
      }
      syncCurrencyField();
    }

    function formatTierTitle(code) {
      const tierCfg = CFG && CFG.tiers && CFG.tiers[code];
      const name = (tierCfg && tierCfg.name) || (code === "PRIVATE" ? "Private" : "Guided");
      const priceObj =
        tierCfg && tierCfg.prices && (tierCfg.prices[activeCurrency] || tierCfg.prices.USD);
      const formatted =
        (priceObj && priceObj.formatted) ||
        (code === "PRIVATE"
          ? activeCurrency === "EUR"
            ? "€379"
            : "$399"
          : activeCurrency === "EUR"
          ? "€189"
          : "$199");
      return name + " (" + formatted + "/mo)";
    }

    function isTierAvailable(code) {
      const tierCfg = CFG && CFG.tiers && CFG.tiers[code];
      return !tierCfg || tierCfg.available !== false;
    }

    function computeTierRecommendation() {
      const localFrictions = Array.from(
        form.querySelectorAll('input[name="frictions"]:checked')
      ).map((el) => el.value);
      const wantsVideoCalls = localFrictions.includes("live_video_calls");
      const hasComplexFrictions = localFrictions.some(
        (v) =>
          v === "bloating_triggers" ||
          v === "cycle_shifts" ||
          v === "joint_limits" ||
          v === "adherence_plateau"
      );
      const privateOpen = isTierAvailable("PRIVATE");
      const guidedOpen = isTierAvailable("GUIDED");

      if (!privateOpen && !guidedOpen) {
        return {
          tier: null,
          title: "Both tiers are currently full",
          reason:
            "Our 50-client roster is currently full. Select the 30-min call option below or email contact@xenomere.com to join the waitlist for the next opening."
        };
      }

      if (wantsVideoCalls) {
        if (privateOpen) {
          return {
            tier: "PRIVATE",
            title: formatTierTitle("PRIVATE"),
            reason:
              "You asked for bi-weekly 1:1 live video calls. Private adds 25-minute live video check-ins every two weeks on top of everything in Guided."
          };
        }
        return {
          tier: "GUIDED",
          title: formatTierTitle("GUIDED") + " (Private currently full)",
          reason:
            "Private is currently at its 12-15 client cap. Guided is open now with weekly personal reviews and weekday in-app replies typically within 24h, or choose the 30-min call option below to join the Private waitlist."
        };
      }

      if (!guidedOpen && privateOpen) {
        return {
          tier: "PRIVATE",
          title: formatTierTitle("PRIVATE") + " (Guided currently full)",
          reason:
            "Guided is currently full. Private is open now and includes everything in Guided plus bi-weekly 25-minute 1:1 live video calls, or choose the 30-min call option below to join the Guided waitlist."
        };
      }

      return {
        tier: "GUIDED",
        title: formatTierTitle("GUIDED"),
        reason: hasComplexFrictions
          ? "Guided includes every tracking module, weekly personal reviews by Aleksandar, and weekday in-app replies typically within 24h (Mon-Fri). Switch to Private below only if you also want bi-weekly live video calls."
          : "Guided gives you custom training, flexible nutrition, weekly personal reviews by Aleksandar, and weekday in-app replies typically within 24h (Mon-Fri) without paying for video calls you do not need."
      };
    }

    function syncStep4Context() {
      const step4Legend = steps[totalSteps - 1]
        ? steps[totalSteps - 1].querySelector(".intake-legend")
        : null;
      const timeNoteEl = formWrap ? formWrap.querySelector(".intake-time-note") : null;

      if (fastTrackMode) {
        if (guidedRecTag) guidedRecTag.hidden = true;
        if (privateRecTag) privateRecTag.hidden = true;
        if (step4Legend) {
          step4Legend.textContent = "Confirm your tier and enter your details";
        }
        if (timeNoteEl) {
          timeNoteEl.textContent = "Direct checkout or 30-min call after";
        }
        if (recBox) recBox.hidden = true;
        if (fastTrackBox) {
          const checked = form.querySelector('input[name="commitment_tier"]:checked');
          const val = checked ? checked.value : "GUIDED";
          if (fastTrackText) {
            if (val === "PRIVATE") {
              fastTrackText.textContent =
                "Private selected. Enter your details below to continue.";
            } else if (val === "GUIDED") {
              fastTrackText.textContent =
                "Guided selected. Enter your details below to continue.";
            } else if (val === "UNDECIDED") {
              fastTrackText.textContent =
                "30-min call selected. Enter your details below to request a time.";
            } else {
              fastTrackText.textContent =
                "Direct selection. Choose an option below to continue.";
            }
          }
          fastTrackBox.hidden = false;
        }
        return;
      }

      if (step4Legend) {
        step4Legend.textContent = "4. Confirm your tier and enter your details";
      }
      if (timeNoteEl) {
        timeNoteEl.textContent =
          "About 2 minutes · Start right away or request a call after";
      }
      if (fastTrackBox) fastTrackBox.hidden = true;

      if (currentStep === totalSteps - 1) {
        const rec = computeTierRecommendation();
        if (recTitle) recTitle.textContent = rec.title;
        if (recReason) recReason.textContent = rec.reason;
        if (recBox) recBox.hidden = false;
        if (guidedRecTag) guidedRecTag.hidden = rec.tier !== "GUIDED";
        if (privateRecTag) privateRecTag.hidden = rec.tier !== "PRIVATE";

        if (!userPickedTierManually) {
          const targetVal = rec.tier || "UNDECIDED";
          const recRadio = form.querySelector(
            'input[name="commitment_tier"][value="' + targetVal + '"]'
          );
          if (recRadio && !recRadio.disabled) recRadio.checked = true;
        }
      } else {
        if (recBox) recBox.hidden = true;
        if (guidedRecTag) guidedRecTag.hidden = true;
        if (privateRecTag) privateRecTag.hidden = true;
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
        counterEl.textContent = fastTrackMode
          ? "Direct selection · Final step"
          : "Question 0" + stepNumber + " / 0" + totalSteps;
      }

      if (backBtn) backBtn.hidden = currentStep === 0 || fastTrackMode;
      if (nextBtn) nextBtn.hidden = currentStep === totalSteps - 1;
      if (submitBtn) submitBtn.hidden = currentStep !== totalSteps - 1;
      syncStep4Context();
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
    function deriveLocalPreviewModules(localFrictions, skippedQuiz) {
      if (skippedQuiz) {
        return ["Confirmed on your 30-min kickoff call"];
      }
      if (
        localFrictions.includes("clean_core_only") &&
        localFrictions.length === 1
      ) {
        return ["Core training & nutrition (no optional modules)"];
      }
      const optionalModules = [];
      const builtInFocus = [];
      if (localFrictions.includes("bloating_triggers")) {
        optionalModules.push("Symptoms & food triggers");
      }
      if (localFrictions.includes("cycle_shifts")) {
        optionalModules.push("Cycle awareness");
      }
      if (localFrictions.includes("joint_limits")) {
        builtInFocus.push("joint-friendly swaps");
      }
      if (localFrictions.includes("adherence_plateau")) {
        builtInFocus.push("adaptable travel & busy-week split");
      }
      if (localFrictions.includes("live_video_calls")) {
        builtInFocus.push("bi-weekly 25-min live video calls");
      }

      const summary = [];
      if (optionalModules.length) {
        summary.push("Optional modules: " + optionalModules.join(", "));
      }
      if (builtInFocus.length) {
        summary.push("Built-in focus: " + builtInFocus.join(", "));
      }
      if (!summary.length) {
        summary.push("Core training & nutrition (no optional modules)");
      }
      return summary;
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

    function labelForTier(val) {
      const map = {
        GUIDED: "Guided",
        PRIVATE: "Private",
        UNDECIDED: "Not sure yet (Guided or Private)"
      };
      return map[val] || val;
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

      formWrap.hidden = true;
      hideAllOutcomes();
      if (!panelQualified) return;

      const intakeWebhookLive = Boolean(
        CFG && CFG.intakeWebhook && CFG.intakeWebhook.live && CFG.intakeWebhook.url
      );
      const webhookStatus = opts.webhookStatus || "idle";
      const webhookError = opts.webhookError || "";
      const visitorReceiptSent = Boolean(opts.visitorReceiptSent);

      lastQualifiedState = {
        payload: Object.assign({}, payload),
        localPreviewModules: localPreviewModules.slice(),
        webhookStatus,
        webhookError,
        visitorReceiptSent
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
            ? "30-Min Call Request Sent"
            : "Your summary is ready";
      }
      if (titleEl) {
        titleEl.textContent =
          webhookStatus === "confirmed"
            ? "Call request sent to Aleksandar."
            : isUndecided
            ? "Confirm your 30-minute call request."
            : "Two ways to start.";
      }

      if (copyEl) {
        if (webhookStatus === "confirmed") {
          copyEl.textContent = checkoutLive
            ? "Aleksandar received your name, email, and tier preference and will email you within 1 business day (Mon-Fri) with call times. You can also start right away via live EU Stripe checkout below."
            : "Aleksandar received your name, email, and tier preference and will email you within 1 business day (Mon-Fri) with call times.";
        } else if (isUndecided) {
          copyEl.textContent = bookingLive
            ? "Book a 30-minute call directly with Aleksandar to walk through your training week, pick Guided vs. Private, and decide which optional modules belong on your Home screen. Ready to enroll directly? Click Edit answers and choose Guided or Private."
            : "Click below to send your 30-minute call request straight to Aleksandar (no email app needed - replies within 1 business day). Ready to enroll directly? Click Edit answers and choose Guided or Private.";
        } else if (checkoutLive) {
          copyEl.textContent = bookingLive
            ? "Go straight to live EU Stripe checkout below (backed by our 30-day money-back guarantee), or book a 30-minute call directly with Aleksandar first."
            : "Go straight to live EU Stripe checkout below (backed by our 30-day money-back guarantee), or click Request a 30-min call to send your details to Aleksandar (no email app needed - replies within 1 business day).";
        } else {
          copyEl.textContent = bookingLive
            ? "Book a 30-minute call directly with Aleksandar to walk through your training week and confirm your setup, or request your EU Stripe checkout link below."
            : "Click below to send your 30-minute call request straight to Aleksandar (replies within 1 business day).";
        }
      }

      if (previewNotice) {
        previewNotice.classList.remove("outcome-notice--ok", "outcome-notice--err");
        if (!bookingLive && intakeWebhookLive) {
          if (webhookStatus === "confirmed") {
            previewNotice.classList.add("outcome-notice--ok");
            previewNotice.textContent = visitorReceiptSent
              ? "Confirmed (Ref: " +
                payload.intakeSubmissionId +
                "): Aleksandar received your request and will reply within 1 business day. We also sent a confirmation to " +
                payload.email +
                "."
              : "Confirmed (Ref: " +
                payload.intakeSubmissionId +
                "): Aleksandar received your request and will email " +
                payload.email +
                " within 1 business day.";
          } else if (webhookStatus === "pending") {
            previewNotice.textContent =
              "Sending your call request to Aleksandar now...";
          } else if (webhookStatus === "unconfirmed") {
            previewNotice.classList.add("outcome-notice--err");
            previewNotice.textContent =
              (webhookError ||
                "Could not send your call request right now.") +
              " Try again above, or email contact@xenomere.com directly (Ref: " +
              payload.intakeSubmissionId +
              ").";
          } else {
            previewNotice.textContent =
              "30-min call request: Clicking \"Request a 30-min call\" sends your name, email, and tier preference straight to Aleksandar (no email app opens). Replies within 1 business day.";
          }
          previewNotice.hidden = false;
        } else if (!bookingLive) {
          previewNotice.textContent =
            "Email call scheduling: Clicking \"Request a 30-min call\" opens a pre-filled email to contact@xenomere.com. Aleksandar replies within 1 business day.";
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
                " 3-month minimum)"
              : "Confirmed on call (3-month minimum)";
        } else {
          sumPrice.textContent = hasPriceCfg
            ? priceCfg.billingLabel
            : "Confirmed by email before checkout (3-month minimum)";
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

      const readableTier = labelForTier(payload.selectedTier);

      if (bookBtn) {
        bookBtn.classList.remove("btn-platinum", "btn-glass", "btn-confirmed");
        if (webhookStatus === "confirmed") {
          bookBtn.classList.add("btn-confirmed");
          bookBtn.disabled = true;
          bookBtn.textContent = "Call request sent";
        } else if (webhookStatus === "pending") {
          bookBtn.classList.add(isUndecided ? "btn-platinum" : "btn-glass");
          bookBtn.disabled = true;
          bookBtn.textContent = "Sending request...";
        } else {
          bookBtn.classList.add(isUndecided ? "btn-platinum" : "btn-glass");
          bookBtn.disabled = false;
          bookBtn.textContent = bookingLive
            ? "Book a 30-min call"
            : webhookStatus === "unconfirmed"
            ? "Retry 30-min call request"
            : isUndecided
            ? "Confirm 30-min call request"
            : "Request a 30-min call";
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
            if (payload.email) {
              stripeUrl.searchParams.set("prefilled_email", payload.email);
            }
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

      panelQualified.hidden = false;
      if (shouldFocus) {
        const heading = panelQualified.querySelector("h3");
        if (heading) heading.focus();
      }
      if (shouldAnnounce) {
        announceStatus(
          webhookStatus === "confirmed"
            ? "Your 30-minute call request was sent to Aleksandar."
            : isUndecided
            ? bookingLive
              ? "Summary complete. You can now book a 30-minute call to pick your tier."
              : "Summary complete. Click confirm to send your 30-minute call request."
            : checkoutLive
            ? bookingLive
              ? "Summary complete. You can now continue to checkout or book a 30-minute call."
              : "Summary complete. You can now continue to checkout or request a 30-minute call."
            : bookingLive
            ? "Summary complete. You can now book a 30-minute call or request your checkout link."
            : "Summary complete. You can now request a 30-minute call."
        );
      }
    }

    async function handleCallRequestClick() {
      if (!lastQualifiedState || !lastQualifiedState.payload) return;
      const payload = lastQualifiedState.payload;
      const bookingLive = Boolean(
        CFG && CFG.booking && CFG.booking.live && CFG.booking.url
      );
      if (bookingLive) {
        const url = new URL(CFG.booking.url);
        url.searchParams.set("name", payload.name);
        url.searchParams.set("email", payload.email);
        url.searchParams.set("ref", payload.intakeSubmissionId);
        window.open(url.toString(), "_blank", "noopener,noreferrer");
        return;
      }

      const intakeWebhookLive = Boolean(
        CFG && CFG.intakeWebhook && CFG.intakeWebhook.live && CFG.intakeWebhook.url
      );
      if (!intakeWebhookLive) {
        const readableTier = labelForTier(payload.selectedTier);
        const lines = [
          "Hi Aleksandar,",
          "",
          "I would like to schedule a 30-minute call to discuss Xenomere coaching.",
          "",
          "Reference ID: " + payload.intakeSubmissionId,
          "Name: " + payload.name,
          "Email: " + payload.email,
          "Preferred Tier: " + readableTier + " (" + payload.currency + ")"
        ];
        window.location.href = buildMailto(
          "30-Min Call Request - " + payload.name + " (" + readableTier + ")",
          lines.join("\n")
        );
        return;
      }

      if (
        lastQualifiedState.webhookStatus === "pending" ||
        lastQualifiedState.webhookStatus === "confirmed"
      ) {
        return;
      }

      const expectedSubmissionId = payload.intakeSubmissionId;
      const updateStatus = (nextStatus, extra) => {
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
            Object.assign(
              {
                focus: false,
                announce: nextStatus === "confirmed" || nextStatus === "unconfirmed",
                webhookStatus: nextStatus
              },
              extra || {}
            )
          );
        }
      };

      updateStatus("pending");

      // Strictly Art. 6(1)(b) fields only; Q3 health friction answers never leave the browser.
      const wireBody = {
        intakeSubmissionId: payload.intakeSubmissionId,
        name: payload.name,
        email: payload.email,
        selectedTier: payload.selectedTier,
        currency: payload.currency === "EUR" ? "EUR" : "USD",
        goalLabel: payload.goalLabel || "",
        historyLabel: payload.historyLabel || ""
      };

      try {
        const res = await fetch(CFG.intakeWebhook.url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Idempotency-Key": payload.intakeSubmissionId
          },
          body: JSON.stringify(wireBody)
        });
        const data = await res.json().catch(() => null);
        if (
          res &&
          res.ok &&
          data &&
          data.ok === true &&
          (!data.intakeSubmissionId ||
            data.intakeSubmissionId === expectedSubmissionId)
        ) {
          updateStatus("confirmed", {
            visitorReceiptSent: Boolean(data.visitorReceiptSent)
          });
        } else {
          updateStatus("unconfirmed", {
            webhookError:
              (data && typeof data.error === "string" && data.error) ||
              "Could not send your call request right now."
          });
        }
      } catch (_) {
        updateStatus("unconfirmed", {
          webhookError: "Network error while sending your call request."
        });
      }
    }

    onCurrencyChangeHook = (nextCurrency) => {
      if (currentStep === totalSteps - 1) {
        syncStep4Context();
      }
      syncCurrencyField();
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
            webhookStatus: lastQualifiedState.webhookStatus || "idle",
            webhookError: lastQualifiedState.webhookError || "",
            visitorReceiptSent: Boolean(lastQualifiedState.visitorReceiptSent)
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
      fastTrackMode = true;
      userPickedTierManually = true;
      clearError();

      const outcomeVisible = Boolean(
        (panelQualified && !panelQualified.hidden) ||
          (panelTiming && !panelTiming.hidden)
      );
      if (outcomeVisible) {
        lastQualifiedState = null;
        hideAllOutcomes();
        formWrap.hidden = false;
      }
      renderStep(totalSteps - 1, false);
      if (nameInput) {
        window.setTimeout(() => {
          nameInput.focus({ preventScroll: true });
        }, 120);
      }
    };

    resetIntakeFlowHook = () => {
      if (!fastTrackMode) return;
      fastTrackMode = false;
      userPickedTierManually = false;
      lastQualifiedState = null;
      hideAllOutcomes();
      formWrap.hidden = false;
      renderStep(0, false);
    };

    if (fastTrackQuizBtn) {
      fastTrackQuizBtn.addEventListener("click", () => {
        const checked = form.querySelector('input[name="commitment_tier"]:checked');
        const cameFromPrivate = Boolean(checked && checked.value === "PRIVATE");
        if (cameFromPrivate) {
          const videoBox = document.getElementById("fric-video");
          const noneBox = document.getElementById("fric-none");
          if (videoBox) videoBox.checked = true;
          if (noneBox) noneBox.checked = false;
        }
        fastTrackMode = false;
        userPickedTierManually = false;
        renderStep(0, true);
      });
    }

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
        userPickedTierManually = true;
        syncStep4Context();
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

      const startCheckIdx = fastTrackMode ? totalSteps - 1 : 0;
      for (let i = startCheckIdx; i < totalSteps; i += 1) {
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

      const activeTierCfg =
        CFG && CFG.tiers && CFG.tiers[commitVal] ? CFG.tiers[commitVal] : null;
      // Strictly non-Art. 9 fields; Q3 health friction answers stay exclusively inside this browser tab.
      const sanitizedPayload = {
        intakeSubmissionId: makeId("xno"),
        submittedAt: new Date().toISOString(),
        status: "READY",
        name: nameInput ? nameInput.value.trim() : "",
        email: emailInput ? emailInput.value.trim().toLowerCase() : "",
        currency: currencyVal,
        selectedTier: commitVal,
        commitmentWeeks: (activeTierCfg && activeTierCfg.commitmentWeeks) || 12,
        goalLabel: fastTrackMode ? "" : labelForGoal(goalChecked ? goalChecked.value : ""),
        historyLabel: fastTrackMode ? "" : labelForHistory(histChecked ? histChecked.value : "")
      };

      const localPreviewModules = deriveLocalPreviewModules(
        localFrictions,
        fastTrackMode
      );
      showQualified(sanitizedPayload, localPreviewModules);
    });

    const qualifiedBookBtn = document.getElementById("qualified-book-btn");
    if (qualifiedBookBtn) {
      qualifiedBookBtn.addEventListener("click", () => {
        handleCallRequestClick();
      });
    }

    document.querySelectorAll("[data-intake-restart]").forEach((btn) => {
      btn.addEventListener("click", () => {
        lastQualifiedState = null;
        hideAllOutcomes();
        formWrap.hidden = false;
        renderStep(fastTrackMode ? totalSteps - 1 : 0, true);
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
    initTierAvailability();
    initPortalLinks();
    initAppScreenSwitcher();
    initTierSelectLinks();
    initIntakeGate();
    initWithdrawalForm();
    initMobileStickyCta();
  });
})();
