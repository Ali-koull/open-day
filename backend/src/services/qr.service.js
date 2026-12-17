const QRCode = require("qrcode");
const env = require("../config/env");

function buildTarget() {
  const base = env.PUBLIC_PORTAL_URL.replace(/\/$/, "");
  return `${base}/?src=qr`;
}

async function generateQr({ format = "png", size = 512 } = {}) {
  const target = buildTarget();
  const width = Math.min(2048, Math.max(128, Number(size) || 512));
  if (format === "svg") {
    const svg = await QRCode.toString(target, {
      type: "svg",
      width,
      margin: 4,
      errorCorrectionLevel: "M",
    });
    return { target, contentType: "image/svg+xml", buffer: Buffer.from(svg) };
  }
  const buffer = await QRCode.toBuffer(target, {
    type: "png",
    width,
    margin: 4,
    errorCorrectionLevel: "M",
  });
  return { target, contentType: "image/png", buffer };
}

module.exports = { generateQr, buildTarget };
