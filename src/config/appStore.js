/**
 * BetterMend Mobile App Store Configuration
 * ------------------------------------------
 * Location: src/config/appStore.js
 *
 * This configuration defines the destination store URLs for the permanent
 * smart QR code system (https://bettermend.in/download).
 *
 * HOW TO CONFIGURE WHEN APPS ARE APPROVED:
 * -----------------------------------------
 * 1. Apple App Store:
 *    Paste the official App Store URL into `appleAppStoreUrl` below, or set the
 *    environment variable `APP_STORE_URL` (or `NEXT_PUBLIC_APP_STORE_URL`).
 *    Example: "https://apps.apple.com/app/bettermend/id1234567890"
 *
 * 2. Google Play Store:
 *    Paste the official Play Store URL into `googlePlayStoreUrl` below, or set the
 *    environment variable `PLAY_STORE_URL` (or `NEXT_PUBLIC_PLAY_STORE_URL`).
 *    Example: "https://play.google.com/store/apps/details?id=com.bettermend.app"
 *
 * PRODUCTION & SECURITY NOTES:
 * ----------------------------
 * - Keep values empty ("") while applications are under review/unreleased.
 * - When empty or unset, mobile users receive a clean, responsive "Coming Soon" screen.
 * - The physical QR code points permanently to https://bettermend.in/download and
 *   NEVER needs to be re-printed when URLs are updated.
 * - Only HTTPS URLs belonging to official store domains are accepted to eliminate
 *   open-redirect vulnerabilities.
 */

export const STORE_CONFIG = {
  // Apple App Store URL (e.g., https://apps.apple.com/app/bettermend/id...)
  // Leave empty until approved by Apple
  appleAppStoreUrl:
    process.env.APP_STORE_URL ||
    process.env.NEXT_PUBLIC_APP_STORE_URL ||
    "",

  // Google Play Store URL (e.g., https://play.google.com/store/apps/details?id=...)
  // Leave empty until approved by Google
  googlePlayStoreUrl:
    process.env.PLAY_STORE_URL ||
    process.env.NEXT_PUBLIC_PLAY_STORE_URL ||
    "",

  // Fallback destination for desktop browsers and unsupported devices
  fallbackUrl:
    process.env.NEXT_PUBLIC_SITE_URL ||
    "https://bettermend.in",
};

/**
 * Allowed domains for security / open-redirect protection
 */
export const ALLOWED_APPLE_DOMAINS = [
  "apps.apple.com",
  "itunes.apple.com",
];

export const ALLOWED_GOOGLE_DOMAINS = [
  "play.google.com",
];

/**
 * Validates whether a store URL is HTTPS and belongs strictly to allowed official domains.
 * Prevents open-redirect attacks and misconfigurations.
 *
 * @param {string} urlString
 * @param {string[]} allowedDomains
 * @returns {boolean}
 */
export function isValidStoreUrl(urlString, allowedDomains) {
  if (!urlString || typeof urlString !== "string") {
    return false;
  }

  const trimmed = urlString.trim();
  if (!trimmed) {
    return false;
  }

  try {
    const parsed = new URL(trimmed);
    // Must strictly be HTTPS
    if (parsed.protocol !== "https:") {
      return false;
    }

    const hostname = parsed.hostname.toLowerCase();
    // Hostname must match exactly or be a valid subdomain of an allowed domain
    return allowedDomains.some(
      (domain) => hostname === domain || hostname.endsWith(`.${domain}`)
    );
  } catch {
    return false;
  }
}

/**
 * Validates Apple App Store URL
 * @param {string} [url]
 * @returns {boolean}
 */
export function isAppleStoreUrlValid(url = STORE_CONFIG.appleAppStoreUrl) {
  return isValidStoreUrl(url, ALLOWED_APPLE_DOMAINS);
}

/**
 * Validates Google Play Store URL
 * @param {string} [url]
 * @returns {boolean}
 */
export function isGooglePlayUrlValid(url = STORE_CONFIG.googlePlayStoreUrl) {
  return isValidStoreUrl(url, ALLOWED_GOOGLE_DOMAINS);
}
