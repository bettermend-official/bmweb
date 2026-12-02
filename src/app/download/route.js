import { NextResponse } from "next/server";
import {
  STORE_CONFIG,
  isAppleStoreUrlValid,
  isGooglePlayUrlValid,
} from "@/config/appStore";

// Force dynamic evaluation on every request (never statically cache device redirects)
export const dynamic = "force-dynamic";

/**
 * Security & Caching Headers
 * - private, no-store, no-cache: Prevents Cloudflare edge and browser caching of device-specific redirects
 * - Vary: Instructs any intermediate caches that responses vary based on User-Agent and Client Hints
 */
const NO_CACHE_HEADERS = {
  "Cache-Control": "private, no-store, no-cache, must-revalidate",
  "Pragma": "no-cache",
  "Expires": "0",
  "Vary": "User-Agent, Sec-CH-UA-Platform",
};

/**
 * Server-side platform detection using User-Agent and modern Client Hints
 * @param {Headers} headers
 * @returns {'ios' | 'android' | 'desktop'}
 */
export function detectPlatform(headers) {
  const ua = headers.get("user-agent") || "";
  const secChUaPlatform = (headers.get("sec-ch-ua-platform") || "")
    .replace(/"/g, "")
    .toLowerCase();

  // 1. Android Detection (User-Agent, Client Hint, WebViews, or Linux Mobile)
  if (
    /Android/i.test(ua) ||
    secChUaPlatform === "android" ||
    (/Linux/i.test(ua) && /Mobile/i.test(ua)) ||
    /Dalvik|okhttp/i.test(ua)
  ) {
    return "android";
  }

  // 2. iOS Detection (iPhone, iPod, iPad)
  if (/iPhone|iPod|iPad/i.test(ua) || secChUaPlatform === "ios") {
    return "ios";
  }

  // 3. Modern iPad on iPadOS (Safari sends Macintosh in desktop mode)
  // When an iPad requests desktop site, Safari may identify as Macintosh with touch capability
  if (/Macintosh/i.test(ua) && /Mobile|Tablet|Touch/i.test(ua)) {
    return "ios";
  }

  return "desktop";
}

/**
 * Generate a clean, responsive, branded "Coming Soon" HTML response
 * @param {'ios' | 'android'} platform
 * @param {string} fallbackUrl
 * @returns {Response}
 */
function renderComingSoonResponse(platform, fallbackUrl) {
  const isIos = platform === "ios";
  const storeName = isIos ? "Apple App Store" : "Google Play Store";
  const platformName = isIos ? "iOS" : "Android";
  const iconSvg = isIos
    ? `<svg width="40" height="40" viewBox="0 0 24 24" fill="currentColor"><path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.37c.62-.75 1.04-1.8 1.01-2.87-.9.04-2 .6-2.65 1.35-.58.65-1.09 1.73-1.02 2.76.99.08 2.04-.49 2.66-1.24z"/></svg>`
    : `<svg width="40" height="40" viewBox="0 0 24 24" fill="currentColor"><path d="M3.609 1.814L13.792 12 3.61 22.186a2.38 2.38 0 0 1-.22-.303c-.244-.403-.39-.906-.39-1.483V3.6a2.64 2.64 0 0 1 .609-1.786zm11.604 11.607l2.257 2.258-12.01 6.842 9.753-9.1zm0-2.842l-9.753-9.1 12.01 6.842-2.257 2.258zm1.42 1.421l3.529-2.01a1.99 1.99 0 0 1 1.988 0c.61.352.99.992.99 1.7v.6c0 .708-.38 1.348-.99 1.7l-3.529-2.01.012.02z"/></svg>`;

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <meta name="robots" content="noindex, nofollow" />
  <title>BetterMend App – Coming Soon for ${platformName}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background-color: #030C54;
      color: #ffffff;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 24px;
      text-align: center;
    }
    .card {
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(255, 255, 255, 0.14);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      border-radius: 28px;
      padding: 40px 28px;
      max-width: 440px;
      width: 100%;
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
    }
    .badge {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      background: rgba(16, 185, 129, 0.15);
      border: 1px solid rgba(16, 185, 129, 0.35);
      color: #10b981;
      padding: 6px 16px;
      border-radius: 9999px;
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      margin-bottom: 24px;
    }
    .badge-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: #10b981;
      animation: pulse 2s infinite;
    }
    @keyframes pulse {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.4; transform: scale(0.85); }
    }
    .icon-wrap {
      width: 72px;
      height: 72px;
      margin: 0 auto 20px;
      border-radius: 20px;
      background: rgba(255, 255, 255, 0.1);
      display: flex;
      align-items: center;
      justify-content: center;
      color: #ffffff;
    }
    h1 {
      font-size: 26px;
      font-weight: 900;
      letter-spacing: -0.02em;
      margin-bottom: 12px;
      line-height: 1.2;
    }
    .subtitle {
      font-size: 13px;
      color: rgba(255, 255, 255, 0.8);
      line-height: 1.6;
      margin-bottom: 28px;
    }
    .btn {
      display: inline-block;
      width: 100%;
      background: #ffffff;
      color: #030C54;
      padding: 14px 24px;
      border-radius: 9999px;
      font-size: 13px;
      font-weight: 800;
      text-decoration: none;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      transition: all 0.2s ease;
      box-shadow: 0 4px 14px rgba(0, 0, 0, 0.25);
    }
    .btn:hover {
      background: #f1f5f9;
      transform: translateY(-1px);
    }
    .footer {
      margin-top: 24px;
      font-size: 11px;
      color: rgba(255, 255, 255, 0.5);
    }
    .footer a {
      color: rgba(255, 255, 255, 0.7);
      text-decoration: underline;
    }
  </style>
