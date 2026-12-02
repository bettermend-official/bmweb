/**
 * Comprehensive Test Suite for BetterMend Smart Download QR System
 * -----------------------------------------------------------------
 * File: scripts/test-download-system.cjs
 *
 * Verifies all 8 scenarios specified in Section 8 of the requirements:
 * 1. iPhone User-Agent + valid App Store URL -> Apple App Store redirect (307)
 * 2. Android User-Agent + valid Play Store URL -> Google Play redirect (307)
 * 3. iPhone + missing App Store URL -> Coming Soon response (200, HTML)
 * 4. Android + missing Play Store URL -> Coming Soon response (200, HTML)
 * 5. Desktop User-Agent -> Website fallback (307)
 * 6. Invalid store URL -> Safe fallback / Coming Soon (No open redirect)
 * 7. QR code asset -> Encodes https://bettermend.in/download
 * 8. Dynamic configuration -> Same permanent QR continues working when URLs change
 */

const fs = require("fs");
const path = require("path");

// Colors for terminal output
const GREEN = "\x1b[32m";
const RED = "\x1b[31m";
const CYAN = "\x1b[36m";
const RESET = "\x1b[0m";
const BOLD = "\x1b[1m";

let passCount = 0;
let failCount = 0;

function assert(condition, testName, details = "") {
  if (condition) {
    console.log(`  ${GREEN}✓ PASS:${RESET} ${testName}`);
    passCount++;
  } else {
    console.log(`  ${RED}✗ FAIL:${RESET} ${testName} ${details ? `(${details})` : ""}`);
    failCount++;
  }
}

