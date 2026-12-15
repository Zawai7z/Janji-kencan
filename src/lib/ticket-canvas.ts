import type { InviteTheme } from "@/types/invite";
import { formatDateID } from "@/lib/invites";
import { getThemeMeta } from "@/lib/themes";

export interface TicketExportData {
  fromName: string;
  toName: string;
  date: string;
  time: string;
  food: string;
  location: string;
  activity: string;
  dressCode: string;
  note: string;
  replyNote?: string;
  theme?: InviteTheme;
  confirmed?: boolean;
}

export type TicketExportFormat = "story" | "card";

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 4
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, maxLines);
}

export function downloadTicketPng(
  data: TicketExportData,
  format: TicketExportFormat = "story"
): void {
  const theme = getThemeMeta(data.theme);
  const c = theme.canvas;

  const isStory = format === "story";
  const W = 1080;
  const H = isStory ? 1920 : 1380;

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // 1. Background gradient
  const bgGrad = ctx.createLinearGradient(0, 0, W, H);
  bgGrad.addColorStop(0, c.storyBgStart);
  bgGrad.addColorStop(0.5, c.storyBgMid);
  bgGrad.addColorStop(1, c.storyBgEnd);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Decorative ambient circles
  ctx.save();
  ctx.globalAlpha = 0.25;
  ctx.fillStyle = c.headerEnd;
  ctx.beginPath();
  ctx.arc(160, 220, 260, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = c.headerStart;
  ctx.beginPath();
  ctx.arc(W - 140, H - 240, 300, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Top Story Header
  if (isStory) {
    ctx.textAlign = "center";
    ctx.fillStyle = c.storyTextMuted;
    ctx.font = "700 28px 'Plus Jakarta Sans', system-ui, sans-serif";
    ctx.fillText(
      data.confirmed ? "RESMI ANTI-WACANA ♥" : "UNDANGAN KENCAN SPESIAL",
      W / 2,
      155
    );

    ctx.fillStyle = c.storyTextPrimary;
    ctx.font = "800 58px 'Plus Jakarta Sans', system-ui, sans-serif";
    ctx.fillText(
      data.confirmed ? "It's a Date! 🎉" : "You're Invited 💌",
      W / 2,
      230
    );
  }

  // 2. Ticket Card Geometry
  const cardX = 95;
  const cardW = W - cardX * 2;
  const cardY = isStory ? 310 : 80;
  const hasReply = Boolean(data.replyNote && data.replyNote.trim());
  const cardH = hasReply ? 1230 : 1090;
  const headerH = 290;

  // Card Shadow
  ctx.save();
  ctx.shadowColor = "rgba(15, 23, 42, 0.16)";
  ctx.shadowBlur = 60;
  ctx.shadowOffsetY = 24;
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 48);
  ctx.fillStyle = c.cardBg;
  ctx.fill();
  ctx.restore();

  // Clip card interior
  ctx.save();
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 48);
  ctx.clip();

  // Card Background
  ctx.fillStyle = c.cardBg;
  ctx.fillRect(cardX, cardY, cardW, cardH);

  // Header Gradient
  const hGrad = ctx.createLinearGradient(
    cardX,
    cardY,
    cardX + cardW,
    cardY + headerH
  );
  hGrad.addColorStop(
    0,
    data.confirmed ? c.headerConfirmedStart : c.headerStart
  );
  hGrad.addColorStop(1, data.confirmed ? c.headerConfirmedEnd : c.headerEnd);
  ctx.fillStyle = hGrad;
  ctx.fillRect(cardX, cardY, cardW, headerH);

  // Badge pill in header
  const badgeText = data.confirmed ? "CONFIRMED DATE PASS ♥" : "DATE PASS";
  ctx.font = "800 22px 'Plus Jakarta Sans', system-ui, sans-serif";
  const badgeW = ctx.measureText(badgeText).width + 64;
  drawRoundedRect(ctx, W / 2 - badgeW / 2, cardY + 54, badgeW, 50, 25);
  ctx.fillStyle = "rgba(255,255,255,0.22)";
  ctx.fill();

  ctx.textAlign = "center";
  ctx.fillStyle = c.headerText;
  ctx.fillText(badgeText, W / 2, cardY + 87);

  // Couple Names
  ctx.font = "800 54px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillStyle = c.headerText;
  const coupleLabel = `${data.fromName || "Kamu"}  ♥  ${data.toName || "Doi"}`;
  ctx.fillText(coupleLabel.slice(0, 32), W / 2, cardY + 185);

  // Header Tagline
  ctx.font = "500 26px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillStyle = c.headerSubText;
  ctx.fillText(
    data.confirmed
      ? "Simpan tiket ini sebagai bukti janji anti-batal!"
      : "Undangan Kencan Spesial",
    W / 2,
    cardY + 236
  );

  // Perforated divider line
  const divY = cardY + headerH + 38;
  ctx.save();
  ctx.setLineDash([14, 12]);
  ctx.strokeStyle = c.dividerDash;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cardX + 46, divY);
  ctx.lineTo(cardX + cardW - 46, divY);
  ctx.stroke();
  ctx.restore();

  // Body content
  const padX = cardX + 56;
  const innerW = cardW - 112;
  let curY = divY + 46;

  // Date & Time Meta Box
  drawRoundedRect(ctx, padX, curY, innerW, 134, 28);
  ctx.fillStyle = c.metaBg;
  ctx.fill();

  ctx.textAlign = "left";
  ctx.font = "800 20px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillStyle = c.accentLabel;
  ctx.fillText("TANGGAL", padX + 30, curY + 44);
  ctx.fillText("JAM", padX + innerW * 0.62, curY + 44);

  ctx.font = "700 30px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillStyle = c.bodyText;
  const dateLines = wrapText(ctx, formatDateID(data.date), innerW * 0.56, 2);
  ctx.fillText(dateLines[0] || "-", padX + 30, curY + 92);
  ctx.fillText(`${data.time || "18:30"} WIB`, padX + innerW * 0.62, curY + 92);

  curY += 174;

  // Food & Location
  ctx.font = "800 20px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillStyle = c.mutedLabel;
  ctx.fillText("MAKAN & LOKASI", padX, curY);
  curY += 40;

  ctx.font = "800 34px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillStyle = c.bodyText;
  ctx.fillText((data.food || "Ramen & Gyoza Hangat").slice(0, 42), padX, curY);
  curY += 36;

  ctx.font = "500 26px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillStyle = c.subText;
  ctx.fillText(
    (data.location || "Nanti kita pilih spot terbaik bareng").slice(0, 52),
    padX,
    curY
  );
  curY += 34;

  // Separator
  ctx.fillStyle = c.cardBorder;
  ctx.fillRect(padX, curY, innerW, 2);
  curY += 44;

  // Activity & Dress Code (2 cols)
  ctx.font = "800 20px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillStyle = c.mutedLabel;
  ctx.fillText("AKTIVITAS", padX, curY);
  ctx.fillText("DRESS CODE", padX + innerW * 0.52, curY);
  curY += 40;

  ctx.font = "700 28px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillStyle = c.bodyText;
  const actLines = wrapText(ctx, data.activity || "Nonton Bioskop", innerW * 0.46, 2);
  const dressLines = wrapText(ctx, data.dressCode || "Kasual Santai", innerW * 0.46, 2);
  actLines.forEach((line, idx) => ctx.fillText(line, padX, curY + idx * 36));
  dressLines.forEach((line, idx) =>
    ctx.fillText(line, padX + innerW * 0.52, curY + idx * 36)
  );
  curY += Math.max(actLines.length, dressLines.length) * 36 + 34;

  // Quote Box
  const quoteText = `“${data.note || "Aku udah nggak sabar ketemu kamu!"}”`;
  ctx.font = "italic 600 28px Georgia, serif";
  const quoteLines = wrapText(ctx, quoteText, innerW - 64, 3);
  const quoteH = Math.max(120, quoteLines.length * 40 + 54);

  drawRoundedRect(ctx, padX, curY, innerW, quoteH, 26);
  ctx.fillStyle = c.quoteBg;
  ctx.fill();
  ctx.strokeStyle = c.quoteBorder;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = c.quoteText;
  quoteLines.forEach((line, idx) => {
    ctx.fillText(line, padX + 32, curY + 52 + idx * 40);
  });
  curY += quoteH + 28;

  // Reply Note Bubble (if present)
  if (hasReply) {
    ctx.font = "600 26px 'Plus Jakarta Sans', system-ui, sans-serif";
    const replyLines = wrapText(ctx, `“${data.replyNote!.trim()}”`, innerW - 64, 2);
    const replyH = replyLines.length * 36 + 76;

    drawRoundedRect(ctx, padX, curY, innerW, replyH, 24);
    ctx.fillStyle = c.replyBg;
    ctx.fill();
    ctx.strokeStyle = c.replyBorder;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.font = "800 18px 'Plus Jakarta Sans', system-ui, sans-serif";
    ctx.fillStyle = c.replyLabel;
    ctx.fillText(
      `BALASAN ${(data.toName || "DOI").toUpperCase()}`,
      padX + 30,
      curY + 38
    );

    ctx.font = "600 26px 'Plus Jakarta Sans', system-ui, sans-serif";
    ctx.fillStyle = c.replyText;
    replyLines.forEach((line, idx) => {
      ctx.fillText(line, padX + 30, curY + 78 + idx * 36);
    });
  }

  ctx.restore();

  // Outer card border
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 48);
  ctx.strokeStyle = c.cardBorder;
  ctx.lineWidth = 3;
  ctx.stroke();

  // Ticket side notches (cutout effect matching story background)
  ctx.fillStyle = c.storyBgMid;
  ctx.beginPath();
  ctx.arc(cardX, divY, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cardX + cardW, divY, 24, 0, Math.PI * 2);
  ctx.fill();

  // Footer Brand Watermark
  ctx.textAlign = "center";
  ctx.font = "700 26px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillStyle = c.storyTextPrimary;
  ctx.fillText("💌 JanjiKencan · Anti-Wacana Date Pass", W / 2, H - 72);

  // Trigger Download
  const slug = `${data.fromName || "kamu"}-${data.toName || "doi"}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const link = document.createElement("a");
  link.download = `date-pass-${slug || "kencan"}-${format}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}