</head>
<body>
  <div class="card">
    <div class="badge">
      <span class="badge-dot"></span>
      <span>${storeName} • ${platformName}</span>
    </div>
    <div class="icon-wrap">
      ${iconSvg}
    </div>
    <h1>Launching Very Soon</h1>
    <p class="subtitle">
      The BetterMend ${platformName} App is currently under final review and will be available on the ${storeName} shortly.
    </p>
    <a href="${fallbackUrl}" class="btn">Explore BetterMend Website</a>
    <div class="footer">
      Questions? Reach us at <a href="mailto:support@bettermend.in">support@bettermend.in</a>
    </div>
  </div>
</body>
</html>`;

  return new Response(html, {
    status: 200,
    headers: {
      ...NO_CACHE_HEADERS,
      "Content-Type": "text/html; charset=utf-8",
    },
  });
}

/**
 * Generate a smart fallback landing page for desktop and desktop-mode devices
 * - Includes instant client-side touchscreen detection to auto-redirect mobile devices in desktop mode
 * - Provides direct Google Play and App Store buttons, QR code, and website link
 * @param {object} config
 * @returns {Response}
 */
function renderDesktopFallbackResponse(config) {
  const playUrl = isGooglePlayUrlValid(config.googlePlayStoreUrl)
    ? config.googlePlayStoreUrl
    : "";
  const appleUrl = isAppleStoreUrlValid(config.appleAppStoreUrl)
    ? config.appleAppStoreUrl
    : "";
  const fallbackUrl = config.fallbackUrl || "https://bettermend.in";

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <title>Download BetterMend App</title>
  <script>
    // Smart Client-Side Auto-Redirect for Mobile Devices in Desktop Mode
    (function() {
      try {
        var isTouchMobile = navigator.maxTouchPoints > 0 && (window.screen.width < 1024 || window.screen.height < 1024);
        var isAndroidPlatform = (navigator.userAgentData && navigator.userAgentData.platform === 'Android') || /Android|Linux arm|Linux aarch64/i.test(navigator.userAgent);
        var isIosPlatform = /iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/i.test(navigator.userAgent));

        var playUrl = "${playUrl}";
        var appleUrl = "${appleUrl}";

        if (isIosPlatform && appleUrl) {
          window.location.replace(appleUrl);
        } else if ((isAndroidPlatform || isTouchMobile) && playUrl) {
          window.location.replace(playUrl);
        }
      } catch (e) {}
    })();
  </script>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: radial-gradient(circle at 50% 20%, #081363 0%, #030C54 60%, #020730 100%);
      color: #ffffff;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 24px;
      text-align: center;
    }
    .container {
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.12);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      border-radius: 32px;
      padding: 40px 28px;
      max-width: 460px;
      width: 100%;
      box-shadow: 0 30px 60px -15px rgba(0, 0, 0, 0.6);
    }
    .brand-pill {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      background: rgba(16, 185, 129, 0.15);
      border: 1px solid rgba(16, 185, 129, 0.35);
      color: #10b981;
      padding: 6px 16px;
      border-radius: 9999px;
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      margin-bottom: 20px;
    }
    h1 {
      font-size: 26px;
      font-weight: 900;
      letter-spacing: -0.02em;
      margin-bottom: 12px;
      line-height: 1.2;
    }
    .description {
      font-size: 13px;
      color: rgba(255, 255, 255, 0.8);
      line-height: 1.6;
      margin-bottom: 24px;
    }
    .store-buttons {
      display: flex;
      flex-direction: column;
      gap: 12px;
      margin-bottom: 24px;
    }
    .store-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 14px;
      background: #000000;
      color: #ffffff;
      border: 1px solid rgba(255, 255, 255, 0.25);
      padding: 14px 24px;
      border-radius: 16px;
      text-decoration: none;
      transition: all 0.2s ease;
      box-shadow: 0 4px 14px rgba(0, 0, 0, 0.3);
    }
    .store-btn:hover {
      background: #111111;
      border-color: rgba(255, 255, 255, 0.5);
      transform: translateY(-2px);
    }
    .store-btn-text {
      text-align: left;
      line-height: 1.2;
    }
    .store-btn-text small {
      display: block;
      font-size: 10px;
      color: rgba(255, 255, 255, 0.7);
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .store-btn-text strong {
      font-size: 15px;
      font-weight: 800;
    }
    .store-btn-disabled {
      opacity: 0.6;
      cursor: default;
    }
    .qr-box {
      background: #ffffff;
      padding: 12px;
      border-radius: 18px;
      display: inline-block;
      margin: 0 auto 12px;
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.3);
    }
    .qr-box img {
      display: block;
      width: 120px;
      height: 120px;
    }
    .qr-label {
      font-size: 11px;
      color: rgba(255, 255, 255, 0.75);
      margin-bottom: 20px;
    }
    .web-link {
      display: inline-block;
      color: rgba(255, 255, 255, 0.85);
      font-size: 12px;
      font-weight: 700;
      text-decoration: none;
      padding: 10px 20px;
      border-radius: 9999px;
      border: 1px solid rgba(255, 255, 255, 0.2);
      transition: all 0.2s;
    }
    .web-link:hover {
      background: rgba(255, 255, 255, 0.1);
      color: #ffffff;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="brand-pill">
      <span>Official Mobile App</span>
    </div>
    <h1>Get BetterMend</h1>
    <p class="description">
      Hyper-local multi-vendor shopping, quick deliveries, and trusted local services.
    </p>

    <div class="store-buttons">
      ${playUrl ? `
      <a href="${playUrl}" class="store-btn" target="_blank" rel="noopener noreferrer">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><path d="M3.609 1.814L13.792 12 3.61 22.186a2.38 2.38 0 0 1-.22-.303c-.244-.403-.39-.906-.39-1.483V3.6a2.64 2.64 0 0 1 .609-1.786zm11.604 11.607l2.257 2.258-12.01 6.842 9.753-9.1zm0-2.842l-9.753-9.1 12.01 6.842-2.257 2.258zm1.42 1.421l3.529-2.01a1.99 1.99 0 0 1 1.988 0c.61.352.99.992.99 1.7v.6c0 .708-.38 1.348-.99 1.7l-3.529-2.01.012.02z"/></svg>
        <div class="store-btn-text">
          <small>GET IT ON</small>
          <strong>Google Play</strong>
        </div>
      </a>
      ` : `
      <div class="store-btn store-btn-disabled">
        <div class="store-btn-text">
          <small>Google Play</small>
          <strong>Coming Soon</strong>
        </div>
      </div>
      `}

      ${appleUrl ? `
      <a href="${appleUrl}" class="store-btn" target="_blank" rel="noopener noreferrer">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.37c.62-.75 1.04-1.8 1.01-2.87-.9.04-2 .6-2.65 1.35-.58.65-1.09 1.73-1.02 2.76.99.08 2.04-.49 2.66-1.24z"/></svg>
        <div class="store-btn-text">
          <small>Download on the</small>
          <strong>App Store</strong>
        </div>
      </a>
      ` : `
      <div class="store-btn store-btn-disabled">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.37c.62-.75 1.04-1.8 1.01-2.87-.9.04-2 .6-2.65 1.35-.58.65-1.09 1.73-1.02 2.76.99.08 2.04-.49 2.66-1.24z"/></svg>
        <div class="store-btn-text">
          <small>Apple App Store</small>
          <strong>Launching Very Soon</strong>
        </div>
      </div>
      `}
    </div>

    <div class="qr-box">
      <img src="/bettermend-download-qr.png" alt="BetterMend Download QR" />
    </div>
    <p class="qr-label">Scan with your mobile phone to download</p>

    <div>
      <a href="${fallbackUrl}" class="web-link">Explore Website Homepage</a>
    </div>
  </div>
</body>
</html>`;

  return new Response(html, {
    status: 200,
    headers: {
      ...NO_CACHE_HEADERS,
      "Content-Type": "text/html; charset=utf-8",
    },
  });
}

