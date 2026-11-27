/**
 * BetterMend Branded Stylized Smart Download QR Code Generator
 * -------------------------------------------------------------
 * File: scripts/generate-qr.cjs
 *
 * Generates the permanent high-resolution QR code matching BetterMend's
 * official flyer and business card branding:
 * - Color: BetterMend Deep Navy Blue (#030C54) on White (#FFFFFF)
 * - Corner Finder Patterns: Smooth rounded outer frame with solid circular center pupil
 * - Data Modules: Soft rounded dots with high-density precision
 * - Error Correction Level: 'H' (High ~30% recovery for print durability)
 * - Auto-Verification: Scans and decodes the generated PNG using jsQR
 *
 * OUTPUTS:
 * 1. public/bettermend-download-qr.png (1024x1024px, 300+ DPI print-ready PNG)
 * 2. public/bettermend-download-qr.svg (Lossless vector SVG for print shops & designers)
 *
 * ENCODED DESTINATION:
 * https://bettermend.in/download
 *
 * USAGE:
 * npm run generate:qr
 */

const QRCode = require("qrcode");
const sharp = require("sharp");
const path = require("path");
const fs = require("fs");
const { PNG } = require("pngjs");
const jsQR = require("jsqr");

const PERMANENT_URL = "https://bettermend.in/download";
const PNG_OUTPUT = path.resolve(__dirname, "../public/bettermend-download-qr.png");
const SVG_OUTPUT = path.resolve(__dirname, "../public/bettermend-download-qr.svg");

const TARGET_SIZE = 1024;
const NAVY_BLUE = "#030C54"; // Official BetterMend Brand Color
const WHITE = "#FFFFFF";

async function generateBrandedQRCode() {
  console.log("=======================================================");
  console.log("  BetterMend Branded Smart App Download QR Generator   ");
  console.log("=======================================================");
  console.log(`Target URL : ${PERMANENT_URL}`);
  console.log(`PNG Output : ${PNG_OUTPUT}`);
  console.log(`SVG Output : ${SVG_OUTPUT}`);

  const outputDir = path.dirname(PNG_OUTPUT);
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  // 1. Generate QR matrix with High (30%) Error Correction
  const qr = QRCode.create(PERMANENT_URL, { errorCorrectionLevel: "H" });
  const qrSize = qr.modules.size; // 33x33 for this URL
  const margin = 4; // 4-module quiet zone
  const totalModules = qrSize + margin * 2;
  const moduleSize = TARGET_SIZE / totalModules;

  // Helper: Detect if a module belongs to the 3 corner finder patterns (7x7)
  function isFinderEye(r, c) {
    if (r < 7 && c < 7) return true; // Top-Left
    if (r < 7 && c >= qrSize - 7) return true; // Top-Right
    if (r >= qrSize - 7 && c < 7) return true; // Bottom-Left
    return false;
  }

  // 2. Build Vector SVG representation
  let svgElements = [];

  // Background
  svgElements.push(
    `<rect width="${TARGET_SIZE}" height="${TARGET_SIZE}" fill="${WHITE}"/>`
  );

  // Render Corner Finder Patterns (Eyes): Rounded frame + circular pupil
  function renderFinderEye(startR, startC) {
    const x0 = (margin + startC) * moduleSize;
    const y0 = (margin + startR) * moduleSize;
    const eyeSize = 7 * moduleSize;

    // Outer rounded square frame
    const outerR = 1.3 * moduleSize;
    svgElements.push(
      `<rect x="${x0.toFixed(3)}" y="${y0.toFixed(3)}" width="${eyeSize.toFixed(3)}" height="${eyeSize.toFixed(3)}" rx="${outerR.toFixed(3)}" fill="${NAVY_BLUE}"/>`
    );

    // Inner white cutout
    const innerX = x0 + moduleSize;
    const innerY = y0 + moduleSize;
    const innerSize = 5 * moduleSize;
    const innerR = 0.7 * moduleSize;
    svgElements.push(
      `<rect x="${innerX.toFixed(3)}" y="${innerY.toFixed(3)}" width="${innerSize.toFixed(3)}" height="${innerSize.toFixed(3)}" rx="${innerR.toFixed(3)}" fill="${WHITE}"/>`
    );

    // Center circular pupil
    const centerCx = x0 + 3.5 * moduleSize;
    const centerCy = y0 + 3.5 * moduleSize;
    const centerR = 1.5 * moduleSize;
    svgElements.push(
      `<circle cx="${centerCx.toFixed(3)}" cy="${centerCy.toFixed(3)}" r="${centerR.toFixed(3)}" fill="${NAVY_BLUE}"/>`
    );
  }

  renderFinderEye(0, 0); // Top-Left
  renderFinderEye(0, qrSize - 7); // Top-Right
  renderFinderEye(qrSize - 7, 0); // Bottom-Left

  // Render Data Modules with soft rounded corners
  const dotR = 0.25 * moduleSize;
  const inset = 0.015 * moduleSize;

  for (let r = 0; r < qrSize; r++) {
    for (let c = 0; c < qrSize; c++) {
      if (isFinderEye(r, c)) continue;
      if (qr.modules.get(r, c)) {
        const x = (margin + c) * moduleSize + inset;
        const y = (margin + r) * moduleSize + inset;
        const w = moduleSize - inset * 2;
        const h = moduleSize - inset * 2;
        svgElements.push(
          `<rect x="${x.toFixed(3)}" y="${y.toFixed(3)}" width="${w.toFixed(3)}" height="${h.toFixed(3)}" rx="${dotR.toFixed(3)}" fill="${NAVY_BLUE}"/>`
        );
      }
    }
  }

  const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" width="${TARGET_SIZE}" height="${TARGET_SIZE}" viewBox="0 0 ${TARGET_SIZE} ${TARGET_SIZE}">\n${svgElements.join("\n")}\n</svg>`;

  // 3. Save SVG Vector File
  fs.writeFileSync(SVG_OUTPUT, svgContent, "utf-8");

  // 4. Render High-Resolution PNG with Sharp
  const pngBuffer = await sharp(Buffer.from(svgContent)).png().toBuffer();
  fs.writeFileSync(PNG_OUTPUT, pngBuffer);

  // 5. Verification: Scan generated PNG with jsQR
  const pngParsed = PNG.sync.read(pngBuffer);
  const scanResult = jsQR(
    new Uint8ClampedArray(pngParsed.data),
    pngParsed.width,
    pngParsed.height
  );

  console.log("-------------------------------------------------------");
  if (scanResult && scanResult.data === PERMANENT_URL) {
    console.log("✓ SUCCESS: QR code generated & verified successfully!");
    console.log(`  Decoded Target   : ${scanResult.data}`);
    console.log(`  Design Style     : BetterMend Navy (#030C54) + Rounded Eyes + Circle Pupils`);
    console.log(`  Dimensions       : ${TARGET_SIZE} x ${TARGET_SIZE} pixels`);
    console.log(`  PNG File Size    : ${(pngBuffer.length / 1024).toFixed(2)} KB`);
    console.log(`  SVG File Size    : ${(svgContent.length / 1024).toFixed(2)} KB`);
    console.log(`  PNG Path         : ${PNG_OUTPUT}`);
    console.log(`  SVG Path         : ${SVG_OUTPUT}`);
  } else {
    console.error("✗ ERROR: QR code scan test failed!");
    process.exit(1);
  }
  console.log("=======================================================");
}

generateBrandedQRCode().catch((err) => {
  console.error("Generation failed:", err);
  process.exit(1);
});
