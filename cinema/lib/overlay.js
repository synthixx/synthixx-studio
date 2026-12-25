// Title clips and footage transforms: one function decides how a clip looks at a moment. The Studio preview and the export both use this file,
// so what the user sees is what gets encoded. Everything depends only on (clip, t): safe to seek, safe to render frame by frame.
export const TITLE_STYLES = { title: "Big title", lower: "Lower third", chip: "Label", number: "Counting number", quote: "Quote" };
export const TITLE_MOVES = { rise: "Rise", fade: "Fade", pop: "Pop", slide: "Slide in", type: "Type on", words: "Word by word", none: "None" };
const LOOK = {
  title: { x: .5, y: .5, size: 8, weight: 800, align: "center", w: .86 },
  lower: { x: .06, y: .8, size: 4, weight: 700, align: "left", w: .7, bg: "#101215e6" },
  chip: { x: .5, y: .14, size: 3, weight: 700, align: "center", w: .8, bg: "#101215e6" },
  number: { x: .5, y: .5, size: 18, weight: 800, align: "center", w: .9 },
  quote: { x: .5, y: .5, size: 5.6, weight: 600, align: "center", w: .74 },
};
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), out3 = u => 1 - Math.pow(1 - clamp(u), 3), back = u => { u = clamp(u); const c = 1.4; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
const esc = s => String(s ?? "").replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
export const titleLook = p => ({ ...(LOOK[p.style] || LOOK.title), ...Object.fromEntries(Object.entries(p).filter(([, v]) => v !== undefined && v !== null && v !== "")) });
// -> { css, html } for a title clip at time t (timeline seconds) on a W x H canvas
export function titleAt(c, t, W, H) {
  const p = titleLook(c.params || {}), local = p.cutIn ? 1e3 : t - c.start, left = p.cutOut ? 1e3 : c.start + c.dur - t, move = p.move || "rise", inD = Math.min(.5, c.dur / 3), outD = Math.min(.3, c.dur / 4), u = local / inD, k = out3(u), o = clamp(left / outD), px = Math.min(W, H) / 100;
  let op = o, tx = 0, ty = 0, sc = 1, html = esc(p.text).replace(/\n/g, "<br>");
  if (move === "fade") op *= k; if (move === "rise") { op *= k; ty = (1 - k) * 5 * px; } if (move === "slide") { op *= k; tx = (1 - k) * (p.x < .5 ? -14 : 14) * px; } if (move === "pop") { op *= clamp(u * 2.5); sc = .6 + .4 * back(u); }
  if (move === "type") { const s = String(p.text), n = Math.ceil(clamp(local / Math.min(c.dur * .6, s.length * .045)) * s.length); html = esc(s.slice(0, n)).replace(/\n/g, "<br>") + `<span style="opacity:0">${esc(s.slice(n)).replace(/\n/g, "<br>")}</span>`; }
  if (move === "words") { const w = String(p.text).split(/(\s+)/); let i = 0; const n = w.filter(x => x.trim()).length, gap = Math.min(.16, c.dur * .5 / Math.max(1, n)); html = w.map(x => { if (!x.trim()) return x.includes("\n") ? "<br>" : " "; const a = out3((local - i++ * gap) / .3); return `<span style="display:inline-block;opacity:${a.toFixed(3)};transform:translateY(${((1 - a) * .35).toFixed(3)}em)">${esc(x)}</span>`; }).join(""); }
  if (p.style === "number") { const m = /^(\D*)([\d.,]+)(.*)$/s.exec(String(p.text)); if (m) { const raw = m[2].replace(/,/g, ""), dec = (raw.split(".")[1] || "").length, v = +raw * out3(local / Math.min(1.4, c.dur * .6)), n = v.toFixed(dec), f = m[2].includes(",") ? n.replace(/\B(?=(\d{3})+(?!\d))/g, ",") : n; html = esc(m[1] + f + m[3]); } }
  const ax = p.align === "left" ? 0 : p.align === "right" ? -100 : -50;
  const css = `position:absolute;left:${(p.x * W).toFixed(1)}px;top:${(p.y * H).toFixed(1)}px;width:max-content;max-width:${(p.w * W).toFixed(0)}px;transform:translate(${ax}%,-50%) translate(${tx.toFixed(2)}px,${ty.toFixed(2)}px) scale(${sc.toFixed(4)});transform-origin:${p.align} center;opacity:${op.toFixed(3)};` +
    `font:${p.weight} ${(p.size * px).toFixed(1)}px/1.12 ${p.font ? `"${String(p.font).replace(/["\\;{}<>]/g, "")}",` : ""}Inter,"Segoe UI",system-ui,sans-serif;letter-spacing:-.02em;text-align:${p.align};color:${color(p.color, "#fff")};font-variant-numeric:tabular-nums;text-wrap:balance;` +
    (p.bg && p.bg !== "none" ? `background:${color(p.bg, "transparent")};padding:.42em .7em;border-radius:.28em;` : `text-shadow:0 .04em .18em #0009;`);
  return { css, html };
}
const color = (v, d) => /^#[0-9a-f]{3,8}$|^[a-z]+$/i.test(String(v || "")) ? v : d;
// footage: where it sits and how visible it is
export const box = c => { const p = c.params || {}; return { x: p.x ?? .5, y: p.y ?? .5, scale: p.scale ?? 1, opacity: p.opacity ?? 1, fit: p.fit === "contain" ? "contain" : "cover", fadeIn: p.fadeIn || 0, fadeOut: p.fadeOut || 0, in: p.in || 0 }; };
export function footageAt(c, t) { const b = box(c), a = b.fadeIn ? clamp((t - c.start) / b.fadeIn) : 1, z = b.fadeOut ? clamp((c.start + c.dur - t) / b.fadeOut) : 1; return { opacity: b.opacity * Math.min(a, z), transform: `translate(${((b.x - .5) * 100).toFixed(2)}%,${((b.y - .5) * 100).toFixed(2)}%) scale(${b.scale})`, fit: b.fit }; }
