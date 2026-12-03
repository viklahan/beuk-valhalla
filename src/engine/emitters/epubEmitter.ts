import JSZip from 'jszip';
import { ManuscriptDocument } from '../../types/manuscript';
import { emitSectionHtmlBody, SHARED_EDITORIAL_CSS } from './htmlEmitter';
import { escapeXml } from './tableGridHelper';

export async function emitFullEpubBlob(doc: ManuscriptDocument): Promise<Uint8Array> {
  const zip = new JSZip();

  // Per W3C EPUB 3 OCF spec, `mimetype` MUST be first and stored uncompressed (STORE)
  zip.file('mimetype', 'application/epub+zip', { compression: 'STORE' });

  zip.file(
    'META-INF/container.xml',
    `<?xml version="1.0" encoding="UTF-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles>
    <rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>
  </rootfiles>
</container>`
  );

  zip.file('OEBPS/styles/manuscript.css', SHARED_EDITORIAL_CSS);

  // Embed full-resolution archival photographs
  const manifestImages: string[] = [];
  for (const plate of doc.plates) {
    zip.file(`OEBPS/images/${plate.filename}`, plate.pngBytes);
    manifestImages.push(
      `    <item id="img-${plate.id}" href="images/${plate.filename}" media-type="${plate.mimeType}"/>`
    );
  }

  const rootLangDirAttrs = ` xml:lang="${doc.metadata.language}" lang="${doc.metadata.language}" dir="${doc.metadata.direction}"`;

  // Title page XHTML
  zip.file(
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
    <p class="c-muted">${doc.stats.totalWords.toLocaleString()} words · ${doc.stats.totalFootnotes.toLocaleString()} footnotes · ${doc.stats.totalEquations} equations · Reference EPUB 3.0 Benchmark</p>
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
    zip.file(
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
  zip.file(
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

  // OPF Package Document
  const modifiedIso = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');
  zip.file(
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
    <meta property="dcterms:modified">${modifiedIso}</meta>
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

  return zip.generateAsync({ type: 'uint8array', compression: 'DEFLATE', compressionOptions: { level: 6 } });
}
