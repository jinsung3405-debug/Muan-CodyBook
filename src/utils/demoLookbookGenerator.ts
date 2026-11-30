import { GARMENT_TEMPLATES } from "../data/curriculumData";
import { GarmentPattern, StudioGarmentItem } from "../types";

export const STUDIO_CANVAS_WIDTH = 420;
export const STUDIO_CANVAS_HEIGHT = 560;

export function getMannequinHeadMarkup(faceShape?: string): string {
  switch (faceShape) {
    case "둥근형":
      return `
        <ellipse cx="210" cy="64" rx="24" ry="24" />
        <path d="M186,60 C186,37 234,37 234,60 C226,48 194,48 186,60 Z" fill="#CBD5E1" stroke="#94A3B8" stroke-width="1.4" />
      `;
    case "역삼각형":
      return `
        <path d="M210,38 C227,38 234,47 233,58 C231,70 220,86 210,91 C200,86 189,70 187,58 C186,47 193,38 210,38 Z" />
        <path d="M187,57 C187,36 233,36 233,57 C225,47 195,47 187,57 Z" fill="#CBD5E1" stroke="#94A3B8" stroke-width="1.4" />
      `;
    case "사각형(각진형)":
      return `
        <path d="M210,39 C225,39 232,47 232,59 L230,79 L222,89 L198,89 L190,79 L188,59 C188,47 195,39 210,39 Z" />
        <path d="M188,58 C188,37 232,37 232,58 C224,47 196,47 188,58 Z" fill="#CBD5E1" stroke="#94A3B8" stroke-width="1.4" />
      `;
    case "긴형":
      return `
        <ellipse cx="210" cy="63" rx="18" ry="29" />
        <path d="M192,58 C192,33 228,33 228,58 C221,46 199,46 192,58 Z" fill="#CBD5E1" stroke="#94A3B8" stroke-width="1.4" />
      `;
    case "다이아몬드형":
      return `
        <path d="M210,37 C219,37 227,48 234,62 C228,76 219,89 210,91 C201,89 192,76 186,62 C193,48 201,37 210,37 Z" />
        <path d="M189,56 C191,35 229,35 231,56 C224,46 196,46 189,56 Z" fill="#CBD5E1" stroke="#94A3B8" stroke-width="1.4" />
      `;
    case "달걀형":
    default:
      return `
        <ellipse cx="210" cy="64" rx="21" ry="26" />
        <path d="M189,61 C189,37 231,37 231,61 C224,49 196,49 189,61 Z" fill="#CBD5E1" stroke="#94A3B8" stroke-width="1.4" />
      `;
  }
}

export function getMannequinSvgMarkup(faceShape?: string): string {
  return `
    <ellipse cx="210" cy="518" rx="68" ry="10" fill="#E2E8F0" opacity="0.75" />
    <g fill="#F4E7DA" stroke="#CEB9A6" stroke-width="1.8" stroke-linejoin="round">
      ${getMannequinHeadMarkup(faceShape)}
      <path d="M200,88 L200,114 L158,128 L139,192 L127,256 L137,258 L149,196 L166,156 L175,244 L167,278 L172,384 L178,492 L195,492 L198,392 L206,294 L214,294 L222,392 L225,492 L242,492 L248,384 L253,278 L245,244 L254,156 L271,196 L283,258 L293,256 L281,192 L262,128 L220,114 L220,88 Z" />
      <ellipse cx="129" cy="265" rx="7" ry="10" />
      <ellipse cx="291" cy="265" rx="7" ry="10" />
      <ellipse cx="186" cy="502" rx="14" ry="8" />
      <ellipse cx="234" cy="502" rx="14" ry="8" />
    </g>
    <path d="M192,120 Q210,129 228,120" fill="none" stroke="#CEB9A6" stroke-width="1.4" opacity="0.6" />
  `;
}

export const MANNEQUIN_SVG_MARKUP = getMannequinSvgMarkup();

