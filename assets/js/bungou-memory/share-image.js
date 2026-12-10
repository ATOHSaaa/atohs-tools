const SHARE_W = 1200;
const SHARE_H = 675;

const SHARE_COLORS = {
  bg: "#fffefa",
  text: "#0a0a37",
  muted: "rgba(10, 10, 55, 0.55)",
  border: "#0a0a37",
  cardBack: "#0a0a37",
};

const FONT =
  '"Helvetica Neue", Arial, "Hiragino Sans", "Yu Gothic UI", sans-serif';
const CENTER_X = SHARE_W / 2;

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`image: ${src}`));
    img.src = src;
  });
}

function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function truncateText(ctx, text, maxWidth) {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let trimmed = text;
  while (trimmed.length > 1 && ctx.measureText(`${trimmed}…`).width > maxWidth) {
    trimmed = trimmed.slice(0, -1);
  }
  return `${trimmed}…`;
}

function drawCardBackTile(ctx, x, y, size) {
  const h = size * (4 / 3);
  ctx.save();
  roundRect(ctx, x, y, size, h, 10);
  ctx.clip();
  ctx.fillStyle = SHARE_COLORS.cardBack;
  ctx.fillRect(x, y, size, h);
  ctx.strokeStyle = "rgba(255, 254, 250, 0.14)";
  ctx.lineWidth = 1;
  for (let ly = y + 8; ly < y + h; ly += 10) {
    ctx.beginPath();
    ctx.moveTo(x, ly);
    ctx.lineTo(x + size, ly);
    ctx.stroke();
  }
  for (let lx = x + 8; lx < x + size; lx += 10) {
    ctx.beginPath();
    ctx.moveTo(lx, y);
    ctx.lineTo(lx, y + h);
    ctx.stroke();
  }
  ctx.restore();
}

function measureHeaderHeight() {
  return 28 + 16 + 72 + 20 + 30 + 14 + 40 + 32;
}

function gridLayout(authorCount) {
  const cols = authorCount <= 6 ? authorCount : 6;
  const rows = Math.ceil(authorCount / cols);
  const gap = 16;
  const maxGridW = SHARE_W - 80;
  const portraitW = Math.min(108, Math.floor((maxGridW - gap * (cols - 1)) / cols));
  const portraitH = Math.round(portraitW * (4 / 3));
  const nameH = 44;
  const rowStride = portraitH + nameH + gap;
  const gridH = rows * rowStride - gap;
  const gridW = cols * portraitW + gap * (cols - 1);
  return { cols, rows, gap, portraitW, portraitH, nameH, rowStride, gridH, gridW };
}

/**
 * @param {{ authors: { name: string; work: string; image: string; objectPosition?: string }[]; difficultyLabel: string; moves: number; timeText: string }} opts
 */
export async function buildSoloShareImageBlob(opts) {
  const { authors, difficultyLabel, moves, timeText } = opts;
  const canvas = document.createElement("canvas");
  canvas.width = SHARE_W;
  canvas.height = SHARE_H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas");

  ctx.fillStyle = SHARE_COLORS.bg;
  ctx.fillRect(0, 0, SHARE_W, SHARE_H);

  const layout = gridLayout(authors.length);
  const headerH = measureHeaderHeight();
  const blockH = headerH + layout.gridH;
  let y = Math.max(48, Math.floor((SHARE_H - blockH) / 2));

  ctx.textAlign = "center";
  ctx.textBaseline = "top";

  ctx.fillStyle = SHARE_COLORS.muted;
  ctx.font = `700 28px ${FONT}`;
  ctx.fillText("文豪神経衰弱", CENTER_X, y);
  y += 44;

  ctx.fillStyle = SHARE_COLORS.text;
  ctx.font = `800 72px ${FONT}`;
  ctx.fillText("クリア🎉", CENTER_X, y);
  y += 88;

  ctx.font = `600 30px ${FONT}`;
  ctx.fillStyle = SHARE_COLORS.muted;
  ctx.fillText("ひとりプレイ", CENTER_X, y);
  y += 46;

  ctx.fillStyle = SHARE_COLORS.text;
  ctx.font = "800 40px ui-monospace, SFMono-Regular, Menlo, monospace";
  const stats = `${difficultyLabel} · ${moves}手 · ${timeText}`;
  ctx.fillText(stats, CENTER_X, y);
  y += 56;

  const images = await Promise.all(authors.map((a) => loadImage(a.image).catch(() => null)));

  const { cols, rows, gap, portraitW, portraitH, rowStride } = layout;

  for (let i = 0; i < authors.length; i += 1) {
    const row = Math.floor(i / cols);
    const col = i % cols;
    const countInRow = row === rows - 1 ? authors.length - row * cols : cols;
    const rowW = countInRow * portraitW + gap * (countInRow - 1);
    const rowStartX = (SHARE_W - rowW) / 2;
    const x = rowStartX + col * (portraitW + gap);
    const py = y + row * rowStride;

    const img = images[i];
    if (img) {
      ctx.save();
      roundRect(ctx, x, py, portraitW, portraitH, 8);
      ctx.clip();
      const [posXRaw, posYRaw] = (authors[i].objectPosition ?? "50% 15%").split(/\s+/);
      const posXp = posXRaw.endsWith("%") ? parseFloat(posXRaw) / 100 : 0.5;
      const posYp = posYRaw.endsWith("%") ? parseFloat(posYRaw) / 100 : 0.15;
      const scale = Math.max(portraitW / img.naturalWidth, portraitH / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      const offsetX = x + (portraitW - dw) * posXp;
      const offsetY = py + (portraitH - dh) * posYp;
      ctx.drawImage(img, offsetX, offsetY, dw, dh);
      ctx.restore();
      ctx.save();
      roundRect(ctx, x, py, portraitW, portraitH, 8);
      ctx.strokeStyle = SHARE_COLORS.border;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    } else {
      drawCardBackTile(ctx, x, py, portraitW);
    }

    ctx.fillStyle = SHARE_COLORS.text;
    ctx.font = `700 20px ${FONT}`;
    const name = truncateText(ctx, authors[i].name, portraitW + 8);
    ctx.fillText(name, x + portraitW / 2, py + portraitH + 8);
    ctx.fillStyle = SHARE_COLORS.muted;
    ctx.font = `500 16px ${FONT}`;
    const work = truncateText(ctx, authors[i].work, portraitW + 8);
    ctx.fillText(work, x + portraitW / 2, py + portraitH + 30);
  }

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("toBlob"));
    }, "image/png");
  });
}