"use client";

/**
 * Client-side Canvas certificate renderer — the legacy Pillow design
 * (1600×1000, dark panel, violet/teal accents) re-implemented for the browser.
 * Zero server rendering cost; the verification code printed here is issued
 * server-side (docs 12 §3).
 */
export type CertSpec = { name: string; course: string; code: string; date: string };

export function renderCertificate(spec: CertSpec): string {
  const W = 1600;
  const H = 1000;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const d = canvas.getContext("2d");
  if (!d) return "";

  const BG = "#0e1117";
  const PANEL = "#161b26";
  const ACCENT = "#8b7cf6";
  const TEAL = "#2dd4bf";
  const TEXT = "#e6e9f0";
  const DIM = "#9aa3bd";

  d.fillStyle = BG;
  d.fillRect(0, 0, W, H);
  d.strokeStyle = ACCENT;
  d.lineWidth = 3;
  roundRect(d, 40, 40, W - 80, H - 80, 26);
  d.stroke();
  d.strokeStyle = PANEL;
  d.lineWidth = 2;
  roundRect(d, 58, 58, W - 116, H - 116, 20);
  d.stroke();

  d.textAlign = "center";
  d.fillStyle = TEAL;
  d.font = "bold 34px ui-sans-serif, system-ui, sans-serif";
  d.fillText("GREYMATTER UPSKILL", W / 2, 165);
  d.fillStyle = TEXT;
  d.font = "bold 56px ui-sans-serif, system-ui, sans-serif";
  d.fillText("Certificate of Completion", W / 2, 248);
  d.fillStyle = DIM;
  d.font = "26px ui-sans-serif, system-ui, sans-serif";
  d.fillText("This certifies that", W / 2, 336);

  d.fillStyle = "#f4f6ff";
  d.font = "bold 64px ui-sans-serif, system-ui, sans-serif";
  d.fillText(spec.name, W / 2, 432);
  d.strokeStyle = ACCENT;
  d.lineWidth = 2;
  d.beginPath();
  d.moveTo(W / 2 - 300, 480);
  d.lineTo(W / 2 + 300, 480);
  d.stroke();

  d.fillStyle = DIM;
  d.font = "24px ui-sans-serif, system-ui, sans-serif";
  d.fillText("has completed the course", W / 2, 548);
  d.fillStyle = ACCENT;
  d.font = "bold 44px ui-sans-serif, system-ui, sans-serif";
  d.fillText(spec.course, W / 2, 622);
  d.fillStyle = DIM;
  d.font = "22px ui-sans-serif, system-ui, sans-serif";
  d.fillText(spec.date, W / 2, 700);

  // verification seal: code + check circle
  d.strokeStyle = TEAL;
  d.lineWidth = 3;
  d.beginPath();
  d.arc(W / 2, 786, 26, 0, Math.PI * 2);
  d.stroke();
  d.fillStyle = TEAL;
  d.font = "bold 30px ui-sans-serif, system-ui, sans-serif";
  d.fillText("✓", W / 2, 797);
  d.fillStyle = DIM;
  d.font = "20px ui-monospace, monospace";
  d.fillText(`verify: /certificates/${spec.code}`, W / 2, 846);

  d.fillStyle = TEXT;
  d.font = "bold 24px ui-sans-serif, system-ui, sans-serif";
  d.textAlign = "left";
  d.fillText(spec.date, 240, 884);
  d.textAlign = "center";
  d.fillStyle = DIM;
  d.font = "24px ui-sans-serif, system-ui, sans-serif";
  d.fillText("Learn. Build. Repeat.", W / 2 + 380, 884);

  return canvas.toDataURL("image/png");
}

function roundRect(
  d: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  d.beginPath();
  d.moveTo(x + r, y);
  d.arcTo(x + w, y, x + w, y + h, r);
  d.arcTo(x + w, y + h, x, y + h, r);
  d.arcTo(x, y + h, x, y, r);
  d.arcTo(x, y, x + w, y, r);
  d.closePath();
}

export function downloadCertificate(spec: CertSpec) {
  const dataUrl = renderCertificate(spec);
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = `greymatter-certificate-${spec.course.toLowerCase().replace(/\s+/g, "-")}.png`;
  a.click();
}

/**
 * A deterministic, locally-issued code for guest/static certificates.
 * It is NOT the server code (which lives only in Postgres); it is a readable
 * self-check tag so an offline download still looks complete. Format mirrors
 * the server style: GM-XXXX-XXXX derived from a small FNV hash of the inputs.
 */
export function guestCertCode(courseId: string, name = "guest"): string {
  const str = `${courseId}:${name.toLowerCase()}`;
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  const hex = (h >>> 0).toString(36).toUpperCase().padStart(7, "0").slice(0, 7);
  return `GM-${hex.slice(0, 4)}-${hex.slice(4, 7)}G`;
}
