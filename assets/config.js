/**
 * Xenomere Coaching — Public Funnel, EU Stripe Checkout & Statutory Withdrawal Config
 *
 * Live Xenomere OÜ Stripe Payment Links, Price IDs, and Customer Portal URL are wired below.
 * Keep `checkoutLive: false` and `stripePortal.live: false` until licensed Estonian/EU counsel
 * signs off and `POST /api/webhooks/stripe` is live on Hetzner.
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

  // Stripe Customer Portal (Portal A default — Months 1–3, self-cancel disabled)
  stripePortal: {
    live: false,
    url: "https://billing.stripe.com/p/login/9B68wP9y97QffIs66qbsc00"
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
          stripePriceId: "price_1Ui0N5IglUR6wfBWYBGSSrZA",
          checkoutLive: false,
          checkoutUrl: "https://buy.stripe.com/8x28wP6lX0nN67SdySbsc02"
        },
        EUR: {
          amount: 189,
          totalCommitment: 567,
          symbol: "€",
          formatted: "€189",
          totalCommitmentLabel: "€567",
          billingLabel: "Billed monthly (€189/mo × 3 months · €567 12-wk min · 0% VAT)",
          stripePriceId: "price_1Ui0MyIglUR6wfBW8ccteVrf",
          checkoutLive: false,
          checkoutUrl: "https://buy.stripe.com/00w6oHbGh7Qf3ZK52mbsc01"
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
          stripePriceId: "price_1Ui0NIIglUR6wfBWIhN6mWBH",
          checkoutLive: false,
          checkoutUrl: "https://buy.stripe.com/00w00j25H6Mb8g052mbsc04"
        },
        EUR: {
          amount: 379,
          totalCommitment: 1137,
          symbol: "€",
          formatted: "€379",
          totalCommitmentLabel: "€1,137",
          billingLabel: "Billed monthly (€379/mo × 3 months · €1,137 12-wk min · 0% VAT)",
          stripePriceId: "price_1Ui0NCIglUR6wfBWAsi0ernW",
          checkoutLive: false,
          checkoutUrl: "https://buy.stripe.com/00w00jeStdaz53OgL4bsc03"
        }
      }
    }
  }
});