/**
 * GET /download
 * Permanent Smart App Download QR Endpoint
 */
export async function GET(request) {
  const headers = request.headers;
  const platform = detectPlatform(headers);

  // 1. iOS Route (iPhone, iPod, iPad)
  if (platform === "ios") {
    const rawUrl = STORE_CONFIG.appleAppStoreUrl;
    if (isAppleStoreUrlValid(rawUrl)) {
      return NextResponse.redirect(rawUrl.trim(), {
        status: 307,
        headers: NO_CACHE_HEADERS,
      });
    }
    // Safe Coming Soon fallback if URL is empty or invalid
    return renderComingSoonResponse("ios", STORE_CONFIG.fallbackUrl);
  }

  // 2. Android Route
  if (platform === "android") {
    const rawUrl = STORE_CONFIG.googlePlayStoreUrl;
    if (isGooglePlayUrlValid(rawUrl)) {
      return NextResponse.redirect(rawUrl.trim(), {
        status: 307,
        headers: NO_CACHE_HEADERS,
      });
    }
    // Safe Coming Soon fallback if URL is empty or invalid
    return renderComingSoonResponse("android", STORE_CONFIG.fallbackUrl);
  }

  // 3. Desktop & Unsupported Devices (Smart Fallback Landing Page)
  // Renders the BetterMend Download Hub with instant client-side touchscreen auto-redirect
  return renderDesktopFallbackResponse(STORE_CONFIG);
}