export function buildPatternDefsMarkup(items: StudioGarmentItem[]): string {
  return items
    .map((item) => {
      const pat: GarmentPattern = item.pattern || "solid";
      if (pat === "solid") return "";
      const pid = `pat-${item.id}`;
      const stripeColor =
        item.color === "#1E293B" || item.color === "#1E3A8A" || item.color === "#2563EB"
          ? "#E2E8F0"
          : "#475569";

      if (pat === "vstripe") {
        return `<pattern id="${pid}" width="10" height="10" patternUnits="userSpaceOnUse">
          <rect width="10" height="10" fill="${item.color}"/>
          <line x1="5" y1="0" x2="5" y2="10" stroke="${stripeColor}" stroke-width="1.8" opacity="0.45"/>
        </pattern>`;
      }
      if (pat === "hstripe") {
        return `<pattern id="${pid}" width="10" height="10" patternUnits="userSpaceOnUse">
          <rect width="10" height="10" fill="${item.color}"/>
          <line x1="0" y1="5" x2="10" y2="5" stroke="${stripeColor}" stroke-width="1.8" opacity="0.45"/>
        </pattern>`;
      }
      return `<pattern id="${pid}" width="12" height="12" patternUnits="userSpaceOnUse">
        <rect width="12" height="12" fill="${item.color}"/>
        <line x1="6" y1="0" x2="6" y2="12" stroke="${stripeColor}" stroke-width="1.4" opacity="0.4"/>
        <line x1="0" y1="6" x2="12" y2="6" stroke="${stripeColor}" stroke-width="1.4" opacity="0.4"/>
      </pattern>`;
    })
    .join("");
}