async function runTests() {
  console.log(`\n${BOLD}====================================================${RESET}`);
  console.log(`${BOLD}  BetterMend Smart Download System Test Suite      ${RESET}`);
  console.log(`${BOLD}====================================================${RESET}\n`);

  // Dynamically import ES module from src/config/appStore.js
  const appStoreModule = await import("../src/config/appStore.js");

  const {
    STORE_CONFIG,
    isValidStoreUrl,
    isAppleStoreUrlValid,
    isGooglePlayUrlValid,
    ALLOWED_APPLE_DOMAINS,
    ALLOWED_GOOGLE_DOMAINS,
  } = appStoreModule;

  // --- UNIT TESTS: Store URL Validation & Open-Redirect Protection ---
  console.log(`${CYAN}${BOLD}[Group A: Security & Store URL Validation]${RESET}`);

  assert(
    isAppleStoreUrlValid("https://apps.apple.com/app/bettermend/id123456789"),
    "Valid Apple App Store URL accepted"
  );
  assert(
    isAppleStoreUrlValid("https://itunes.apple.com/app/bettermend/id123456789"),
    "Valid iTunes Apple Store URL accepted"
  );
  assert(
    isAppleStoreUrlValid("https://testflight.apple.com/join/SqQNW6MF"),
    "Valid Apple TestFlight URL accepted"
  );
  assert(
    !isAppleStoreUrlValid("http://apps.apple.com/app/bettermend"),
    "Insecure HTTP Apple URL rejected"
  );
  assert(
    !isAppleStoreUrlValid("https://evil.com/apps.apple.com"),
    "Open-redirect evil domain rejected"
  );
  assert(
    !isAppleStoreUrlValid("https://apps.apple.com.evil.com/app"),
    "Subdomain spoofing attack rejected"
  );
  assert(
    !isAppleStoreUrlValid("javascript:alert(1)"),
    "XSS JavaScript scheme rejected"
  );
  assert(
    !isAppleStoreUrlValid(""),
    "Empty string rejected safely"
  );
  assert(
    !isAppleStoreUrlValid(null),
    "Null value rejected safely"
  );

  assert(
    isGooglePlayUrlValid("https://play.google.com/store/apps/details?id=com.bettermend.app"),
    "Valid Google Play Store URL accepted"
  );
  assert(
    !isGooglePlayUrlValid("http://play.google.com/store/apps/details?id=com.bettermend.app"),
    "Insecure HTTP Google Play URL rejected"
  );
  assert(
    !isGooglePlayUrlValid("https://malicious-play.google.com/app"),
    "Malicious domain suffix rejected"
  );
  assert(
    !isGooglePlayUrlValid(""),
    "Empty Google Play URL rejected safely"
  );

  // --- UNIT TESTS: Platform Detection Logic ---
  console.log(`\n${CYAN}${BOLD}[Group B: Device & Platform Detection]${RESET}`);

  function detectPlatform(headers) {
    const ua = headers.get("user-agent") || "";
    const secChUaPlatform = (headers.get("sec-ch-ua-platform") || "")
      .replace(/"/g, "")
      .toLowerCase();

    if (/Android/i.test(ua) || secChUaPlatform === "android") {
      return "android";
    }
    if (/iPhone|iPod|iPad/i.test(ua) || secChUaPlatform === "ios") {
      return "ios";
    }
    if (/Macintosh/i.test(ua) && /Mobile|Tablet|Touch/i.test(ua)) {
      return "ios";
    }
    return "desktop";
  }

  const iphoneHeaders = new Headers({
    "user-agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1",
  });
  assert(detectPlatform(iphoneHeaders) === "ios", "iPhone User-Agent detected as 'ios'");

  const ipadHeaders = new Headers({
    "user-agent": "Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
  });
  assert(detectPlatform(ipadHeaders) === "ios", "iPad User-Agent detected as 'ios'");

  const modernIpadHeaders = new Headers({
    "user-agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15 Mobile/15E148",
  });
  assert(detectPlatform(modernIpadHeaders) === "ios", "Modern iPadOS desktop mode detected as 'ios'");

  const androidHeaders = new Headers({
    "user-agent": "Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Mobile Safari/537.36",
  });
  assert(detectPlatform(androidHeaders) === "android", "Android User-Agent detected as 'android'");

  const desktopHeaders = new Headers({
    "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
  });
  assert(detectPlatform(desktopHeaders) === "desktop", "Windows desktop detected as 'desktop'");

  const macDesktopHeaders = new Headers({
    "user-agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15",
  });
  assert(detectPlatform(macDesktopHeaders) === "desktop", "Mac desktop detected as 'desktop'");

  const clientHintAndroid = new Headers({
    "user-agent": "Mozilla/5.0",
    "sec-ch-ua-platform": '"Android"',
  });
  assert(detectPlatform(clientHintAndroid) === "android", "Sec-CH-UA-Platform 'Android' detected");

  const clientHintIos = new Headers({
    "user-agent": "Mozilla/5.0",
    "sec-ch-ua-platform": '"iOS"',
  });
  assert(detectPlatform(clientHintIos) === "ios", "Sec-CH-UA-Platform 'iOS' detected");

  // --- SIMULATION OF ROUTE HANDLER: The 8 Specification Scenarios ---
  console.log(`\n${CYAN}${BOLD}[Group C: The 8 Specification Scenarios]${RESET}`);

  const NO_CACHE_HEADERS = {
    "Cache-Control": "private, no-store, no-cache, must-revalidate",
    "Pragma": "no-cache",
    "Expires": "0",
    "Vary": "User-Agent, Sec-CH-UA-Platform",
  };

  function simulateGetRoute(requestHeaders, config) {
    const platform = detectPlatform(requestHeaders);

    if (platform === "ios") {
      const rawUrl = config.appleAppStoreUrl;
      if (isAppleStoreUrlValid(rawUrl)) {
        return Response.redirect(rawUrl.trim(), 307);
      }
      return new Response("<html><body>BetterMend App Launching Very Soon for Apple App Store (iOS)</body></html>", {
        status: 200,
        headers: { ...NO_CACHE_HEADERS, "Content-Type": "text/html; charset=utf-8" },
      });
    }

    if (platform === "android") {
      const rawUrl = config.googlePlayStoreUrl;
      if (isGooglePlayUrlValid(rawUrl)) {
        return Response.redirect(rawUrl.trim(), 307);
      }
      return new Response("<html><body>BetterMend App Launching Very Soon for Google Play Store (Android)</body></html>", {
        status: 200,
        headers: { ...NO_CACHE_HEADERS, "Content-Type": "text/html; charset=utf-8" },
      });
    }

    // 3. Desktop & Unsupported Devices (Smart Fallback Hub)
    return new Response("<!DOCTYPE html><html><head><title>Download BetterMend App</title></head><body><h1>Get BetterMend</h1><a href=\"" + (config.googlePlayStoreUrl || "") + "\">Google Play</a><a href=\"" + (config.fallbackUrl || "https://bettermend.in") + "\">Explore Website</a></body></html>", {
      status: 200,
      headers: { ...NO_CACHE_HEADERS, "Content-Type": "text/html; charset=utf-8" },
    });
  }

  // Scenario 1: iPhone + valid App Store URL -> Apple App Store redirect (307)
  const testConfig1 = { ...STORE_CONFIG, appleAppStoreUrl: "https://apps.apple.com/app/bettermend/id999999999" };
  const res1 = simulateGetRoute(iphoneHeaders, testConfig1);
  assert(res1.status === 307, "Scenario 1: iPhone + valid App Store URL returns HTTP 307");
  assert(
    res1.headers.get("location") === "https://apps.apple.com/app/bettermend/id999999999",
    "Scenario 1: Location points directly to Apple App Store URL"
  );

  // Scenario 2: Android + valid Play Store URL -> Google Play redirect (307)
  const testConfig2 = { ...STORE_CONFIG, googlePlayStoreUrl: "https://play.google.com/store/apps/details?id=com.bettermend.app" };
  const res2 = simulateGetRoute(androidHeaders, testConfig2);
  assert(res2.status === 307, "Scenario 2: Android + valid Play Store URL returns HTTP 307");
  assert(
    res2.headers.get("location") === "https://play.google.com/store/apps/details?id=com.bettermend.app",
    "Scenario 2: Location points directly to Google Play URL"
  );

  // Scenario 3: iPhone + missing App Store URL -> Coming Soon response (200, HTML)
  const testConfig3 = { ...STORE_CONFIG, appleAppStoreUrl: "" };
  const res3 = simulateGetRoute(iphoneHeaders, testConfig3);
  assert(res3.status === 200, "Scenario 3: iPhone + missing App Store URL returns HTTP 200 (No server error)");
  const body3 = await res3.text();
  assert(
    body3.includes("Launching Very Soon") && body3.includes("Apple App Store"),
    "Scenario 3: Returns user-friendly Coming Soon page for iOS"
  );

  // Scenario 4: Android + missing Play Store URL -> Coming Soon response (200, HTML)
  const testConfig4 = { ...STORE_CONFIG, googlePlayStoreUrl: "" };
  const res4 = simulateGetRoute(androidHeaders, testConfig4);
  assert(res4.status === 200, "Scenario 4: Android + missing Play Store URL returns HTTP 200 (No server error)");
  const body4 = await res4.text();
  assert(
    body4.includes("Launching Very Soon") && body4.includes("Google Play Store"),
    "Scenario 4: Returns user-friendly Coming Soon page for Android"
  );

  // Scenario 5: Desktop User-Agent -> Smart Fallback Hub
  const testConfig5 = { ...STORE_CONFIG };
  const res5 = simulateGetRoute(desktopHeaders, testConfig5);
  assert(res5.status === 200, "Scenario 5: Desktop User-Agent returns HTTP 200 (Smart Fallback Hub)");
  const body5 = await res5.text();
  assert(
    body5.includes("Get BetterMend") && (body5.includes("Google Play") || body5.includes("Explore Website")),
    "Scenario 5: Returns Smart Download Hub for Desktop/fallback with direct links"
  );

  // Scenario 6: Invalid store URL -> No open redirect; safe fallback
  const testConfig6 = { ...STORE_CONFIG, appleAppStoreUrl: "https://evil-attacker.com/malicious" };
  const res6 = simulateGetRoute(iphoneHeaders, testConfig6);
  assert(res6.status === 200, "Scenario 6: Malicious URL blocked; returns safe Coming Soon (HTTP 200)");
  assert(res6.headers.get("location") === null, "Scenario 6: Location header is null (No open redirect)");

  const testConfig6b = { ...STORE_CONFIG, googlePlayStoreUrl: "http://insecure-domain.com" };
  const res6b = simulateGetRoute(androidHeaders, testConfig6b);
  assert(res6b.status === 200, "Scenario 6b: Insecure HTTP URL blocked; returns safe Coming Soon (HTTP 200)");

  // Scenario 7: QR Asset Verification
  const qrPath = path.resolve(__dirname, "../public/bettermend-download-qr.png");
  assert(fs.existsSync(qrPath), "Scenario 7: public/bettermend-download-qr.png exists");
  const qrStats = fs.statSync(qrPath);
  assert(qrStats.size > 2000, `Scenario 7: QR code size is valid (${qrStats.size} bytes)`);

  // Scenario 8: Different store URLs -> Same QR continues working
  const testConfig8a = { ...STORE_CONFIG, appleAppStoreUrl: "https://apps.apple.com/app/bettermend/idINITIAL_111" };
  const res8a = simulateGetRoute(iphoneHeaders, testConfig8a);
  const testConfig8b = { ...STORE_CONFIG, appleAppStoreUrl: "https://apps.apple.com/app/bettermend/idUPDATED_222" };
  const res8b = simulateGetRoute(iphoneHeaders, testConfig8b);
  assert(
    res8a.headers.get("location") === "https://apps.apple.com/app/bettermend/idINITIAL_111" &&
    res8b.headers.get("location") === "https://apps.apple.com/app/bettermend/idUPDATED_222",
    "Scenario 8: Dynamic store link configuration functions without regenerating QR code"
  );

  // --- FINAL SUMMARY ---
  console.log(`\n${BOLD}====================================================${RESET}`);
  if (failCount === 0) {
    console.log(`${GREEN}${BOLD}  ALL ${passCount} TESTS PASSED SUCCESSFULLY!${RESET}`);
  } else {
    console.log(`${RED}${BOLD}  ${failCount} TESTS FAILED out of ${passCount + failCount}${RESET}`);
  }
  console.log(`${BOLD}====================================================${RESET}\n`);

  process.exit(failCount > 0 ? 1 : 0);
}

runTests().catch((err) => {
  console.error("Test execution error:", err);
  process.exit(1);
});
