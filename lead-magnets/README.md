Lead-magnet PDFs for Instagram reels (@amir.digital.marketer). registry.json lists keyword -> reel media_id -> pdf_url.
pdf-template.html = layout (A4, 3 pages, Noto Sans Devanagari woff2 files expected next to it). NEVER put a phone number in a PDF.
Render: chrome --headless --no-sandbox --no-pdf-header-footer --print-to-pdf=out.pdf file:///path/pdf-template.html