export function renderStudioSvgMarkup(
  items: StudioGarmentItem[],
  width = STUDIO_CANVAS_WIDTH,
  height = STUDIO_CANVAS_HEIGHT,
  faceShape?: string
): string {
  const sorted = [...items].sort((a, b) => a.zIndex - b.zIndex);
  const patternDefs = buildPatternDefsMarkup(sorted);
  const itemsMarkup = sorted
    .map((item) => {
      const tpl = GARMENT_TEMPLATES.find((t) => t.id === item.templateId);
      if (!tpl) return "";
      const fillRef =
        item.pattern && item.pattern !== "solid" ? `url(#pat-${item.id})` : undefined;
      return `<g transform="translate(${item.x}, ${item.y}) scale(${item.scale})">${tpl.renderPaths(
        item.color,
        fillRef
      )}</g>`;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${STUDIO_CANVAS_WIDTH} ${STUDIO_CANVAS_HEIGHT}">
    <defs>
      <linearGradient id="studio-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#F8FAFC"/>
        <stop offset="82%" stop-color="#F8FAFC"/>
        <stop offset="100%" stop-color="#EFF3F8"/>
      </linearGradient>
      ${patternDefs}
    </defs>
    <rect width="${STUDIO_CANVAS_WIDTH}" height="${STUDIO_CANVAS_HEIGHT}" fill="url(#studio-bg)"/>
    ${getMannequinSvgMarkup(faceShape)}
    ${itemsMarkup}
  </svg>`;
}

export async function exportStudioSvgToPng(
  items: StudioGarmentItem[],
  faceShape?: string
): Promise<string> {
  const svgString = renderStudioSvgMarkup(items, STUDIO_CANVAS_WIDTH, STUDIO_CANVAS_HEIGHT, faceShape);
  const blob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = STUDIO_CANVAS_WIDTH;
      canvas.height = STUDIO_CANVAS_HEIGHT;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        URL.revokeObjectURL(url);
        reject(new Error("Canvas context error"));
        return;
      }
      ctx.fillStyle = "#F8FAFC";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/png"));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("SVG image rendering failed"));
    };
    img.src = url;
  });
}

export function createDemoLookbookImageSync(
  items: StudioGarmentItem[],
  label: string,
  faceShape?: string
): string {
  if (typeof document === "undefined") return "";
  const canvas = document.createElement("canvas");
  canvas.width = 420;
  canvas.height = 560;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  const grad = ctx.createLinearGradient(0, 0, 0, 560);
  grad.addColorStop(0, "#F8FAFC");
  grad.addColorStop(0.84, "#F8FAFC");
  grad.addColorStop(1, "#EEF2F6");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 420, 560);

  // Studio floor shadow
  ctx.fillStyle = "rgba(203, 213, 225, 0.55)";
  ctx.beginPath();
  ctx.ellipse(210, 514, 68, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Head & Neck & Limbs (warm mannequin tone, face-shape aware)
  ctx.fillStyle = "#F4E7DA";
  ctx.strokeStyle = "#CEB9A6";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  if (faceShape === "둥근형") {
    ctx.ellipse(210, 64, 24, 24, 0, 0, Math.PI * 2);
  } else if (faceShape === "긴형") {
    ctx.ellipse(210, 62, 18, 30, 0, 0, Math.PI * 2);
  } else if (faceShape === "사각형(각진형)") {
    ctx.roundRect(189, 39, 42, 48, [16, 16, 8, 8]);
  } else if (faceShape === "역삼각형") {
    ctx.moveTo(210, 38);
    ctx.bezierCurveTo(232, 38, 234, 52, 228, 66);
    ctx.quadraticCurveTo(218, 86, 210, 90);
    ctx.quadraticCurveTo(202, 86, 192, 66);
    ctx.bezierCurveTo(186, 52, 188, 38, 210, 38);
    ctx.closePath();
  } else if (faceShape === "다이아몬드형") {
    ctx.moveTo(210, 38);
    ctx.lineTo(233, 62);
    ctx.lineTo(210, 90);
    ctx.lineTo(187, 62);
    ctx.closePath();
  } else {
    ctx.ellipse(210, 64, 21, 26, 0, 0, Math.PI * 2);
  }
  ctx.fill();
  ctx.stroke();

  // Hair cap
  ctx.fillStyle = "#CBD5E1";
  ctx.strokeStyle = "#94A3B8";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(210, 58, faceShape === "둥근형" ? 24 : 21, Math.PI, 0);
  ctx.fill();
  ctx.stroke();

  // Neck
  ctx.fillStyle = "#F4E7DA";
  ctx.strokeStyle = "#CEB9A6";
  ctx.fillRect(200, 88, 20, 28);

  // Forearms & hands
  ctx.beginPath();
  ctx.roundRect(124, 188, 16, 76, 8);
  ctx.roundRect(280, 188, 16, 76, 8);
  ctx.fill();
  ctx.stroke();

  // Legs
  ctx.fillRect(174, 290, 22, 202);
  ctx.fillRect(224, 290, 22, 202);

  const top = items.find((i) => i.category === "상의" || i.category === "아우터");
  const bottom = items.find((i) => i.category === "하의");
  const shoes = items.find((i) => i.category === "신발");
  const acc = items.find((i) => i.category === "소품");

  // Bottom
  ctx.fillStyle = bottom?.color || "#1E293B";
  ctx.strokeStyle = "#0F172A";
  ctx.lineWidth = 2.2;
  if (bottom?.templateId === "skirt" || bottom?.templateId === "long_skirt") {
    const hemY = bottom.templateId === "long_skirt" ? 456 : 360;
    ctx.beginPath();
    ctx.moveTo(174, 246);
    ctx.lineTo(246, 246);
    ctx.lineTo(266, hemY);
    ctx.lineTo(154, hemY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(174, 246);
    ctx.lineTo(246, 246);
    ctx.lineTo(254, 492);
    ctx.lineTo(218, 492);
    ctx.lineTo(210, 306);
    ctx.lineTo(202, 492);
    ctx.lineTo(166, 492);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Top / Outer
  ctx.fillStyle = top?.color || "#7DD3FC";
  ctx.beginPath();
  ctx.moveTo(189, 116);
  ctx.lineTo(231, 116);
  ctx.lineTo(264, 128);
  ctx.lineTo(295, 254);
  ctx.lineTo(280, 258);
  ctx.lineTo(254, 158);
  ctx.lineTo(251, 258);
  ctx.lineTo(169, 258);
  ctx.lineTo(166, 158);
  ctx.lineTo(140, 258);
  ctx.lineTo(125, 254);
  ctx.lineTo(156, 128);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Shoes
  ctx.fillStyle = shoes?.color || "#F8FAFC";
  ctx.beginPath();
  ctx.roundRect(168, 490, 36, 20, 6);
  ctx.roundRect(216, 490, 36, 20, 6);
  ctx.fill();
  ctx.stroke();

  // Accessory
  if (acc) {
    ctx.fillStyle = acc.color;
    if (acc.templateId === "cap") {
      ctx.beginPath();
      ctx.arc(210, 42, 22, Math.PI, 0);
      ctx.fill();
      ctx.stroke();
    } else if (acc.templateId === "crossbag") {
      ctx.beginPath();
      ctx.moveTo(168, 130);
      ctx.lineTo(246, 236);
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(234, 232, 36, 32, 5);
      ctx.fill();
      ctx.stroke();
    }
  }

  ctx.fillStyle = "#64748B";
  ctx.font = "500 12px sans-serif";
  ctx.fillText(label, 18, 544);

  return canvas.toDataURL("image/png");
}
