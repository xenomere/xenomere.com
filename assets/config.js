/**
 * Xenomere Coaching — Public Funnel, EU Stripe Checkout & Statutory Withdrawal Config
 *
 * Replace placeholder URLs and flip `live: true` once EU Stripe Checkout Links
 * (Xenomere OÜ), Cal.com EU, and Backend public endpoints are provisioned.
 *
 * Never store Stripe secret keys or webhook signing secrets in this file.
 */
window.XENOMERE_CONFIG = Object.freeze({
  entityName: "Xenomere OÜ",
  contactEmail: "contact@xenomere.com",
  appPlatformNote: "Xenomere iOS companion app (login-only, included with active coaching)",
  defaultCurrency: "USD",

  // 15-minute fit call scheduler (Cal.com EU — EEA hosted)
  booking: {
    live: false,
    url: "https://cal.eu/xenomere/fit-call-15m",
    durationMinutes: 15
  },

  // Optional Backend intake capture endpoint (Art. 6(1)(b) fields only; zero Art. 9 health data)
  intakeWebhook: {
    live: false,
    url: "https://xenomere-beta.vixya.uk/api/public/intake"
  },

  // Statutory EU online withdrawal endpoint (Directive (EU) 2023/2673 Art. 11a)
  withdrawal: {
    live: true,
    url: "https://xenomere-beta.vixya.uk/api/public/withdrawal"
  },

  // Stripe Customer Portal (for active coaching clients managing EU/US web billing)
  stripePortal: {
    live: false,
    url: "https://billing.stripe.com/p/login/REPLACE_WITH_LIVE_PORTAL_ID"
  },

  // EU Stripe 12-week minimum Checkout Links (4 tier x currency combinations)
  tiers: {
    GUIDED: {
      code: "GUIDED",
      name: "Guided",
      badge: "Core Coaching",
      commitmentWeeks: 12,
      commitmentLabel: "12-week minimum",
      rosterCap: null,
      prices: {
        USD: {
          amount: 199,
          totalCommitment: 597,
          symbol: "$",
          formatted: "$199",
          totalCommitmentLabel: "$597",
          billingLabel: "Billed monthly ($199/mo × 3 months · $597 12-wk min · 0% VAT)",
          stripePriceIdPlaceholder: "price_eu_guided_usd_199_monthly",
          checkoutLive: false,
          checkoutUrl: "https://buy.stripe.com/REPLACE_GUIDED_USD_199"
        },
        EUR: {
          amount: 189,
          totalCommitment: 567,
          symbol: "€",
          formatted: "€189",
          totalCommitmentLabel: "€567",
          billingLabel: "Billed monthly (€189/mo × 3 months · €567 12-wk min · 0% VAT)",
          stripePriceIdPlaceholder: "price_eu_guided_eur_189_monthly",
          checkoutLive: false,
          checkoutUrl: "https://buy.stripe.com/REPLACE_GUIDED_EUR_189"
        }
      }
    },
    PRIVATE: {
      code: "PRIVATE",
      name: "Private",
      badge: "Capped · 15–20 Clients",
      commitmentWeeks: 12,
      commitmentLabel: "12-week minimum",
      rosterCap: "15–20 active clients",
      prices: {
        USD: {
          amount: 399,
          totalCommitment: 1197,
          symbol: "$",
          formatted: "$399",
          totalCommitmentLabel: "$1,197",
          billingLabel: "Billed monthly ($399/mo × 3 months · $1,197 12-wk min · 0% VAT)",
          stripePriceIdPlaceholder: "price_eu_private_usd_399_monthly",
          checkoutLive: false,
          checkoutUrl: "https://buy.stripe.com/REPLACE_PRIVATE_USD_399"
        },
        EUR: {
          amount: 379,
          totalCommitment: 1137,
          symbol: "€",
          formatted: "€379",
          totalCommitmentLabel: "€1,137",
          billingLabel: "Billed monthly (€379/mo × 3 months · €1,137 12-wk min · 0% VAT)",
          stripePriceIdPlaceholder: "price_eu_private_eur_379_monthly",
          checkoutLive: false,
          checkoutUrl: "https://buy.stripe.com/REPLACE_PRIVATE_EUR_379"
        }
      }
    }
  }
});
