/**
 * BetterMend Permanent Smart Download QR Code Generator
 * ----------------------------------------------------
 * File: scripts/generate-qr.cjs
 *
 * This script generates the single permanent high-resolution QR code
 * for BetterMend business card printing.
 *
 * QR DESTINATION:
 * https://bettermend.in/download
 *
 * SPECIFICATIONS:
 * - Format: PNG (High Resolution 1024x1024px)
 * - Error Correction Level: 'H' (High ~30% recovery, essential for print durability)
 * - Quiet-zone margin: 4 modules (ISO/IEC 18004 compliant)
 * - Contrast: 100% black on 100% white
 * - Output: public/bettermend-download-qr.png
 *
 * USAGE:
 * npm run generate:qr
 */

const QRCode = require("qrcode");
const path = require("path");
const fs = require("fs");

const PERMANENT_URL = "https://bettermend.in/download";
const OUTPUT_FILE = path.resolve(__dirname, "../public/bettermend-download-qr.png");

async function generateQRCode() {
  console.log("=================================================");
  console.log("  BetterMend Permanent Smart App QR Generator   ");
  console.log("=================================================");
  console.log(`Target URL : ${PERMANENT_URL}`);
  console.log(`Output     : ${OUTPUT_FILE}`);

  // Ensure public directory exists
  const outputDir = path.dirname(OUTPUT_FILE);
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const qrOptions = {
    errorCorrectionLevel: "H", // High: allows up to ~30% damage/obscuration without read failure
    type: "png",
    quality: 1,
    margin: 4, // 4-module quiet zone ensures standard scanners detect it reliably
    color: {
      dark: "#000000", // Solid black modules
      light: "#FFFFFF", // Solid white background
    },
    width: 1024, // 1024x1024 px for crisp 300+ DPI business card printing
  };

  try {
    await QRCode.toFile(OUTPUT_FILE, PERMANENT_URL, qrOptions);

    const stats = fs.statSync(OUTPUT_FILE);
    console.log("-------------------------------------------------");
    console.log("✓ SUCCESS: QR code generated successfully!");
    console.log(`  Dimensions       : 1024 x 1024 pixels`);
    console.log(`  File size        : ${(stats.size / 1024).toFixed(2)} KB`);
    console.log(`  Error Correction : High (Level H, 30%)`);
    console.log(`  Quiet Margin     : 4 modules`);
    console.log(`  Encoded Target   : ${PERMANENT_URL}`);
    console.log("-------------------------------------------------");
    console.log("The generated file is ready for business card printing:");
    console.log(`-> ${OUTPUT_FILE}`);
  } catch (err) {
    console.error("✗ ERROR: Failed to generate QR code:", err);
    process.exit(1);
  }
}

generateQRCode();
