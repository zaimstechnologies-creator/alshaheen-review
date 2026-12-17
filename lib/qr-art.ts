import QRCode from "qrcode";

const INK = "#020617";
const SIGNAL = "#DC2626";
const QUIET = 4; // modules of white margin, as the QR spec requires

type Geometry = {
  count: number; // modules per side, including quiet zone
  dots: [number, number][];
  finders: [number, number][];
  logoBox: { x: number; y: number; w: number; h: number };
};

/** Lays out the code with error correction H (30%) so the centre logo can't break scanning. */
function buildGeometry(url: string): Geometry {
  const qr = QRCode.create(url, { errorCorrectionLevel: "H" });
  const n = qr.modules.size;
  const count = n + QUIET * 2;
  // Logo plate: wide, to fit the horizontal logo. ~6% of the code's area, well under H's budget.
  const lw = Math.round(n * 0.4) | 1;
  const lh = Math.round(n * 0.17) | 1;
  const lx = Math.floor((n - lw) / 2);
  const ly = Math.floor((n - lh) / 2);
  const inFinder = (r: number, c: number) =>
    (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7);
  const inLogo = (r: number, c: number) => r >= ly && r < ly + lh && c >= lx && c < lx + lw;

  const dots: [number, number][] = [];
  for (let r = 0; r < n; r++)
    for (let c = 0; c < n; c++)
      if (qr.modules.get(r, c) && !inFinder(r, c) && !inLogo(r, c)) dots.push([c + QUIET, r + QUIET]);

  return {
    count,
    dots,
    finders: [
      [QUIET, QUIET],
      [QUIET + n - 7, QUIET],
      [QUIET, QUIET + n - 7],
    ],
    logoBox: { x: lx + QUIET, y: ly + QUIET, w: lw, h: lh },
  };
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

function drawQr(ctx: CanvasRenderingContext2D, g: Geometry, logo: HTMLImageElement, x: number, y: number, size: number) {
  const m = size / g.count;
  ctx.fillStyle = "#fff";
  ctx.fillRect(x, y, size, size);

  ctx.fillStyle = INK;
  for (const [c, r] of g.dots) roundRect(ctx, x + c * m, y + r * m, m, m, m * 0.32);

  for (const [c, r] of g.finders) {
    ctx.fillStyle = INK;
    roundRect(ctx, x + c * m, y + r * m, 7 * m, 7 * m, m * 2);
    ctx.fillStyle = "#fff";
    roundRect(ctx, x + (c + 1) * m, y + (r + 1) * m, 5 * m, 5 * m, m * 1.4);
    ctx.fillStyle = SIGNAL;
    roundRect(ctx, x + (c + 2) * m, y + (r + 2) * m, 3 * m, 3 * m, m * 0.9);
  }

  const b = g.logoBox;
  const pad = m * 0.5;
  const bw = b.w * m - pad * 2;
  const bh = b.h * m - pad * 2;
  const scale = Math.min(bw / logo.naturalWidth, bh / logo.naturalHeight);
  const w = logo.naturalWidth * scale;
  const h = logo.naturalHeight * scale;
  ctx.drawImage(logo, x + b.x * m + (b.w * m - w) / 2, y + b.y * m + (b.h * m - h) / 2, w, h);
}

function buildSvg(g: Geometry, logoDataUrl: string, logoRatio: number) {
  const m = 10;
  const s = g.count * m;
  const rr = (x: number, y: number, w: number, h: number, r: number, fill: string) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
  const parts = [`<rect width="${s}" height="${s}" fill="#fff"/>`];
  parts.push(`<g fill="${INK}">${g.dots.map(([c, r]) => `<rect x="${c * m}" y="${r * m}" width="${m}" height="${m}" rx="${m * 0.32}"/>`).join("")}</g>`);
  for (const [c, r] of g.finders) {
    parts.push(rr(c * m, r * m, 7 * m, 7 * m, m * 2, INK));
    parts.push(rr((c + 1) * m, (r + 1) * m, 5 * m, 5 * m, m * 1.4, "#fff"));
    parts.push(rr((c + 2) * m, (r + 2) * m, 3 * m, 3 * m, m * 0.9, SIGNAL));
  }
  const b = g.logoBox;
  const bw = (b.w - 1) * m;
  const bh = (b.h - 1) * m;
  const w = Math.min(bw, bh * logoRatio);
  const h = w / logoRatio;
  parts.push(
    `<image href="${logoDataUrl}" x="${b.x * m + (b.w * m - w) / 2}" y="${b.y * m + (b.h * m - h) / 2}" width="${w}" height="${h}"/>`,
  );
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${s} ${s}" width="${s}" height="${s}">${parts.join("")}</svg>`;
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export function download(href: string, name: string) {
  const a = document.createElement("a");
  a.href = href;
  a.download = name;
  a.click();
}

function drawCard(g: Geometry, logo: HTMLImageElement, font: string) {
  // A6 at 300 dpi: fits a counter stand or table tent.
  const W = 1240;
  const H = 1748;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, W, H);

  const lw = 520;
  const lh = (logo.naturalHeight / logo.naturalWidth) * lw;
  ctx.drawImage(logo, (W - lw) / 2, 110, lw, lh);

  ctx.fillStyle = INK;
  ctx.textAlign = "center";
  ctx.font = `800 118px ${font}`;
  ctx.letterSpacing = "-4px";
  ctx.fillText("HOW DID", W / 2, 470);
  ctx.fillText("WE DO?", W / 2, 586);

  ctx.letterSpacing = "0px";
  ctx.fillStyle = "#475569";
  ctx.font = `500 42px ${font}`;
  ctx.fillText("Scan to leave a Google review.", W / 2, 668);
  ctx.fillText("Tap three answers, we write it for you.", W / 2, 722);

  const qs = 760;
  const qx = (W - qs) / 2;
  const qy = 800;
  ctx.fillStyle = SIGNAL;
  roundRect(ctx, qx - 22, qy - 22, qs + 44, qs + 44, 56);
  ctx.fillStyle = "#fff";
  roundRect(ctx, qx - 12, qy - 12, qs + 24, qs + 24, 46);
  drawQr(ctx, g, logo, qx, qy, qs);

  ctx.fillStyle = INK;
  ctx.fillRect(0, H - 120, W, 120);
  ctx.fillStyle = "#fff";
  ctx.font = `600 34px ${font}`;
  ctx.fillText("Main Bedian Road, DHA Phase 6, Lahore", W / 2, H - 48);

  return canvas;
}

/** Draws every downloadable asset for a URL: the QR as PNG and SVG, and the A6 counter card. */
export async function renderQrAssets(url: string) {
  const logo = await loadImage("/logo.png");
  await document.fonts.ready;
  const font = getComputedStyle(document.body).fontFamily;
  const g = buildGeometry(url);

  const qr = document.createElement("canvas");
  qr.width = qr.height = 2400;
  drawQr(qr.getContext("2d")!, g, logo, 0, 0, 2400);

  const logoCanvas = document.createElement("canvas");
  logoCanvas.width = logo.naturalWidth;
  logoCanvas.height = logo.naturalHeight;
  logoCanvas.getContext("2d")!.drawImage(logo, 0, 0);
  const svg = buildSvg(g, logoCanvas.toDataURL("image/png"), logo.naturalWidth / logo.naturalHeight);

  return {
    qrPng: qr.toDataURL("image/png"),
    cardPng: drawCard(g, logo, font).toDataURL("image/png"),
    svgUrl: URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" })),
  };
}
