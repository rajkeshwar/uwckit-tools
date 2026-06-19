// ════════════════════════════════════════════════════════════════
//  Bio Data template CSS — four decorative marriage-biodata frames
//  modelled on the reference designs. Decorations are real vector
//  artwork (Wikimedia Commons maple leaf, corner filigree +
//  a hand-drawn floral spray), recoloured per template and embedded
//  as data URIs (see styles/ornaments.ts) so the rendered page stays
//  self-contained for the PDF / DOCX exporters — no runtime fetches,
//  no emoji. Injected alongside the resume templates into
//  <style id="rf-templates">.
// ════════════════════════════════════════════════════════════════
import { MAPLE_A, MAPLE_B, MAPLE_C, GOLD_CORNER, ROYAL_CORNER, FLORAL } from './ornaments.js';

export const biodataCss = `
/* ═══════════════ BIO DATA — shared skeleton ═══════════════ */
.bio{position:relative;overflow:hidden;width:100%;min-height:297mm;background:#fff;color:#222;
  font-family:'EB Garamond','Cormorant Garamond',Georgia,serif}
.bio-frame{position:relative;z-index:2;min-height:297mm;padding:16mm 16mm 18mm}
.bio-watermark{position:absolute;inset:0;z-index:0;pointer-events:none;display:none;background-repeat:no-repeat}

/* Corner ornaments — hidden by default, revealed per template via background-image */
.bio-corner{position:absolute;z-index:5;pointer-events:none;display:none;
  background-repeat:no-repeat;background-position:center;background-size:contain}

/* Header (invocation + name title) — each hidden until a template shows it */
.bio-head{position:relative;z-index:3;margin-bottom:7mm}
.bio-blossom .bio-head,.bio-royal .bio-head,.bio-maple .bio-head{margin:0}
.bio-om{display:none;text-align:center;font-family:'Noto Serif Devanagari','EB Garamond',serif;
  font-size:15pt;font-weight:600;color:#8b1a1a;margin-bottom:4mm;letter-spacing:.3px}
.bio-name{display:none;font-size:26pt;font-weight:800;line-height:1.1}

/* Photo — top-right by default */
.bio-photo-wrap{position:absolute;top:15mm;right:16mm;z-index:4}
.bio-photo{width:33mm;height:42mm;object-fit:cover;display:block;border:2px solid #b8860b}
.bio-photo-ph{display:flex;align-items:center;justify-content:center;font-size:32px;background:#efe7d6;color:#c8b48a}

/* Body — label/value rows */
.bio-body{position:relative;z-index:2}
.bio-body h2{font-size:13pt;font-weight:700;margin:7mm 0 3mm;padding-bottom:1.5mm;text-transform:uppercase}
.bio-body h2:first-child{margin-top:0}
.bio-body p{display:flex;gap:4mm;font-size:11pt;line-height:1.6;margin:0 0 1.3mm}
.bio-body p strong{flex:0 0 46mm;font-weight:600}
.bio-body ul{margin:1mm 0 2mm 6mm}
.bio-body li{font-size:11pt;margin-bottom:.5mm}
.bio-body a{color:inherit;text-decoration:none}

/* ═══════════════ 1 · FLORAL BLUSH ═══════════════ */
.bio-blossom{background:#f7dde2}
.bio-blossom .bio-frame{background:#fff;margin:13mm;padding:12mm 14mm 16mm;min-height:271mm}
.bio-blossom .bio-corner{display:block;width:26mm;height:26mm;background-image:url("${FLORAL}")}
.bio-blossom .bio-corner.tl{top:1mm;left:1mm}
.bio-blossom .bio-corner.tr{top:1mm;right:1mm;transform:scaleX(-1)}
.bio-blossom .bio-corner.bl{bottom:1mm;left:1mm;transform:scaleY(-1)}
.bio-blossom .bio-corner.br{bottom:1mm;right:1mm;transform:scale(-1,-1)}
.bio-blossom .bio-photo-wrap{position:static;text-align:center;margin:2mm auto 5mm}
.bio-blossom .bio-photo{width:38mm;height:38mm;border-radius:50%;border:3px solid #f0c8d0;margin:0 auto}
.bio-blossom .bio-photo-ph{width:38mm;height:38mm;border-radius:50%;margin:0 auto}
.bio-blossom .bio-body{font-family:'Playfair Display','Cormorant Garamond',serif;color:#1a1a1a}
.bio-blossom .bio-body h2{text-align:center;font-size:18pt;font-weight:700;color:#111;border:none;
  text-transform:none;margin:7mm 0 3mm;padding:0}
.bio-blossom .bio-body p{font-family:'EB Garamond',serif}
.bio-blossom .bio-body p strong{flex:0 0 52mm;color:#111;font-weight:700}

/* ═══════════════ 2 · GOLDEN FRAME ═══════════════ */
.bio-goldleaf{background:#fbf6ea}
.bio-goldleaf .bio-frame{margin:8mm;border:1.5px solid #c9a24a;padding:14mm 14mm 14mm;min-height:281mm}
.bio-goldleaf .bio-corner{display:block;width:18mm;height:18mm}
.bio-goldleaf .bio-corner.tl{top:6mm;left:6mm;background-image:url("${GOLD_CORNER.tl}")}
.bio-goldleaf .bio-corner.tr{top:6mm;right:6mm;background-image:url("${GOLD_CORNER.tr}")}
.bio-goldleaf .bio-corner.bl{bottom:6mm;left:6mm;background-image:url("${GOLD_CORNER.bl}")}
.bio-goldleaf .bio-corner.br{bottom:6mm;right:6mm;background-image:url("${GOLD_CORNER.br}")}
.bio-goldleaf .bio-name{display:block;text-align:left;color:#2d3a40;font-size:27pt;margin-bottom:3mm}
.bio-goldleaf .bio-photo{width:30mm;height:30mm;border-radius:50%;border:2px solid #dcd2b8}
.bio-goldleaf .bio-body h2{color:#2d3a40;font-weight:800;border:none;text-transform:none;
  font-size:14pt;margin:6mm 0 2mm;padding:0}
.bio-goldleaf .bio-body p{display:block;font-size:11pt;margin-bottom:.9mm}
.bio-goldleaf .bio-body p strong{color:#3a4a52;font-weight:700;margin-right:1.5mm}

/* ═══════════════ 3 · ROYAL ORNATE ═══════════════ */
.bio-royal{background:#fff}
.bio-royal .bio-frame{margin:9mm;padding:15mm 15mm 17mm;min-height:279mm;
  border:2px solid #d2691e;border-radius:2px;box-shadow:inset 0 0 0 1px #a0286a}
.bio-royal .bio-corner{display:block;width:24mm;height:24mm}
.bio-royal .bio-corner.tl{top:7mm;left:7mm;background-image:url("${ROYAL_CORNER.tl}")}
.bio-royal .bio-corner.tr{top:7mm;right:7mm;background-image:url("${ROYAL_CORNER.tr}")}
.bio-royal .bio-corner.bl{bottom:7mm;left:7mm;background-image:url("${ROYAL_CORNER.bl}")}
.bio-royal .bio-corner.br{bottom:7mm;right:7mm;background-image:url("${ROYAL_CORNER.br}")}
.bio-royal .bio-photo{width:34mm;height:44mm;border:3px solid #a0286a;border-radius:2px}
.bio-royal .bio-body h2{display:inline-block;background:#e07b39;color:#fff;padding:1.6mm 4mm;
  font-size:13pt;font-weight:700;border:none;text-transform:none;margin:7mm 0 3mm;border-radius:1px}
.bio-royal .bio-body p strong{flex:0 0 50mm;color:#b3186d;font-weight:700}
.bio-royal .bio-body p{color:#1a1a1a}

/* ═══════════════ 4 · AUTUMN MAPLE ═══════════════ */
.bio-maple{background:#eef0f5}
.bio-maple .bio-watermark{display:block;background-image:
  radial-gradient(circle at 92% 8%, rgba(240,170,110,.30), transparent 26%),
  radial-gradient(circle at 8% 94%, rgba(240,170,110,.24), transparent 24%)}
.bio-maple .bio-frame{padding:16mm 16mm 16mm;background:transparent}
.bio-maple .bio-corner{display:none}
.bio-maple .bio-corner.tr{display:block;top:0;right:0;width:38mm;height:30mm;
  background-image:url("${MAPLE_A}"),url("${MAPLE_B}"),url("${MAPLE_C}");
  background-size:16mm,12mm,9mm;
  background-position:right 3mm top 4mm,right 18mm top 1mm,right 11mm top 15mm}
.bio-maple .bio-corner.bl{display:block;bottom:2mm;left:2mm;width:24mm;height:20mm;transform:rotate(6deg);
  background-image:url("${MAPLE_B}"),url("${MAPLE_C}");
  background-size:14mm,10mm;background-position:left 1mm bottom 1mm,left 12mm bottom 8mm}
.bio-maple .bio-corner.br{display:block;bottom:2mm;right:2mm;width:18mm;height:16mm;
  background-image:url("${MAPLE_A}");background-size:14mm;background-position:right bottom}
.bio-maple .bio-photo{width:34mm;height:44mm;border:1px solid #c9ccd4}
.bio-maple .bio-body{color:#1a1a1a}
.bio-maple .bio-body h2{display:inline-block;background:#f5c84a;color:#1a1a1a;padding:1.6mm 4mm;
  font-size:13pt;font-weight:800;border:none;text-transform:none;margin:7mm 0 3mm}
.bio-maple .bio-body p strong{flex:0 0 50mm;color:#8a5a1a;font-weight:700}
`;
