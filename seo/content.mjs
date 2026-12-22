// ═══════════════════════════════════════════════════════════════
//  Single source of truth for all search-facing copy: <title>, meta
//  description, Open Graph, JSON-LD and the crawlable content section
//  under each tool. scripts/seo.mjs writes it into each app's
//  index.html; scripts/build-site.mjs reuses it for the hub page,
//  sitemap and robots.txt.  Keep claims in step with what the apps do.
// ═══════════════════════════════════════════════════════════════
export const BRAND = { name: 'UWC Kit Tools', parent: 'https://uwckit.com/', themeColor: '#5457d6' };

export const TOOLS = [
  {
    id: 'resume', dir: 'uwc-resume', path: 'resume', name: 'ResumeForge', icon: 'file-earmark-person', glyph: 'RF',
    title: 'Free ATS Resume Builder – Markdown to PDF | ResumeForge',
    description: 'Write your resume in Markdown and export an ATS-friendly PDF or Word file. 7 designs plus biodata templates. Free, no sign-up, runs in your browser.',
    category: 'BusinessApplication',
    h1: 'ATS-friendly resume builder with Markdown',
    lede: 'ResumeForge turns plain Markdown into a clean resume with real, selectable text that applicant tracking systems can read. Pick one of seven designs, watch the A4 preview update as you type, then export to PDF or Word. Nothing is uploaded — your resume stays in your browser.',
    features: [
      ['7 professional designs', 'Classic, Modern Blue, Executive Gold, Compact, Minimal ATS, Elegant Green and Dark Sidebar — switch with one click.'],
      ['Live A4 preview', 'See page breaks and layout instantly as you edit, so what you see is what recruiters get.'],
      ['PDF and Word export', 'Print to a crisp PDF or download a Word-compatible file for recruiters who ask for .doc.'],
      ['Bio Data mode', 'Create a marriage biodata with four decorative frames using a simple rich-text editor.'],
      ['Private by design', 'Your content never leaves your device. No account and no upload.'],
      ['Markdown you own', 'Export your resume as Markdown and keep it in version control forever.'],
    ],
    steps: ['Paste or write your resume in Markdown — headings become sections.', 'Choose a template and add an optional photo.', 'Export to PDF or Word and apply with confidence.'],
    faqs: [
      ['What makes a resume ATS-friendly?', 'ATS software reads plain, linear text. ResumeForge produces standard section headings and real selectable text (no images of text), and the Minimal ATS and Classic designs use a simple single-column layout that parsers handle reliably.'],
      ['Is ResumeForge free? Do I need an account?', 'Yes, it is free and there is no sign-up. Everything runs locally in your browser.'],
      ['Is my resume uploaded anywhere?', 'No. Rendering and export happen entirely on your device, so your personal details are not sent to a server.'],
      ['Can I export to Word?', 'Yes. Export a Word-compatible document, or print to PDF from the browser using the built-in guide.'],
    ],
  },
  {
    id: 'bookcraft', dir: 'uwc-bookcraft', path: 'bookcraft', name: 'BookCraft', icon: 'journal-richtext', glyph: 'BC',
    title: 'Markdown Book Editor – Export PDF, EPUB, HTML | BookCraft',
    description: 'Write a book, question paper or notes in Markdown with a live paginated preview, then export to PDF, EPUB or HTML. Free online book editor.',
    category: 'DesignApplication',
    h1: 'Markdown book studio for PDF, EPUB and HTML',
    lede: 'BookCraft is a writing workspace for authors, teachers and students. Compose in Markdown, preview paginated pages as you type, apply a book theme, and export to print-ready PDF, EPUB or standalone HTML. Switch to Question-paper or Notes mode for exams and study material.',
    features: [
      ['Live paginated preview', 'See chapters flow across real book pages with page numbers and a custom header.'],
      ['Book, Question and Notes modes', 'One editor, three document types — including exam question papers with sections, marks and ruled answer space.'],
      ['Themes, covers and watermarks', 'Six technical-book themes (Blueprint, Sketchbook, Folio, Monograph, Codex, Clarity) with print-safe white pages, syntax-highlighted code and Mermaid diagrams, plus custom covers, header text and an optional watermark.'],
      ['PDF, EPUB and HTML export', 'Print to PDF, generate an EPUB 3 e-book, or save a self-contained HTML file.'],
      ['Diagrams and code', 'Mermaid diagrams, math-friendly layouts and syntax-highlighted code blocks.'],
      ['AI-ready writing guide', 'Download an instruction file that teaches any AI assistant BookCraft’s block syntax.'],
    ],
    steps: ['Write chapters in Markdown using simple blocks such as :::cover and :::callout.', 'Pick a theme, page size and margins; watch the preview paginate.', 'Export to PDF, EPUB or HTML.'],
    faqs: [
      ['Can I publish an EPUB with BookCraft?', 'Yes. BookCraft generates a valid EPUB 3 file you can upload to e-book stores or open in any reader.'],
      ['Does it work offline or privately?', 'Editing, preview, PDF and HTML export run in your browser. Only EPUB generation uses a small serverless function to build the file; nothing is stored.'],
      ['Can I make exam question papers?', 'Yes — Question paper mode supports sections, marks and ruled answer space, with Mermaid diagrams for geometry and flowcharts.'],
      ['Which Markdown features are supported?', 'Standard Markdown plus tables, code highlighting, Mermaid diagrams and BookCraft’s custom blocks for covers, chapters, callouts and columns.'],
    ],
  },
  {
    id: 'pdfstudio', dir: 'uwc-pdfstudio', path: 'pdfstudio', name: 'PDF Studio', icon: 'file-earmark-pdf', glyph: 'PS',
    title: 'Free Online PDF Tools – Merge, Compress, Sign | PDF Studio',
    description: 'Merge, compress, sign and annotate PDFs, turn images into PDF and extract text to Word. Free and private — files never leave your browser.',
    category: 'UtilitiesApplication',
    h1: 'Private PDF toolkit that runs in your browser',
    lede: 'PDF Studio gives you the everyday PDF tools without handing your documents to a server. Merge files, shrink large PDFs, turn images into a PDF, sign and annotate, or pull the text out into a Word document — all processed locally on your device.',
    features: [
      ['Merge PDFs', 'Combine several PDFs into one and drag to reorder before you save.'],
      ['Compress PDF', 'Reduce file size for email and uploads by re-rendering at lower resolution.'],
      ['Images to PDF', 'Turn JPG, PNG and WebP images into a multi-page PDF.'],
      ['Sign and annotate', 'Draw, highlight, add text and shapes, and place a signature.'],
      ['Extract text to Word', 'Copy selectable text out of a PDF into an editable Word document.'],
      ['On-device AI tools', 'Summarise, chat with, translate, OCR and extract tables from PDFs using models that run in your browser.'],
    ],
    steps: ['Pick a tool from the sidebar.', 'Drop your files — they stay on your device.', 'Download the result.'],
    faqs: [
      ['Are my PDFs uploaded to a server?', 'No. PDF Studio processes files in your browser using WebAssembly libraries, so documents never leave your device.'],
      ['Is there a file size or page limit?', 'There is no account or upload quota. Very large files are limited only by your device’s memory.'],
      ['Can I sign a PDF for free?', 'Yes. Add a signature, place it anywhere on the page and save the signed PDF.'],
      ['Does it work on mobile?', 'Yes, the interface adapts to phones and tablets, though large files are faster on a desktop.'],
    ],
  },
  {
    id: 'proshot', dir: 'uwc-proshot', path: 'proshot', name: 'ProShot', icon: 'person-bounding-box', glyph: 'PR',
    title: 'Free AI Headshot & Passport Photo Maker | ProShot Studio',
    description: 'Remove the background, smart-crop, enhance and print passport photo sheets — all in your browser. Free AI headshot and passport photo maker, no upload.',
    category: 'MultimediaApplication',
    h1: 'AI headshot and passport photo maker',
    lede: 'ProShot Studio turns an everyday selfie into a professional headshot or a compliant passport photo. Remove the background with on-device AI, crop to the right size, enhance lighting and skin, then lay out a print-ready sheet. Your photos never leave your browser.',
    features: [
      ['AI background removal', 'Cut out the subject and place it on white, light grey, soft blue, navy or a transparent background.'],
      ['Smart crop for IDs', 'Face-aware cropping with preset ratios (1:1, 4:5, 2:3, 3:4, 5:7) and a head-size control.'],
      ['Passport print sheets', 'Tile multiple copies onto 4×6 or A4 sheets ready for a photo lab or home printer.'],
      ['One-tap enhance', 'Natural, Studio, Crisp, Warm and Cool presets, plus brightness, contrast, sharpness, warmth and vignette sliders.'],
      ['Works on-device', 'The AI model runs locally, so your face and files stay private.'],
      ['Export anywhere', 'Download high-quality PNG files, including transparent cut-outs and print sheets.'],
    ],
    steps: ['Upload a front-facing photo.', 'Remove the background and crop to your required ratio.', 'Enhance, then download a single photo or lay out a print sheet.'],
    faqs: [
      ['Is it really free and private?', 'Yes. The background-removal model runs in your browser, and your photos are not uploaded to a server.'],
      ['What passport photo sizes are supported?', 'Crop to common ratios such as 5:7, 3:4 and 1:1, then lay copies out on a 4×6 inch or A4 sheet. Check your country’s official size rules before printing.'],
      ['Which photo works best?', 'A sharp, evenly lit, front-facing photo with a plain background gives the cleanest cut-out.'],
      ['Can I print the photos myself?', 'Yes. Build a 4×6 or A4 sheet with multiple copies and print it at home or at a lab.'],
    ],
  },
];

export const HUB = {
  title: 'Free Resume, Book, PDF & Photo Tools | UWC Kit Tools',
  description: 'Four free, private browser tools: ATS resume builder, Markdown book studio, PDF toolkit and AI headshot maker. No sign-up, no uploads.',
  h1: 'Free, private tools for documents and photos',
  lede: 'UWC Kit Tools is a small suite of browser-based apps for everyday work: build a resume, publish a book, edit PDFs and make professional headshots. Everything runs on your device — no sign-up, no uploads.',
};
