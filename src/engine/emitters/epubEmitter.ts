import { ManuscriptDocument } from '../../types/manuscript';
import {
  DeterministicZipEntry,
  FIXED_TIMESTAMP_ISO,
  generateDeterministicZip,
} from '../determinism';
import { emitSectionHtmlBody, SHARED_EDITORIAL_CSS } from './htmlEmitter';
import { escapeXml } from './tableGridHelper';
import {
  getSeededMoleLines,
  resolveProducerContext,
  SEEDED_MOLE_META,
  transformDocumentForLegacyFont,
  type ProducerEmitOptions,
} from '../producers';

async function emitSeededMoleEpubBlob(doc: ManuscriptDocument): Promise<Uint8Array> {
  const lines = getSeededMoleLines(doc.config.size ?? doc.metadata.size ?? 'small');
  const paragraphs = lines
    .map((line) => (line.length === 0 ? '    <p class="mole-line"></p>' : `    <p class="mole-line">${escapeXml(line)}</p>`))
    .join('\n');

  const entries: DeterministicZipEntry[] = [];
  const addFile = (name: string, data: Uint8Array | string, compression?: 'STORE' | 'DEFLATE') => {
    entries.push({ name, data, compression });
  };

  addFile('mimetype', 'application/epub+zip', 'STORE');
  addFile(
    'META-INF/container.xml',
    `<?xml version="1.0" encoding="UTF-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles>
    <rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>
  </rootfiles>
</container>`
  );
  addFile(
    'OEBPS/styles/manuscript.css',
    `${SHARED_EDITORIAL_CSS}\n.mole-line { white-space: pre-wrap; margin: 0; min-height: 1.2em; }\n`
  );
  addFile(
    'OEBPS/chapters/manuscript.xhtml',
    `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="${SEEDED_MOLE_META.bcp47}" lang="${SEEDED_MOLE_META.bcp47}" dir="${SEEDED_MOLE_META.direction}">
<head>
  <title>${escapeXml(SEEDED_MOLE_META.title)}</title>
  <link rel="stylesheet" type="text/css" href="../styles/manuscript.css"/>
</head>
<body>
  <section id="seeded-mole">
${paragraphs}
  </section>
</body>
</html>`
  );
  addFile(
    'OEBPS/nav.xhtml',
    `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="${SEEDED_MOLE_META.bcp47}" lang="${SEEDED_MOLE_META.bcp47}" dir="${SEEDED_MOLE_META.direction}">
<head>
  <title>Table of Contents</title>
  <link rel="stylesheet" type="text/css" href="styles/manuscript.css"/>
</head>
<body>
  <nav epub:type="toc" id="toc">
    <h1>Contents</h1>
    <ol>
      <li><a href="chapters/manuscript.xhtml">${escapeXml(SEEDED_MOLE_META.title)}</a></li>
    </ol>
  </nav>
</body>
</html>`
  );
  addFile(
    'OEBPS/content.opf',
    `<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="pub-id">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:identifier id="pub-id">urn:isbn:${escapeXml(SEEDED_MOLE_META.isbn)}</dc:identifier>
    <dc:title>${escapeXml(SEEDED_MOLE_META.title)}</dc:title>
    <dc:creator>${escapeXml(SEEDED_MOLE_META.author)}</dc:creator>
    <dc:language>${SEEDED_MOLE_META.bcp47}</dc:language>
    <dc:publisher>${escapeXml(SEEDED_MOLE_META.imprint)}</dc:publisher>
    <dc:description>${escapeXml(SEEDED_MOLE_META.subtitle)} (seeded-mole structural trap specimen)</dc:description>
    <meta property="dcterms:modified">${FIXED_TIMESTAMP_ISO}</meta>
  </metadata>
  <manifest>
    <item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>
    <item id="css" href="styles/manuscript.css" media-type="text/css"/>
    <item id="sec-seeded-mole" href="chapters/manuscript.xhtml" media-type="application/xhtml+xml"/>
  </manifest>
  <spine>
    <itemref idref="sec-seeded-mole"/>
  </spine>
</package>`
  );

  return generateDeterministicZip(entries, 'mimetype');
}

