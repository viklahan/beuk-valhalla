import { GeometricPlate } from '../types/manuscript';
import plateViennaUrl from '../assets/images/plate_vienna_archive_1795231111747.jpg';
import plateTriesteUrl from '../assets/images/plate_trieste_harbor_1795231111818.jpg';
import plateBaselUrl from '../assets/images/plate_basel_foundry_1795231111207.jpg';
import plateGotthardUrl from '../assets/images/plate_gotthard_express_1795231111035.jpg';
import plateSealUrl from '../assets/images/plate_meridian_seal_1795231111659.jpg';

interface ArchivalPlateBlueprint {
  id: string;
  filename: string;
  src: string;
  title: string;
  caption: string;
  alt: string;
  defaultWidth: number;
  defaultHeight: number;
  inlineSpot?: boolean;
}

const ARCHIVAL_PLATES: ArchivalPlateBlueprint[] = [
  {
    id: 'plate-01',
    filename: 'plate-01-vienna-archive.jpg',
    src: plateViennaUrl,
    title: 'Plate I — Ringstrasse Cartographic Archive, Vienna',
    caption:
      'Full-resolution archival photograph of cedar map drawers, brass dividers, and the 1938 copperplate Adriatic chart under morning window light — stress-testing high-resolution landscape raster embedding.',
    alt: 'Documentary photograph of a 1962 Vienna cartography archive room with cedar map drawers, antique brass dividers, and calipers resting on an engraved Adriatic coastal chart.',
    defaultWidth: 1408,
    defaultHeight: 768,
  },
  {
    id: 'plate-02',
    filename: 'plate-02-trieste-harbor.jpg',
    src: plateTriesteUrl,
    title: 'Plate II — Morning Fog Along Molo Audace, Trieste',
    caption:
      'High-contrast silver-gelatin monochrome plate of Trieste harbor mooring bollards and coastal steamer in Adriatic mist — verifying grayscale tonal gradation and E-Ink dithering across formats.',
    alt: 'Monochrome archival photograph of the stone pier at Molo Audace in Trieste during early morning sea fog with iron mooring bollards and a steamer silhouette.',
    defaultWidth: 1408,
    defaultHeight: 768,
  },
  {
    id: 'plate-03',
    filename: 'plate-03-basel-foundry.jpg',
    src: plateBaselUrl,
    title: 'Plate III — Cast Lead Matrices at the Basel Type Foundry',
    caption:
      'Full-resolution 4:3 macro documentary photograph of movable lead-antimony serif type, micrometer calipers, and an engraved copper punch matrix — testing fine detail retention and non-16:9 aspect scaling.',
    alt: 'Macro documentary photograph of cast lead movable serif type in a wooden Basel foundry galley tray beside a brass micrometer caliper and copper punch matrix.',
    defaultWidth: 1280,
    defaultHeight: 960,
  },
  {
    id: 'plate-04',
    filename: 'plate-04-gotthard-express.jpg',
    src: plateGotthardUrl,
    title: 'Plate IV — Gotthard Night Express Under Alpine Mist',
    caption:
      'Full-resolution nocturnal railway photograph beneath riveted iron platform canopies along the Gotthard pass — auditing shadow compression and dark-luminance detail across RTF, DOCX, ODT, and EPUB.',
    alt: 'Archival evening photograph of a European sleeper express train beneath a riveted iron platform canopy in an Alpine pass with warm tungsten lamps and wet cobblestones.',
    defaultWidth: 1408,
    defaultHeight: 768,
  },
  {
    id: 'plate-05',
    filename: 'plate-05-meridian-seal.jpg',
    src: plateSealUrl,
    title: 'Plate V — Buckram Ledger, Brass Loupe & Crimson Wax Seal',
    caption:
      'Square 1:1 archival still-life plate of the slate buckram ledger, folding brass magnifier, and compass-star wax seal — verifying compact spot-illustration framing without aspect distortion.',
    alt: 'Overhead documentary still-life photograph of a slate-blue linen-bound ledger on dark walnut wood with an antique brass loupe, fountain pen, and crimson compass-star wax seal.',
    defaultWidth: 1024,
    defaultHeight: 1024,
    inlineSpot: true,
  },
];

function uint8ArrayToBase64(bytes: Uint8Array): string {
  const chunkSize = 0x8000;
  const parts: string[] = [];
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const sub = bytes.subarray(i, i + chunkSize);
    parts.push(String.fromCharCode(...sub));
  }
  return btoa(parts.join(''));
}

function measureImageDimensions(
  src: string,
  fallbackW: number,
  fallbackH: number
): Promise<{ width: number; height: number }> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      resolve({
        width: img.naturalWidth || fallbackW,
        height: img.naturalHeight || fallbackH,
      });
    };
    img.onerror = () => resolve({ width: fallbackW, height: fallbackH });
    img.src = src;
  });
}

export function getInitialArchivalPlates(): GeometricPlate[] {
  return ARCHIVAL_PLATES.map((bp) => ({
    id: bp.id,
    filename: bp.filename,
    mimeType: 'image/jpeg',
    src: bp.src,
    title: bp.title,
    caption: bp.caption,
    alt: bp.alt,
    width: bp.defaultWidth,
    height: bp.defaultHeight,
    inlineSpot: bp.inlineSpot,
    pngBytes: new Uint8Array(0),
    base64: '',
    dataUrl: bp.src,
    isLoaded: false,
  }));
}

let cachedFullResPlates: GeometricPlate[] | null = null;
let inflightPromise: Promise<GeometricPlate[]> | null = null;

export async function loadFullResArchivalPlates(): Promise<GeometricPlate[]> {
  if (cachedFullResPlates) return cachedFullResPlates;
  if (inflightPromise) return inflightPromise;

  inflightPromise = Promise.all(
    ARCHIVAL_PLATES.map(async (bp): Promise<GeometricPlate> => {
      try {
        const res = await fetch(bp.src);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const buf = await res.arrayBuffer();
        const bytes = new Uint8Array(buf);
        const base64 = uint8ArrayToBase64(bytes);
        const dataUrl = `data:image/jpeg;base64,${base64}`;
        const dims = await measureImageDimensions(bp.src, bp.defaultWidth, bp.defaultHeight);
        return {
          id: bp.id,
          filename: bp.filename,
          mimeType: 'image/jpeg',
          src: bp.src,
          title: bp.title,
          caption: bp.caption,
          alt: bp.alt,
          width: dims.width,
          height: dims.height,
          inlineSpot: bp.inlineSpot,
          pngBytes: bytes,
          base64,
          dataUrl,
          isLoaded: true,
        };
      } catch {
        return {
          id: bp.id,
          filename: bp.filename,
          mimeType: 'image/jpeg',
          src: bp.src,
          title: bp.title,
          caption: bp.caption,
          alt: bp.alt,
          width: bp.defaultWidth,
          height: bp.defaultHeight,
          inlineSpot: bp.inlineSpot,
          pngBytes: new Uint8Array(0),
          base64: '',
          dataUrl: bp.src,
          isLoaded: false,
        };
      }
    })
  ).then((plates) => {
    cachedFullResPlates = plates;
    return plates;
  });

  return inflightPromise;
}
