import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { CorpusSize, GeometricPlate } from '../types/manuscript';

interface NodePlateBlueprint {
  id: string;
  filename: string;
  assetFile: string;
  title: string;
  caption: string;
  alt: string;
  width: number;
  height: number;
  inlineSpot?: boolean;
}

const FULL_NODE_PLATES: NodePlateBlueprint[] = [
  {
    id: 'plate-01',
    filename: 'plate-01-vienna-archive.jpg',
    assetFile: 'plate_vienna_archive_1795231111747.jpg',
    title: 'Plate I — Ringstrasse Cartographic Archive, Vienna',
    caption:
      'Full-resolution archival photograph of cedar map drawers, brass dividers, and the 1938 copperplate Adriatic chart under morning window light — stress-testing high-resolution landscape raster embedding.',
    alt: 'Documentary photograph of a 1962 Vienna cartography archive room with cedar map drawers, antique brass dividers, and calipers resting on an engraved Adriatic coastal chart.',
    width: 1408,
    height: 768,
  },
  {
    id: 'plate-02',
    filename: 'plate-02-trieste-harbor.jpg',
    assetFile: 'plate_trieste_harbor_1795231111818.jpg',
    title: 'Plate II — Morning Fog Along Molo Audace, Trieste',
    caption:
      'High-contrast silver-gelatin monochrome plate of Trieste harbor mooring bollards and coastal steamer in Adriatic mist — verifying grayscale tonal gradation across formats.',
    alt: 'Monochrome archival photograph of the stone pier at Molo Audace in Trieste during early morning sea fog with iron mooring bollards and a steamer silhouette.',
    width: 1408,
    height: 768,
  },
  {
    id: 'plate-03',
    filename: 'plate-03-basel-foundry.jpg',
    assetFile: 'plate_basel_foundry_1795231111207.jpg',
    title: 'Plate III — Cast Lead Matrices at the Basel Type Foundry',
    caption:
      'Full-resolution 4:3 macro documentary photograph of movable lead-antimony serif type, micrometer calipers, and an engraved copper punch matrix — testing fine detail retention and non-16:9 aspect scaling.',
    alt: 'Macro documentary photograph of cast lead movable serif type in a wooden Basel foundry galley tray beside a brass micrometer caliper and copper punch matrix.',
    width: 1280,
    height: 960,
  },
  {
    id: 'plate-04',
    filename: 'plate-04-gotthard-express.jpg',
    assetFile: 'plate_gotthard_express_1795231111035.jpg',
    title: 'Plate IV — Gotthard Night Express Under Alpine Mist',
    caption:
      'Full-resolution nocturnal railway photograph beneath riveted iron platform canopies along the Gotthard pass — auditing shadow compression and dark-luminance detail across formats.',
    alt: 'Archival evening photograph of a European sleeper express train beneath a riveted iron platform canopy in an Alpine pass with warm tungsten lamps and wet cobblestones.',
    width: 1408,
    height: 768,
  },
  {
    id: 'plate-05',
    filename: 'plate-05-meridian-seal.jpg',
    assetFile: 'plate_meridian_seal_1795231111659.jpg',
    title: 'Plate V — Buckram Ledger, Brass Loupe & Crimson Wax Seal',
    caption:
      'Square 1:1 archival still-life plate of the slate buckram ledger, folding brass magnifier, and compass-star wax seal — verifying compact spot-illustration framing without aspect distortion.',
    alt: 'Overhead documentary still-life photograph of a slate-blue linen-bound ledger on dark walnut wood with an antique brass loupe, fountain pen, and crimson compass-star wax seal.',
    width: 1024,
    height: 1024,
    inlineSpot: true,
  },
];

const SMALL_NODE_PLATE: NodePlateBlueprint = {
  id: 'plate-05',
  filename: 'plate-05-meridian-seal-small.jpg',
  assetFile: 'plate_meridian_seal_small.jpg',
  title: 'Plate V — Buckram Ledger, Brass Loupe & Crimson Wax Seal',
  caption:
    'Compact archival plate of the slate buckram ledger, folding brass magnifier, and compass-star wax seal — testing image import while keeping the 58-language small corpus compact.',
  alt: 'Overhead documentary still-life photograph of a slate-blue linen-bound ledger on dark walnut wood with an antique brass loupe, fountain pen, and crimson compass-star wax seal.',
  width: 320,
  height: 320,
  inlineSpot: true,
};

function resolveAssetsDir(): string {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const candidate = path.resolve(here, '..', 'assets', 'images');
  if (fs.existsSync(candidate)) return candidate;
  return path.resolve(process.cwd(), 'src', 'assets', 'images');
}

function loadPlateFromDisk(bp: NodePlateBlueprint, assetsDir: string): GeometricPlate {
  const fullPath = path.join(assetsDir, bp.assetFile);
  const buf = fs.readFileSync(fullPath);
  const bytes = new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength);
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const base64 = buf.toString('base64');
  return {
    id: bp.id,
    filename: bp.filename,
    mimeType: 'image/jpeg',
    src: `images/${bp.filename}`,
    title: bp.title,
    caption: bp.caption,
    alt: bp.alt,
    width: bp.width,
    height: bp.height,
    inlineSpot: bp.inlineSpot,
    pngBytes: copy,
    base64,
    dataUrl: `data:image/jpeg;base64,${base64}`,
    isLoaded: true,
  };
}

let cachedFull: GeometricPlate[] | null = null;
let cachedSmall: GeometricPlate[] | null = null;

/**
 * Synchronously loads real JPEG plates from local disk (no network calls, no browser APIs).
 * - `small`: returns the compact 320x320 archival plate (plate-05) so 58 languages stay well under 40 MB.
 * - `full`: returns all 5 full-resolution archival plates (plate-01 through plate-05).
 */
export function loadNodePlates(size: CorpusSize = 'full'): GeometricPlate[] {
  const assetsDir = resolveAssetsDir();
  if (size === 'small') {
    if (!cachedSmall) {
      cachedSmall = [loadPlateFromDisk(SMALL_NODE_PLATE, assetsDir)];
    }
    return cachedSmall;
  }
  if (!cachedFull) {
    cachedFull = FULL_NODE_PLATES.map((bp) => loadPlateFromDisk(bp, assetsDir));
  }
  return cachedFull;
}