export async function emitFullEpubBlob(
  doc: ManuscriptDocument,
  options?: ProducerEmitOptions
): Promise<Uint8Array> {
  const ctx = options ? resolveProducerContext(options, doc.metadata.languageCode) : null;
  if (ctx?.effectiveTraps.has('seeded-mole')) {
    return emitSeededMoleEpubBlob(doc);
  }
  if (ctx?.legacyFontEncoding) {
    doc = transformDocumentForLegacyFont(doc, ctx.legacyFontEncoding).document;
  }
  const entries: DeterministicZipEntry[] = [];
  const addFile = (name: string, data: Uint8Array | string, compression?: 'STORE' | 'DEFLATE') => {
    entries.push({ name, data, compression });
  };

  // Per W3C EPUB 3 OCF spec, `mimetype` MUST be first and stored uncompressed (STORE)
  addFile('mimetype', 'application/epub+zip', 'STORE');

  addFile(
    'META-INF/container.xml',
    `<?xml version="1.0" encoding="UTF-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles>
    <rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>
  </rootfiles>
</container>`
  );

  const legacyCssOverride = ctx?.legacyFontEncoding
    ? `\nbody, h1, h2, h3, p, td, th, li, blockquote, figcaption { font-family: "${ctx.legacyFontEncoding.fontName.replace(/"/g, '\\"')}", serif; text-transform: none; font-variant-caps: normal; }`
    : '';
  addFile('OEBPS/styles/manuscript.css', `${SHARED_EDITORIAL_CSS}${legacyCssOverride}`);

  // Embed archival photographs in sorted deterministic order
  const activePlates = doc.plates
    .filter((p) => p.pngBytes.byteLength > 0)
    .slice()
    .sort((a, b) => (a.filename < b.filename ? -1 : a.filename > b.filename ? 1 : 0));

  const manifestImages: string[] = [];
  for (const plate of activePlates) {
    addFile(`OEBPS/images/${plate.filename}`, plate.pngBytes);
    manifestImages.push(
      `    <item id="img-${plate.id}" href="images/${plate.filename}" media-type="${plate.mimeType}"/>`
    );
  }

  const rootLangDirAttrs = ` xml:lang="${doc.metadata.language}" lang="${doc.metadata.language}" dir="${doc.metadata.direction}"`;

  // Title page XHTML
  addFile(
    'OEBPS/chapters/title.xhtml',
    `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops"${rootLangDirAttrs}>
<head>
  <title>${escapeXml(doc.metadata.title)}</title>
  <link rel="stylesheet" type="text/css" href="../styles/manuscript.css"/>
</head>
<body>
  <section class="title-page" epub:type="titlepage">
    <p class="title-series">${escapeXml(doc.metadata.series)}</p>
    <h1 class="title-main">${escapeXml(doc.metadata.title)}</h1>
    <p class="title-sub">${escapeXml(doc.metadata.subtitle)}</p>
    <p><strong>${escapeXml(doc.metadata.author)}</strong></p>
    <p>${escapeXml(doc.metadata.imprint)} · ISBN ${escapeXml(doc.metadata.isbn)}</p>
    <p class="c-muted">${doc.stats.totalWords} words · ${doc.stats.totalFootnotes} footnotes · ${doc.stats.totalEquations} equations · Reference EPUB 3.0 Benchmark</p>
  </section>
</body>
</html>`
  );

  // Generate each chapter XHTML
  const manifestChapters: string[] = [
    `    <item id="title-page" href="chapters/title.xhtml" media-type="application/xhtml+xml"/>`,
  ];
  const spineRefs: string[] = [`    <itemref idref="title-page"/>`];
  const navLinks: string[] = [`      <li><a href="chapters/title.xhtml">Title Page</a></li>`];

  doc.sections.forEach((sec) => {
    const filePath = `chapters/${sec.id}.xhtml`;
    const body = emitSectionHtmlBody(sec, doc, { isEpub: true, imageMode: 'relative' });
    addFile(
      `OEBPS/${filePath}`,
      `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops"${rootLangDirAttrs}>
<head>
  <title>${escapeXml(sec.numberLabel)} — ${escapeXml(sec.title)}</title>
  <link rel="stylesheet" type="text/css" href="../styles/manuscript.css"/>
</head>
<body>
${body}
</body>
</html>`
    );
    const propsAttr = sec.equationCount > 0 ? ' properties="mathml"' : '';
    manifestChapters.push(
      `    <item id="sec-${sec.id}" href="${filePath}" media-type="application/xhtml+xml"${propsAttr}/>`
    );
    spineRefs.push(`    <itemref idref="sec-${sec.id}"/>`);
    navLinks.push(
      `      <li><a href="${filePath}">${escapeXml(sec.numberLabel)}: ${escapeXml(sec.title)}</a></li>`
    );
  });

  // EPUB 3 Navigation Document
  addFile(
    'OEBPS/nav.xhtml',
    `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops"${rootLangDirAttrs}>
<head>
  <title>Table of Contents</title>
  <link rel="stylesheet" type="text/css" href="styles/manuscript.css"/>
</head>
<body>
  <nav epub:type="toc" id="toc">
    <h1>Contents</h1>
    <ol>
${navLinks.join('\n')}
    </ol>
  </nav>
</body>
</html>`
  );

  // OPF Package Document with fixed dcterms:modified timestamp
  addFile(
    'OEBPS/content.opf',
    `<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="pub-id">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:identifier id="pub-id">urn:isbn:${escapeXml(doc.metadata.isbn)}</dc:identifier>
    <dc:title>${escapeXml(doc.metadata.title)}</dc:title>
    <dc:creator>${escapeXml(doc.metadata.author)}</dc:creator>
    <dc:language>${doc.metadata.language}</dc:language>
    <dc:publisher>${escapeXml(doc.metadata.imprint)}</dc:publisher>
    <dc:description>${escapeXml(doc.metadata.subtitle)} (${doc.stats.totalWords} words)</dc:description>
    <meta property="dcterms:modified">${FIXED_TIMESTAMP_ISO}</meta>
  </metadata>
  <manifest>
    <item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>
    <item id="css" href="styles/manuscript.css" media-type="text/css"/>
${manifestChapters.join('\n')}
${manifestImages.join('\n')}
  </manifest>
  <spine${doc.metadata.direction === 'rtl' ? ' page-progression-direction="rtl"' : ''}>
${spineRefs.join('\n')}
  </spine>
</package>`
  );

  return generateDeterministicZip(entries, 'mimetype');
}
