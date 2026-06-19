// ════════════════════════════════════════════════════════════════
//  Resume template CSS — injected once at startup (see main.ts) into
//  a <style id="rf-templates"> element. The same stylesheet is read
//  back by the PDF / DOCX exporters so the output matches the preview.
//  Ported verbatim from the original ResumeForge single-file app.
// ════════════════════════════════════════════════════════════════
export const templatesCss = String.raw`
/* ===================== TEMPLATE 1: CLASSIC ===================== */
.tpl-classic{font-family:'Source Serif 4','Georgia','Times New Roman',serif;font-size:10.5pt;line-height:1.55;color:#1a1a1a;padding:18mm 18mm 14mm}
.tpl-classic .rh{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2.5px solid #1a1a1a;padding-bottom:5mm;margin-bottom:4mm}
.tpl-classic .rh-left{flex:1;min-width:0}
.tpl-classic h1{font-size:23pt;font-weight:700;color:#0a0a0a;margin-bottom:1.5mm;line-height:1.1;letter-spacing:-.2px}
.tpl-classic .rsubtitle{font-size:10.5pt;color:#333;font-style:italic;margin-bottom:1.5mm;font-weight:400}
.tpl-classic .rcontact{font-size:9.5pt;color:#444;margin-bottom:0;line-height:1.6}
.tpl-classic .rcontact a{color:#1a1a1a;text-decoration:none}
.tpl-classic .photo{width:26mm;height:26mm;border-radius:50%;object-fit:cover;border:2px solid #ddd;margin-left:8mm;flex-shrink:0}
.tpl-classic .rsection{margin-top:4mm}
.tpl-classic h2{font-size:9.5pt;font-weight:700;text-transform:uppercase;letter-spacing:1.5px;color:#0a0a0a;margin-bottom:1.5mm;border-bottom:1px solid #ccc;padding-bottom:.8mm}
.tpl-classic h3{font-size:10.5pt;font-weight:700;color:#1a1a1a;margin-bottom:.3mm;margin-top:2mm}
.tpl-classic h4{font-size:9.5pt;font-weight:400;font-style:italic;color:#444;margin-bottom:.8mm}
.tpl-classic ul{margin:.5mm 0 1.5mm;padding-left:5mm}
.tpl-classic li{margin-bottom:.4mm;font-size:10pt}
.tpl-classic p{margin-bottom:1.2mm;font-size:10pt}
.tpl-classic strong{font-weight:700}
.tpl-classic em{font-style:italic;color:#444}

/* ===================== TEMPLATE 2: MODERN ===================== */
.tpl-modern{font-family:'DM Sans','Helvetica Neue',sans-serif;font-size:10pt;line-height:1.5;color:#1f2937}
.tpl-modern .rh-band{background:#1e3659;padding:12mm 18mm 9mm;color:#fff;display:flex;justify-content:space-between;align-items:center}
.tpl-modern .rh-band p{color:rgba(255,255,255,.75)!important;margin-bottom:0}
.tpl-modern .rh-band strong{color:#fff!important;font-weight:500}
.tpl-modern .rh-band em{color:rgba(255,255,255,.65)!important;font-style:italic}
.tpl-modern .rh-band a{color:rgba(255,255,255,.85)!important;text-decoration:none}
.tpl-modern .rh-left{flex:1;min-width:0}
.tpl-modern h1{font-size:22pt;font-weight:600;color:#fff;margin-bottom:1mm;letter-spacing:-.3px}
.tpl-modern .rsubtitle{font-size:10pt;color:rgba(255,255,255,.8);margin-bottom:1mm;font-weight:300}
.tpl-modern .rcontact{font-size:8.5pt;color:rgba(255,255,255,.7);line-height:1.6}
.tpl-modern .rcontact a{color:rgba(255,255,255,.85);text-decoration:none}
.tpl-modern .photo{width:22mm;height:22mm;border-radius:50%;object-fit:cover;border:3px solid rgba(255,255,255,.35);margin-left:8mm;flex-shrink:0}
.tpl-modern .rbody{padding:8mm 18mm 14mm}
.tpl-modern .rsection{margin-top:4mm}
.tpl-modern h2{font-size:8.5pt;font-weight:800;text-transform:uppercase;letter-spacing:1.5px;color:#1e3659;margin-bottom:1.5mm;padding-left:2.5mm;border-left:3px solid #1e3659}
.tpl-modern h3{font-size:10pt;font-weight:600;color:#111827;margin-bottom:.2mm;margin-top:2.5mm}
.tpl-modern h4{font-size:9pt;color:#6b7280;font-weight:400;margin-bottom:.8mm}
.tpl-modern ul{margin:.5mm 0 1.5mm;padding-left:4.5mm}
.tpl-modern li{margin-bottom:.4mm;font-size:9.5pt}
.tpl-modern p{margin-bottom:1mm;font-size:9.5pt;color:#374151}
.tpl-modern strong{font-weight:600;color:#111827}
.tpl-modern em{color:#6b7280;font-style:normal;font-size:9pt}

/* ===================== TEMPLATE 3: EXECUTIVE ===================== */
.tpl-executive{font-family:'IBM Plex Sans','Helvetica Neue',sans-serif;font-size:10pt;line-height:1.5;color:#1a1a1a}
.tpl-executive .rh{display:flex;justify-content:space-between;align-items:flex-start;padding:16mm 20mm 6mm;border-bottom:2.5px solid #b89a3e}
.tpl-executive .rh-left{flex:1;min-width:0;padding-right:10mm}
.tpl-executive .rh-right{flex-shrink:0;text-align:right}
.tpl-executive h1{font-size:28pt;font-weight:300;color:#0a0a0a;margin-bottom:1mm;letter-spacing:-.5px;line-height:1.1}
.tpl-executive h1 span{font-weight:700}
.tpl-executive .rsubtitle{font-size:10.5pt;color:#555;font-weight:300;margin-bottom:2mm;font-style:italic}
.tpl-executive .rcontact{font-size:9pt;color:#444;line-height:1.75;text-align:left}
.tpl-executive .rcontact a{color:#1a1a1a;text-decoration:none}
.tpl-executive .photo{width:22mm;height:22mm;border-radius:50%;object-fit:cover;border:2px solid #b89a3e;display:block;margin-left:auto;margin-bottom:2mm}
.tpl-executive .rbody{padding:5mm 20mm 14mm}
.tpl-executive .rsection{margin-top:4mm}
.tpl-executive h2{font-size:8pt;font-weight:800;text-transform:uppercase;letter-spacing:2px;color:#b89a3e;margin-bottom:1.5mm;margin-top:5mm;padding-bottom:1mm;border-bottom:1px solid #e8d9a0}
.tpl-executive h3{font-size:10.5pt;font-weight:600;color:#0a0a0a;margin-bottom:.3mm;margin-top:2mm}
.tpl-executive h4{font-size:9.5pt;color:#666;font-weight:400;margin-bottom:.8mm}
.tpl-executive ul{margin:.5mm 0 1.5mm;padding-left:4.5mm}
.tpl-executive li{margin-bottom:.4mm;font-size:9.5pt}
.tpl-executive p{margin-bottom:1.2mm;font-size:9.5pt}
.tpl-executive strong{font-weight:600}
.tpl-executive em{color:#666;font-style:normal;font-size:9pt}

/* ===================== TEMPLATE 4: COMPACT ===================== */
.tpl-compact{font-family:'IBM Plex Sans','Helvetica Neue',sans-serif;font-size:9pt;line-height:1.38;color:#1a1a1a;padding:9mm 13mm 9mm}
.tpl-compact .rh{display:flex;justify-content:space-between;align-items:center;padding-bottom:2.5mm;margin-bottom:2mm;border-bottom:1.5px solid #333}
.tpl-compact .rh-left{flex:1;min-width:0}
.tpl-compact h1{font-size:16pt;font-weight:700;color:#0a0a0a;margin-bottom:.7mm;line-height:1.1}
.tpl-compact .rsubtitle{font-size:9pt;color:#333;font-weight:500;margin-bottom:.5mm}
.tpl-compact .rcontact{font-size:8pt;color:#555;line-height:1.5}
.tpl-compact .rcontact a{color:#1a1a1a;text-decoration:none}
.tpl-compact .photo{width:17mm;height:17mm;object-fit:cover;border:1.5px solid #ccc;margin-left:5mm;flex-shrink:0;border-radius:3px}
.tpl-compact .rsection{margin-top:2.5mm}
.tpl-compact h2{font-size:7.5pt;font-weight:700;text-transform:uppercase;letter-spacing:1.2px;color:#fff;background:#777;padding:.7mm 2mm;margin-bottom:1.5mm;margin-top:3mm}
.tpl-compact h3{font-size:9pt;font-weight:700;color:#0a0a0a;margin-bottom:.1mm;margin-top:1.5mm}
.tpl-compact h4{font-size:8pt;color:#555;font-weight:400;margin-bottom:.5mm}
.tpl-compact ul{margin:.3mm 0 1mm;padding-left:4mm}
.tpl-compact li{margin-bottom:.25mm;font-size:8.5pt;line-height:1.33}
.tpl-compact p{margin-bottom:.7mm;font-size:8.5pt}
.tpl-compact strong{font-weight:600}
.tpl-compact em{color:#555;font-style:normal;font-size:8pt}

/* ===================== TEMPLATE 5: MINIMAL ATS ===================== */
.tpl-ats{font-family:Arial,Helvetica,sans-serif;font-size:11pt;line-height:1.5;color:#000;padding:18mm 20mm}
.tpl-ats .rh{text-align:center;padding-bottom:4mm;border-bottom:2px solid #000;margin-bottom:3mm}
.tpl-ats h1{font-size:16pt;font-weight:bold;color:#000;margin-bottom:2mm;font-family:Arial,sans-serif}
.tpl-ats .rsubtitle{font-size:11pt;color:#000;font-weight:bold;margin-bottom:1mm}
.tpl-ats .rcontact{font-size:9.5pt;color:#000;line-height:1.6}
.tpl-ats .rcontact a{color:#000;text-decoration:none}
.tpl-ats .photo{display:none}
.tpl-ats .rsection{margin-top:3.5mm}
.tpl-ats h2{font-size:11pt;font-weight:bold;text-transform:uppercase;color:#000;margin-top:5mm;margin-bottom:1.5mm;border-bottom:1px solid #000;padding-bottom:.5mm;font-family:Arial,sans-serif}
.tpl-ats h3{font-size:11pt;font-weight:bold;color:#000;margin-bottom:.2mm;margin-top:2.5mm;font-family:Arial,sans-serif}
.tpl-ats h4{font-size:10.5pt;color:#000;font-weight:normal;font-style:italic;margin-bottom:.8mm}
.tpl-ats ul{margin:.5mm 0 2mm;padding-left:6mm}
.tpl-ats li{margin-bottom:.8mm;font-size:10.5pt}
.tpl-ats p{margin-bottom:1.2mm;font-size:10.5pt}
.tpl-ats strong{font-weight:bold}
.tpl-ats em{font-style:italic}

/* ===================== TEMPLATE 6: ELEGANT GREEN ===================== */
.tpl-fancy1{font-family:'DM Sans','Helvetica Neue',sans-serif;font-size:10pt;line-height:1.55;color:#222;background:#fff}

/* ── Header: dark navy band ── */
.tpl-fancy1 .rh-top{
  background:#2c3e50;
  padding:8mm 10mm 8mm 10mm;
  display:flex;align-items:flex-start;gap:8mm;
  min-height:46mm;
}
.tpl-fancy1 .photo{
  width:36mm;height:36mm;border-radius:50%;object-fit:cover;
  border:3px solid rgba(255,255,255,.95);flex-shrink:0;
  margin-top:0;align-self:center;
}
.tpl-fancy1 .photo-placeholder{
  width:36mm;height:36mm;border-radius:50%;
  background:rgba(255,255,255,.15);flex-shrink:0;
  display:flex;align-items:center;justify-content:center;
  font-size:24px;color:rgba(255,255,255,.4);align-self:center;
}
.tpl-fancy1 .rh-info{flex:1;min-width:0;padding-top:1mm}
.tpl-fancy1 h1{
  font-size:26pt;font-weight:800;color:#fff;
  margin-bottom:1.5mm;letter-spacing:.5px;line-height:1.05;text-transform:uppercase;
}
.tpl-fancy1 .rsubtitle{
  font-size:12pt;color:#5bc87a;font-weight:500;
  margin-bottom:3.5mm;letter-spacing:.2px;font-style:normal;
}
.tpl-fancy1 .rh-summary{
  font-size:9pt;color:rgba(255,255,255,.88);line-height:1.68;
  text-align:justify;max-width:128mm;
}
.tpl-fancy1 .rh-summary p{
  color:rgba(255,255,255,.88)!important;
  font-size:9pt;margin-bottom:0;text-align:justify;
}
.tpl-fancy1 .rh-top strong,.tpl-fancy1 .rh-top em{color:rgba(255,255,255,.95)!important}

/* ── Contact bar ── */
.tpl-fancy1 .rcontact-bar{
  background:#3d5166;
  padding:2.8mm 10mm;
  display:flex;gap:0;flex-wrap:nowrap;align-items:center;
  border-top:1px solid rgba(255,255,255,.07);
  justify-content:flex-start;
}
.tpl-fancy1 .rcontact-item{
  display:flex;align-items:center;gap:2mm;
  font-size:8.5pt;color:rgba(255,255,255,.9);
  white-space:nowrap;padding-right:6mm;
}
.tpl-fancy1 .rcontact-item a{color:rgba(255,255,255,.9);text-decoration:none}
.tpl-fancy1 .rcontact-icon{
  width:12px;height:12px;flex-shrink:0;
  display:inline-flex;align-items:center;justify-content:center;
}
/* legacy fallback – if raw contact HTML lands in bar */
.tpl-fancy1 .rcontact-bar p{
  margin:0;font-size:8.5pt;color:rgba(255,255,255,.88);
  display:flex;align-items:center;gap:1.5mm;
}
.tpl-fancy1 .rcontact-bar a{color:rgba(255,255,255,.88);text-decoration:none}

/* ── Two-column body ── */
.tpl-fancy1 .rbody{display:flex;align-items:flex-start;min-height:160mm}
.tpl-fancy1 .col-main{flex:1.3;padding:6mm 7mm 10mm 10mm;min-width:0}
.tpl-fancy1 .col-side{flex:1;padding:6mm 10mm 10mm 4mm;min-width:0}

/* ── Section headings: bold green, large ── */
.tpl-fancy1 h2{
  font-size:14pt;font-weight:700;color:#4db36b;
  margin-bottom:2.5mm;margin-top:5.5mm;letter-spacing:.1px;
}
.tpl-fancy1 .col-main .rsection:first-child h2,
.tpl-fancy1 .col-side .rsection:first-child h2{margin-top:0}

/* ── Job/entry title ── */
.tpl-fancy1 h3{
  font-size:10.5pt;font-weight:700;color:#111;
  margin-bottom:.5mm;margin-top:3.5mm;
}
/* Company italic + date right — same row via flex */
.tpl-fancy1 h4{
  font-size:9pt;color:#555;font-weight:400;font-style:italic;
  margin-bottom:1.5mm;
  display:flex;justify-content:space-between;align-items:baseline;gap:2mm;
}
.tpl-fancy1 h4 em{font-style:italic;color:#555;font-size:9pt;flex-shrink:0}

/* ── Lists ── */
.tpl-fancy1 ul{margin:.8mm 0 2mm;padding-left:5mm}
.tpl-fancy1 li{margin-bottom:.6mm;font-size:9.5pt;list-style-type:disc;color:#222}

/* ── Body text ── */
.tpl-fancy1 p{margin-bottom:1.5mm;font-size:9.5pt;color:#2a2a2a;text-align:justify;line-height:1.6}
.tpl-fancy1 strong{font-weight:700;color:#111}
.tpl-fancy1 em{color:#555;font-style:italic;font-size:9pt}

/* ── Side column tweaks ── */
.tpl-fancy1 .col-side h3{
  font-size:10pt;font-weight:700;color:#111;
  margin-top:2.5mm;margin-bottom:.5mm;
}
.tpl-fancy1 .col-side li{font-size:9.5pt;list-style-type:disc;color:#2a2a2a}
.tpl-fancy1 .col-side p{text-align:left}

/* ===================== TEMPLATE 7: DARK SIDEBAR ===================== */
.tpl-fancy2{font-family:'DM Sans','Helvetica Neue',sans-serif;font-size:10pt;line-height:1.5;color:#1a1a1a;display:flex;min-height:297mm}
/* Sidebar */
.tpl-fancy2 .sidebar{width:65mm;flex-shrink:0;background:#1c2636;padding:8mm 6mm 10mm;display:flex;flex-direction:column;align-items:center}
.tpl-fancy2 .sidebar .photo{width:36mm;height:36mm;border-radius:50%;object-fit:cover;border:3px solid rgba(255,255,255,.25);margin-bottom:4mm;flex-shrink:0}
.tpl-fancy2 .sidebar .photo-placeholder{width:36mm;height:36mm;border-radius:50%;background:rgba(255,255,255,.1);margin-bottom:4mm;flex-shrink:0;display:flex;align-items:center;justify-content:center;font-size:24px;color:rgba(255,255,255,.35)}
/* Name + subtitle in sidebar */
.tpl-fancy2 .sb-name{font-size:15pt;font-weight:700;color:#fff;text-align:center;margin-bottom:1.5mm;line-height:1.2;word-break:break-word}
.tpl-fancy2 .sb-subtitle{font-size:9pt;color:#5b9bd5;font-weight:400;text-align:center;margin-bottom:6mm}
/* Sidebar section headings */
.tpl-fancy2 .sidebar .sb-sec{width:100%;margin-top:5mm}
.tpl-fancy2 .sidebar .sb-sec:first-of-type{margin-top:0}
.tpl-fancy2 .sidebar h2{font-size:9pt;font-weight:700;text-transform:uppercase;letter-spacing:1.2px;color:#fff;margin-bottom:1.5mm;padding-bottom:1.5mm;border-bottom:1.5px solid rgba(255,255,255,.2);width:100%}
/* Contact items in sidebar */
.tpl-fancy2 .sidebar .sb-contact p{font-size:8.5pt;color:rgba(255,255,255,.8);margin-bottom:1.8mm;line-height:1.4;word-break:break-all}
.tpl-fancy2 .sidebar .sb-contact a{color:rgba(255,255,255,.8);text-decoration:none}
/* Sidebar list items */
.tpl-fancy2 .sidebar ul{list-style:none;padding:0;margin:0;width:100%}
.tpl-fancy2 .sidebar li{font-size:8.5pt;color:rgba(255,255,255,.82);padding:1mm 0;display:flex;align-items:flex-start;gap:2mm;line-height:1.4}
.tpl-fancy2 .sidebar li::before{content:'○';color:#5b9bd5;flex-shrink:0;font-size:9pt;line-height:1.3}
.tpl-fancy2 .sidebar p{font-size:8.5pt;color:rgba(255,255,255,.75);margin-bottom:1mm;width:100%}
.tpl-fancy2 .sidebar a{color:rgba(255,255,255,.75);text-decoration:none}
.tpl-fancy2 .sidebar strong{color:#fff;font-weight:600}
/* Main content column */
.tpl-fancy2 .maincol{flex:1;padding:8mm 9mm 10mm 9mm;min-width:0}
/* Section headings: large bold uppercase with thick bottom border */
.tpl-fancy2 .maincol h2{font-size:13.5pt;font-weight:800;text-transform:uppercase;color:#111;margin-bottom:2.5mm;margin-top:7mm;border-bottom:2.5px solid #111;padding-bottom:1.5mm;letter-spacing:.3px}
.tpl-fancy2 .maincol .rsection:first-child h2{margin-top:0}
/* Job title */
.tpl-fancy2 .maincol h3{font-size:10.5pt;font-weight:700;color:#111;margin-bottom:.3mm;margin-top:3.5mm}
/* Company left | Date right — same row */
.tpl-fancy2 .maincol h4{font-size:9.5pt;color:#555;font-weight:400;margin-bottom:.8mm;display:flex;justify-content:space-between;flex-wrap:wrap;gap:2mm}
.tpl-fancy2 .maincol ul{margin:.8mm 0 2mm;padding-left:4.5mm}
.tpl-fancy2 .maincol li{margin-bottom:.6mm;font-size:9.5pt}
.tpl-fancy2 .maincol p{margin-bottom:1.2mm;font-size:9.5pt;color:#222;text-align:justify}
.tpl-fancy2 .maincol strong{font-weight:700;color:#111}
.tpl-fancy2 .maincol em{color:#555;font-style:italic;font-size:9pt}

/* Shared: hide raw hr */
.rsection hr,.rh hr{display:none}
h1+hr,h2+hr,p+hr{display:none!important}
`;
