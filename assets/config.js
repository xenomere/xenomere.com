/**
 * Xenomere Coaching - Public Funnel, EU Stripe Checkout & Statutory Withdrawal Config
 *
 * Live Xenomere OÜ Stripe Payment Links, Price IDs, and Billing Portal handoff are enabled.
 * `booking.live` and `intakeWebhook.live` remain false until those endpoints are enabled.
 *
 * Never store Stripe secret keys or webhook signing secrets in this file.
 */
window.XENOMERE_CONFIG = Object.freeze({
  entityName: "Xenomere OÜ",
  contactEmail: "contact@xenomere.com",
  appPlatformNote: "Xenomere companion app (iOS 17+ & Android, login-only, included with active coaching)",
  defaultCurrency: "USD",

  // 30-minute fit call scheduler (Cal.com EU - EEA hosted)
  booking: {
    live: false,
    url: "https://cal.eu/xenomere/fit-call-30m",
    durationMinutes: 30
  },

  // Optional Backend intake capture endpoint (Art. 6(1)(b) fields only; no Art. 9 health data)
  // Note: flipping live to true also updates the #intake-local-badge copy automatically.
  // TODO(infra): route api.xenomere.com and billing.xenomere.com via DNS + Hetzner Caddy before prod launch
  intakeWebhook: {
    live: false,
    url: "https://api.xenomere.com/api/public/intake"
  },

  // Statutory EU online withdrawal endpoint (Directive (EU) 2023/2673 Art. 11a)
  withdrawal: {
    live: true,
    url: "https://api.xenomere.com/api/public/withdrawal"
  },

  // Stripe Billing Portal handoff (routes active clients to the correct Stripe Customer Portal)
  stripePortal: {
    live: true,
    url: "https://billing.xenomere.com/billing"
  },

  // EU Stripe 3-month minimum Checkout Links (4 tier x currency combinations)
  tiers: {
    GUIDED: {
      code: "GUIDED",
      name: "Guided",
      badge: "Recommended",
      available: true,
      commitmentWeeks: 12,
      commitmentLabel: "3-month minimum",
      rosterCap: "50 total clients (12-15 Private)",
      prices: {
        USD: {
          amount: 199,
          totalCommitment: 597,
          symbol: "$",
          formatted: "$199",
          totalCommitmentLabel: "$597",
          billingLabel: "Billed monthly ($199/mo x 3 mo · $597 3-month minimum)",
          stripePriceId: "price_1Ui0N5IglUR6wfBWYBGSSrZA",
          checkoutLive: true,
          checkoutUrl: "https://buy.stripe.com/8x28wP6lX0nN67SdySbsc02"
        },
        EUR: {
          amount: 189,
          totalCommitment: 567,
          symbol: "€",
          formatted: "€189",
          totalCommitmentLabel: "€567",
          billingLabel: "Billed monthly (€189/mo x 3 mo · €567 3-month minimum)",
          stripePriceId: "price_1Ui0MyIglUR6wfBW8ccteVrf",
          checkoutLive: true,
          checkoutUrl: "https://buy.stripe.com/00w6oHbGh7Qf3ZK52mbsc01"
        }
      }
    },
    PRIVATE: {
      code: "PRIVATE",
      name: "Private",
      badge: "12-15 Private Spots",
      available: true,
      commitmentWeeks: 12,
      commitmentLabel: "3-month minimum",
      rosterCap: "12-15 Private spots (within 50 total clients)",
      prices: {
        USD: {
          amount: 399,
          totalCommitment: 1197,
          symbol: "$",
          formatted: "$399",
          totalCommitmentLabel: "$1,197",
          billingLabel: "Billed monthly ($399/mo x 3 mo · $1,197 3-month minimum)",
          stripePriceId: "price_1Ui0NIIglUR6wfBWIhN6mWBH",
          checkoutLive: true,
          checkoutUrl: "https://buy.stripe.com/00w00j25H6Mb8g052mbsc04"
        },
        EUR: {
          amount: 379,
          totalCommitment: 1137,
          symbol: "€",
          formatted: "€379",
          totalCommitmentLabel: "€1,137",
          billingLabel: "Billed monthly (€379/mo x 3 mo · €1,137 3-month minimum)",
          stripePriceId: "price_1Ui0NCIglUR6wfBWAsi0ernW",
          checkoutLive: true,
          checkoutUrl: "https://buy.stripe.com/00w00jeStdaz53OgL4bsc03"
        }
      }
    }
  }
});
