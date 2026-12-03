import {
  ChekhovArtifactArc,
  ManuscriptLanguage,
  SeriesCharacterProfile,
  SeriesVolumeNumber,
  VolumeHandoffBridge,
} from '../types/manuscript';
import {
  EUROPEAN_SERIES_TITLES,
  EUROPEAN_VOL1_SUBTITLES,
  EUROPEAN_VOL1_TAGS,
  EUROPEAN_VOL1_TITLES,
  EUROPEAN_VOL2_SUBTITLES,
  EUROPEAN_VOL2_TAGS,
  EUROPEAN_VOL2_TITLES,
  EUROPEAN_VOL3_SUBTITLES,
  EUROPEAN_VOL3_TAGS,
  EUROPEAN_VOL3_TITLES,
} from './europeanLanguagePacks';

export interface VolumeChapterSpec {
  id: string;
  num: number;
  roman: string;
  stationCode: string;
  protagonist: string;
  counterpart: string;
  plateId: string;
  title: string;
  dateline: string;
  location: string;
  artifact: string;
  transitDetail: string;
  leadIn: string;
  openingRest: string;
  continuityBeat: string;
  callbackLabel: string;
}

export interface SeriesVolumeInfo {
  volumeNumber: SeriesVolumeNumber;
  roman: 'I' | 'II' | 'III';
  slug: string;
  isbn: string;
  timelineSpan: string;
  primaryRoute: string;
  titleEn: string;
  subtitleEn: string;
  localizedTitle: Record<ManuscriptLanguage, string>;
  localizedSubtitle: Record<ManuscriptLanguage, string>;
  localizedVolumeTag: Record<ManuscriptLanguage, string>;
  synopsis: string;
  handoffHeading: string;
  handoffIntro: string;
  chapters?: VolumeChapterSpec[]; // Vol II & Vol III define distinct 12-chapter itineraries; Vol I uses localized base pack + Vol I continuity beats
}

export const SERIES_TITLE_BY_LANG: Record<ManuscriptLanguage, string> = {
  en: 'The Meridian Dossier Trilogy',
  de: 'Die Meridian-Dossier-Trilogie',
  zh: '子午线档案三部曲',
  'zh-tw': '子午線檔案三部曲',
  hi: 'मध्याह्न अभिलेख त्रयी',
  mr: 'मध्यान्ह दस्तऐवज त्रयी',
  ja: '子午線台帳三部作',
  fr: 'Trilogie du Dossier Méridien',
  es: 'Trilogía del Expediente Meridiano',
  ar: 'ثلاثية ملف خط الزوال',
  ru: 'Трилогия «Меридианное досье»',
  ko: '자오선 기록 삼부작',
  he: 'טרילוגיית תיק המרידיאן',
  fa: 'سه‌گانه پرونده نصف‌النهار',
  th: 'ไตรภาคแฟ้มเส้นเมอริเดียน',
  vi: 'Bộ ba Hồ sơ Kinh tuyến',
  bn: 'মধ্যাহ্ন নথি ত্রয়ী',
  el: 'Η Τριλογία του Φακέλου του Μεσημβρινού',
  pt: 'Trilogia do Dossiê Meridiano',
  ta: 'மத்தியரேகை ஆவண முத்தொகுப்பு',
  te: 'మధ్యాహ్న రేఖా పత్ర త్రయం',
  kn: 'ಮಧ್ಯಾಹ್ನ ರೇಖಾ ದಾಖಲೆ ತ್ರಯ',
  ml: 'മധ്യരേഖാ രേഖാ ത്രയം',
  gu: 'મધ્યાહ્ન અભિલેખ ત્રયી',
  pa: 'ਮਧਿਆਹਨ ਪੁਰਾਲੇਖ ਤ੍ਰੈਲੜੀ',
  or: 'ମଧ୍ୟାହ୍ନ ଅଭିଲେଖ ତ୍ରୟୀ',
  as: 'মধ্যাহ্ন অভিলেখ ত্ৰয়ী',
  ur: 'سہ جلدی نصف النہار دستاویز',
  sa: 'मध्याह्नाभिलेखत्रयी',
  ks: 'مَریڈین دستاویز ترٛےٚ جلد',
  sd: 'نصف النهار دستاويز ٽي جلد',
  ne: 'मध्याह्न अभिलेख त्रयी',
  kok: 'मध्याह्न अभिलेख त्रयी',
  mai: 'मध्याह्न अभिलेख त्रयी',
  doi: 'मध्याह्न अभिलेख त्रयी',
  brx: 'मेरिडियन लिरबिलाइ थाम खोन्दो',
  mni: 'ꯃꯦꯔꯤꯗꯤꯌꯟ ꯂꯥꯏꯔꯤꯛ ꯑꯍꯨꯝ',
  sat: 'ᱢᱮᱨᱤᱰᱤᱭᱟᱱ ᱯᱩᱛᱷᱤ ᱯᱮ ᱦᱟᱹᱴᱤᱧ',
  ...EUROPEAN_SERIES_TITLES,
};

// Native localized chapter titles for Volumes II & III in German, Simplified Chinese & Traditional Chinese
export const VOLUME_CHAPTER_LOCALIZED_TITLES: Record<
  2 | 3,
  Partial<Record<ManuscriptLanguage, string[]>>
> = {
  2: {
    de: [
      'Vierzig Minuten nach dem Siegelbruch',
      'Die Zoll-Schwärzung von Chiasso',
      'Morgendliche Razzia in der Basler Gießerei',
      'Die Nonius-Kerbe von Venedig',
      'Schnee auf den Innsbrucker Gütergleisen',
      'Das Wasserzeichen der Papiermühle Lugano',
      'Der Buchbinderei-Dachboden in Bern',
      'Violette Tinte unter Überwachung',
      'Der zweite Nebel am Molo Audace',
      'Das Münchner Verrechnungs-Hauptbuch',
      'Das Amnestie-Angebot an der Bahnhofstraße',
      'Quarantäne-Verzögerung am Bahnknoten Bern',
    ],
    zh: [
      '封印破除后的四十分钟',
      '基亚索海关删节密件',
      '巴塞尔铸字厂黎明突袭',
      '威尼斯游标刻痕',
      '因斯布鲁克货运侧线积雪',
      '卢加诺造纸厂水印真相',
      '伯尔尼旧城装订阁楼',
      '监视下的紫罗兰档案墨迹',
      '奥达切码头的第二次晨雾',
      '慕尼黑清算所往来总账',
      '班霍夫大街的赦免交易',
      '伯尔尼铁路枢纽的检疫延误',
    ],
    'zh-tw': [
      '封印破除後的四十分鐘',
      '基亞索海關刪節密件',
      '巴塞爾鑄字廠黎明突襲',
      '威尼斯游標刻痕',
      '因斯布魯克貨運側線積雪',
      '盧加諾造紙廠浮水印真相',
      '伯恩舊城裝訂閣樓',
      '監視下的紫羅蘭檔案墨跡',
      '奧達切碼頭的第二次晨霧',
      '慕尼黑清算所往來總帳',
      '班霍夫大街的赦免交易',
      '伯恩鐵路樞紐的檢疫延誤',
    ],
  },
  3: {
    de: [
      'Tagesanbruch im Kantonsarchiv Cornavin',
      'Das Komparator-Protokoll von Bern',
      'Die entsiegelte Gießereikammer',
      'Das Stuttgarter Fernschreib-Protokoll',
      'Rückkehr an den Moldau-Hydrographietisch',
      'Die zwölf Nachtigallen',
      'Das rückwärts gezählte Grazer Frachtbuch',
      'Rückkehr in Magazin IV an der Ringstraße',
      'Der nasse Probedruck der Matrize von 1938',
      'Das doppelte Siegel-Gesenk am Ostkai',
      'Die 0,03-Millimeter-Übereinstimmung',
      'Die angehaltene Taschenuhr von 04:17:30',
    ],
    zh: [
      '科尔纳万档案馆的破晓时分',
      '伯尔尼比长仪检验规程',
      '启封的巴塞尔铸字厂金库',
      '斯图加特电传中继日志',
      '重返伏尔塔瓦水文档案台',
      '十二枚夜莺页边密记',
      '格拉茨逆序货运总账',
      '重回环城大道第四书库',
      '一九三八年铜版母模湿墨试印',
      '东煤码头的双份铅封钢模',
      '零点零三毫米的游标咬合',
      '停在零四时十七分三十秒的怀表',
    ],
    'zh-tw': [
      '科爾納萬檔案館的破曉時分',
      '伯恩比長儀檢驗規程',
      '啟封的巴塞爾鑄字廠金庫',
      '斯圖加特電傳中繼日誌',
      '重返伏爾塔瓦水文檔案台',
      '十二枚夜鶯頁邊密記',
      '格拉茨逆序貨運總帳',
      '重回環城大道第四書庫',
      '一九三八年銅版母模濕墨試印',
      '東煤碼頭的雙份鉛封鋼模',
      '零點零三毫米的游標咬合',
      '停在零四時十七分三十秒的懷錶',
    ],
  },
};

export const SERIES_CHARACTERS: SeriesCharacterProfile[] = [
  {
    id: 'char-lindholm',
    name: 'Henrik Lindholm',
    role: 'Senior Cartographic Archivist',
    physicalTell:
      'Left-handed draftsman’s Prussian-blue ink smudge along the third knuckle; wears a linen splint on his left wrist after the Trieste pier altercation in Volume I.',
    moralArcSummary:
      'Begins as a cautious Vienna vault custodian who trusts official seals; by Volume II operates off-ledger under a burned alias; by Volume III chooses public testimony over institutional secrecy.',
    volumes: {
      1: {
        location: 'Vienna → Gotthard → Zurich',
        stationCode: 'VIE-04',
        aliasStatus: 'Official Archive Credentials (Compromised Ch. X)',
        physicalState: 'Hairline left wrist fracture sustained boarding the Trieste steamer (Ch. III); severe sleep deficit.',
        carriedArtifacts: [
          'Engraved Brass Dividers (Vernier 14-B)',
          'Hollow-Spine 1938 Meridian Ledger',
          '420 CHF Emergency Transit Reserve',
        ],
        knowledgeEarned:
          'Measures the 0.42° Adriatic longitude shift firsthand; discovers the copperplate punch is post-war; learns Nadine Orell delayed the Zurich vault seal.',
        moralEvolution:
          'Removes an original folio from the Ringstrasse stacks without signing a requisition slip—his first irreversible break with archival doctrine.',
        keyChapterId: 'ch-01',
      },
      2: {
        location: 'Zurich → Milan → Bern → Geneva',
        stationCode: 'ZRH-11',
        aliasStatus: 'Burned Passport ("H. Lindner", flagged at Chiasso & Basel)',
        physicalState: 'Left wrist still taped in elastic bandage; frostbite numbness in fingertips after crossing Simplon Pass.',
        carriedArtifacts: [
          'Engraved Brass Dividers (Vernier 14-B)',
          'Micro-etched Vernier Key Sheet',
          'Marta’s Annotated Trieste Tide Table',
        ],
        knowledgeEarned:
          'Deduces from Emil Varga’s reversed freight numbers that the Gotthard seal was swapped inside Zurich; confirms Tomas Berek’s workshop was raided.',
        moralEvolution:
          'Refuses a quiet amnesty offered by the Geneva Committee because accepting it would leave Marta Kováč exposed to border arrest.',
        keyChapterId: 'ch-01',
      },
      3: {
        location: 'Geneva → Prague → Vienna → Trieste',
        stationCode: 'GVA-15',
        aliasStatus: 'Public Witness under Canton Subpoena (Alias Retired)',
        physicalState: 'Splint removed; faint crescent scar along left wrist; exhausted from 46-hour winter rail loop.',
        carriedArtifacts: [
          'Engraved Brass Dividers (Matched to Original 1938 Matrix)',
          'Signed Triplicate Meridian Affidavit',
          'Nadine’s Violet-Ink Custody Ledger',
        ],
        knowledgeEarned:
          'Aligns the micro-etched vernier notch on his dividers with Berek’s rescued 1938 copper matrix, proving the exact date the counterfeit plate was struck.',
        moralEvolution:
          'Publishes the unredacted errata across all twelve harbor stations, accepting permanent expulsion from the imperial archive guild.',
        keyChapterId: 'ch-11',
      },
    },
  },
  {
    id: 'char-kovac',
    name: 'Marta Kováč',
    role: 'Hydrographic Cryptanalyst & Courier',
    physicalTell:
      'Pencils a three-stroke nightingale mark in the lower outer margin of verified sheets; always recalculates ferry tide windows before boarding any vessel.',
    moralArcSummary:
      'Starts as an analytical courier keeping strict operational distance; breaks neutrality in Volume I to warn a Trieste harbor clerk; becomes the strategic architect uniting all five operatives in Volumes II–III.',
    volumes: {
      1: {
        location: 'Brno → Trieste → Bern',
        stationCode: 'TRS-07',
        aliasStatus: 'Valid Czechoslovak Hydrographic Pass (Flagged Ch. XI)',
        physicalState: 'Uninjured; chronic coastal cough from three nights on Molo Audace.',
        carriedArtifacts: [
          'Trieste Plate 14-B Rubbing',
          '2B Graphite Pencil (Nightingale Margin Key)',
          'Adriatic Tide Table (Nov 1962)',
        ],
        knowledgeEarned:
          'Identifies the mismatched tidal soundings at Molo Audace; decodes the Cyrillic Danube sector header; learns Tomas Berek’s antimony assay.',
        moralEvolution:
          'Delays her own ferry escape to warn a young harbor telegraphist whose name appeared on the falsified manifest.',
        keyChapterId: 'ch-03',
      },
      2: {
        location: 'Venice → Innsbruck → Zurich → Lugano',
        stationCode: 'VCE-12',
        aliasStatus: 'Burned Brno Pass; travelling on expired Austrian rail voucher',
        physicalState: 'Shallow shoulder graze from Innsbruck railyard pursuit (Ch. V); hoarse voice.',
        carriedArtifacts: [
          'Nightingale-Marked Cipher Index',
          'Photostat of Varga’s Reversed Manifest',
          'Nadine’s Diplomatic Pouch Routing Slip',
        ],
        knowledgeEarned:
          'Discovers Emil Varga was tricked by his own directorate; intercepts the Lugano foundry invoice linking the forged lead alloy to Geneva.',
        moralEvolution:
          'Chooses to trust Inspector Varga at Innsbruck despite his Volume I pursuit, trading her cipher notes to save his freight ledger.',
        keyChapterId: 'ch-05',
      },
      3: {
        location: 'Prague → Vienna → Trieste → Geneva',
        stationCode: 'PRG-18',
        aliasStatus: 'Protected Diplomatic Courier (Canton Safe-Conduct)',
        physicalState: 'Shoulder healed with stiff range of motion; carries spare dry gloves in coat lining.',
        carriedArtifacts: [
          'Complete 12-Station Nightingale Margin Map',
          'Original Brno Hydrographic Counter-Seal',
          'Trieste Telegraph Tape Reel #408',
        ],
        knowledgeEarned:
          'Assembles every nightingale margin mark from Volumes I–II into a continuous bearing vector pointing straight to the covert financier’s Zurich clearing account.',
        moralEvolution:
          'Insists on placing the Trieste clerk’s testimony first in the final tribunal record so junior staff cannot be scapegoated.',
        keyChapterId: 'ch-06',
      },
    },
  },
  {
    id: 'char-berek',
    name: 'Dr. Tomas Berek',
    role: 'Foundry Metallurgist & Type Conservator',
    physicalTell:
      'Double-taps his brass micrometer caliper against the workbench before speaking; his childhood stammer vanishes completely whenever he recites alloy percentages or coordinates.',
    moralArcSummary:
      'A reclusive Basel craft scholar who wants only to protect historic matrices; after his foundry is ransacked at the Volume I→II bridge, he risks imprisonment to smuggle the authentic 1938 copper punch to Geneva.',
    volumes: {
      1: {
        location: 'Venice → Basel',
        stationCode: 'BSL-08',
        aliasStatus: 'Accredited Basel Type Foundry Conservator',
        physicalState: 'Acid-stained thumbs from nitric alloy testing; otherwise intact.',
        carriedArtifacts: [
          'Brass Micrometer Caliper (0.01 mm)',
          'Nitric Etch Assay Notebook',
          'Antimony Sample Vial (4.2% vs 6.1%)',
        ],
        knowledgeEarned:
          'Proves metallurgically that the disputed Adriatic copperplate was cast with post-1959 4.2% antimony lead rather than 1938’s 6.1% formula.',
        moralEvolution:
          'Hides the authentic 1938 copper punch matrix inside a scrap-lead galley tray instead of surrendering it to the Zurich inspectorate.',
        keyChapterId: 'ch-08',
      },
      2: {
        location: 'Basel → Lugano → Milan → Bern',
        stationCode: 'BSL-13',
        aliasStatus: 'Foundry Padlocked; living in Bern bindery attic',
        physicalState: 'Cracked spectacle lens taped at bridge; bruised ribs from the Basel night raid (Ch. III).',
        carriedArtifacts: [
          'Authentic 1938 Copperplate Punch Matrix (6.1% Sb)',
          'Brass Micrometer Caliper',
          'Watermark Beta-Radiograph Plates',
        ],
        knowledgeEarned:
          'Matches paper-mill rag watermarks from Nadine’s Zurich vault samples to a 1961 Lugano press run, proving the falsified ledger was bound only fourteen months earlier.',
        moralEvolution:
          'Abandons academic neutrality and agrees to testify in open session alongside Henrik and Marta despite threats to his guild pension.',
        keyChapterId: 'ch-03',
      },
      3: {
        location: 'Bern → Vienna → Geneva',
        stationCode: 'BRN-16',
        aliasStatus: 'Expert Witness before Geneva Hydrographic Tribunal',
        physicalState: 'Replacement wire-rim spectacles; steady hands on the comparator microscope.',
        carriedArtifacts: [
          'Authentic 1938 Copperplate Punch Matrix',
          'Spectrographic Alloy Calibration Curves',
          'Matched Vernier Impression Block',
        ],
        knowledgeEarned:
          'Demonstrates under oath that Henrik’s brass dividers and the 1938 matrix share the exact 0.03 mm master-engraver burin burr.',
        moralEvolution:
          'Establishes an open public archive in Basel so future hydrographic plates can never be altered behind closed doors.',
        keyChapterId: 'ch-09',
      },
    },
  },
  {
    id: 'char-orell',
    name: 'Agent Nadine Orell',
    role: 'Swiss Vault & Diplomatic Pouch Auditor',
    physicalTell:
      'Synchronizes her silver pocket chronometer against station master clocks to the half-second; logs every chain-of-custody entry exclusively in violet archival ink.',
    moralArcSummary:
      'Begins Volume I as an uncompromising Swiss proceduralist; violates vault protocol in Volume I Ch. XI to delay sealing Henrik’s file; suffers demotion and internal surveillance in Volume II before turning public whistleblower in Volume III.',
    volumes: {
      1: {
        location: 'Venice → Gotthard → Zurich',
        stationCode: 'ZRH-03',
        aliasStatus: 'Senior Vault Auditor (Internal Review Opened Ch. XII)',
        physicalState: 'Uninjured; meticulous composure beginning to fray by Gotthard crossing.',
        carriedArtifacts: [
          'Silver Pocket Chronometer (0.5 s Drift Calibration)',
          'Violet-Ink Archival Fountain Pen',
          'Vault Key Ring #09',
        ],
        knowledgeEarned:
          'Spots an unauthorized midnight entry in the Zurich vault register signed with a backdated Geneva customs stamp.',
        moralEvolution:
          'Deliberately holds the diplomatic wax seal for 18 minutes past the 22:00 curfew so Henrik can exit Zurich Hauptbahnhof.',
        keyChapterId: 'ch-06',
      },
      2: {
        location: 'Zurich → Bern → Geneva',
        stationCode: 'GVA-14',
        aliasStatus: 'Suspended from Vault Clearance; under Directorate Tail',
        physicalState: 'Migraine fatigue from 24-hour surveillance; wears dark wool coat to blend on Bern trams.',
        carriedArtifacts: [
          'Silver Pocket Chronometer',
          'Duplicate Violet-Ink Custody Stubs (Vol I Ch. XI)',
          'Diplomatic Pouch Routing Matrix',
        ],
        knowledgeEarned:
          'Learns her suspension was triggered by the very director who authorized the backdated stamp; traces the forged stamp to a Geneva clearing house.',
        moralEvolution:
          'Accepts the irreversible loss of her Swiss federal career and passes the pouch routing schedule directly to Marta Kováč.',
        keyChapterId: 'ch-08',
      },
      3: {
        location: 'Geneva → Trieste → Geneva',
        stationCode: 'GVA-20',
        aliasStatus: 'Whistleblower & Co-Signatory of Final Meridian Dossier',
        physicalState: 'Calm, sleep-deprived; chronometer glass cracked during Trieste quay sprint.',
        carriedArtifacts: [
          'Original Violet-Ink Custody Ledger',
          'Cracked Silver Pocket Chronometer (Stopped at 04:17:30)',
          'Geneva Clearing House Wire Receipts',
        ],
        knowledgeEarned:
          'Correlates the chronometer timestamp of the Vol I midnight vault entry with the Vienna telegraph relay cutoff logged by Henrik.',
        moralEvolution:
          'Refuses sealed-chamber settlement and enters her complete violet-ink audit log into the public treaty record.',
        keyChapterId: 'ch-12',
      },
    },
  },
  {
    id: 'char-varga',
    name: 'Inspector Emil Varga',
    role: 'Rail Freight & Border Examiner',
    physicalTell:
      'Feeds stray harbor and railyard dogs along his 05:30 dawn patrol; writes six-digit freight waybill numbers right-to-left to catch forged checksum digits.',
    moralArcSummary:
      'Enters Volume I as Henrik’s dogged rail-border pursuer; discovers in Volume II that his own freight seals were counterfeited by his superior; turns into the team’s indispensable logistical shield in Volume III.',
    volumes: {
      1: {
        location: 'Graz → Basel → Gotthard',
        stationCode: 'GRZ-02',
        aliasStatus: 'Active Customs & Rail Freight Inspector',
        physicalState: 'Bruised right knuckles from prying open a jammed Gotthard baggage car latch (Ch. IX).',
        carriedArtifacts: [
          'Backwards-Numbered Freight Seal Ledger',
          'Lead Seal Pliers (Stamp GRZ-02)',
          'Waxed Canvas Dog-Biscuit Tin',
        ],
        knowledgeEarned:
          'Notices the Gotthard crate carrying Henrik’s ledger bore a Graz stamp that never left his own desk drawer.',
        moralEvolution:
          'Hesitates before telegraphing Henrik’s arrest warrant at Basel, filing a provisional customs hold instead.',
        keyChapterId: 'ch-02',
      },
      2: {
        location: 'Innsbruck → Trieste → Bern',
        stationCode: 'INN-12',
        aliasStatus: 'Reassigned to Night Freight Sidings (Under Watch)',
        physicalState: 'Right knuckles scarred; limps slightly on left knee from icy Innsbruck ballast.',
        carriedArtifacts: [
          'Backwards-Numbered Freight Seal Ledger',
          'Confiscated Duplicate GRZ-02 Seal Die',
          'Trieste Pier Dawn Patrol Schedule',
        ],
        knowledgeEarned:
          'Catches a courier substituting lead seals at Innsbruck using a duplicate die; after Marta pulls his ledger from the snow, he learns the entire falsification chain.',
        moralEvolution:
          'Crosses from institutional pursuer to active ally, falsifying a routine quarantine delay so Henrik and Berek can clear the Bern railhead.',
        keyChapterId: 'ch-09',
      },
      3: {
        location: 'Prague → Graz → Trieste',
        stationCode: 'TRS-21',
        aliasStatus: 'Resigned Inspector Acting as Independent Harbor Escort',
        physicalState: 'Knee brace under wool trousers; still carries biscuits for the Molo Audace strays.',
        carriedArtifacts: [
          'Duplicate GRZ-02 Seal Die (Exhibit 4)',
          'Complete 1962–1963 Reversed Waybill Ledger',
          'Molo Audace Gate Key',
        ],
        knowledgeEarned:
          'Uses his dawn patrol timing and stray-dog watch pattern to spot two unmarked customs agents waiting at Molo Audace—routing Henrik and Nadine onto the eastern coal quay instead.',
        moralEvolution:
          'Submits his badge alongside the duplicate seal die, closing the corruption inquiry he started in Graz four months earlier.',
        keyChapterId: 'ch-10',
      },
    },
  },
];

export const CHEKHOV_ARTIFACTS: ChekhovArtifactArc[] = [
  {
    id: 'chk-dividers',
    name: 'Henrik’s Engraved Brass Dividers (Vernier 14-B)',
    category: 'Instrument / Physical Key',
    planted: {
      volume: 1,
      chapterId: 'ch-01',
      detail:
        'Henrik pockets his grandfather’s Vienna brass dividers when leaving Stack IV; an unusual 0.03 mm vernier notch is noted on the inner leg.',
    },
    escalated: {
      volume: 2,
      chapterId: 'ch-04',
      detail:
        'In Milan, Henrik discovers the vernier notch is not wear damage—it matches the spacing of the deleted Adriatic depth soundings.',
    },
    payoff: {
      volume: 3,
      chapterId: 'ch-11',
      detail:
        'Under Dr. Berek’s comparator microscope in Geneva, the dividers’ micro-engraved burin notch locks 1:1 onto the rescued 1938 copper matrix, proving forgery beyond appeal.',
    },
  },
  {
    id: 'chk-matrix',
    name: 'Original 1938 Copperplate Punch Matrix (6.1% Antimony)',
    category: 'Metallurgical Proof',
    planted: {
      volume: 1,
      chapterId: 'ch-08',
      detail:
        'Dr. Berek detects a 1.9% antimony discrepancy in Basel and hides the authentic 1938 punch inside a scrap-lead galley tray.',
    },
    escalated: {
      volume: 2,
      chapterId: 'ch-03',
      detail:
        'After his Basel foundry is raided on Nov 26, Berek smuggles the heavy copper matrix across the alpine rail line to Bern wrapped in rag-paper proofs.',
    },
    payoff: {
      volume: 3,
      chapterId: 'ch-09',
      detail:
        'Berek strikes a live wet-ink proof from the 1938 matrix before the tribunal, visually superimposing the true coastline over the 1961 counterfeit plate.',
    },
  },
  {
    id: 'chk-nightingale',
    name: 'Marta’s Three-Stroke Nightingale Margin Marks',
    category: 'Behavioral Tell / Cipher',
    planted: {
      volume: 1,
      chapterId: 'ch-03',
      detail:
        'Marta leaves her habitual penciled nightingale glyph in the margin of verified hydrographic rubbings at Trieste.',
    },
    escalated: {
      volume: 2,
      chapterId: 'ch-06',
      detail:
        'When Marta’s Brno passport is burned, Henrik recognizes her tiny margin glyph on an intercepted Zurich routing slip and realizes she is alive in Lugano.',
    },
    payoff: {
      volume: 3,
      chapterId: 'ch-06',
      detail:
        'All twelve margin nightingales collected across Volumes I–II encode angular offsets that triangulate the covert Zurich clearing vault.',
    },
  },
  {
    id: 'chk-seal-die',
    name: 'Inspector Varga’s Backwards-Numbered Freight Ledger & Duplicate GRZ-02 Die',
    category: 'Forensic Chain of Custody',
    planted: {
      volume: 1,
      chapterId: 'ch-02',
      detail:
        'Varga records Graz freight waybills backwards to catch digit transpositions and spots an impossible GRZ-02 seal on the Gotthard crate.',
    },
    escalated: {
      volume: 2,
      chapterId: 'ch-05',
      detail:
        'At Innsbruck railyard, Varga confiscates the counterfeit GRZ-02 lead-seal pliers; Marta rescues his reversed ledger during the chase.',
    },
    payoff: {
      volume: 3,
      chapterId: 'ch-10',
      detail:
        'Varga’s reversed checksum sequence exposes the exact night-shift clerk and senior directorate signature that ordered every border swap.',
    },
  },
  {
    id: 'chk-chronometer',
    name: 'Nadine’s Silver Pocket Chronometer & Violet-Ink Custody Ledger',
    category: 'Chronological Anchor',
    planted: {
      volume: 1,
      chapterId: 'ch-06',
      detail:
        'Nadine logs every Zurich vault access in violet archival ink synced to the half-second on her silver chronometer.',
    },
    escalated: {
      volume: 2,
      chapterId: 'ch-08',
      detail:
        'Suspended after her 18-minute Vol I protocol breach, Nadine preserves carbon copies of the violet-ink stubs showing a backdated midnight vault entry.',
    },
    payoff: {
      volume: 3,
      chapterId: 'ch-12',
      detail:
        'The chronometer—cracked and stopped at 04:17:30 during the Trieste quay ambush—corroborates the exact Vienna telegraph outage window in the tribunal record.',
    },
  },
];

export const VOLUME_HANDOFF_BRIDGES: VolumeHandoffBridge[] = [
  {
    fromVolume: 1,
    toVolume: 2,
    handoffTimestamp: '19 November 1962 · 22:40 CET',
    handoffLocation: 'Zurich Hauptbahnhof, Platform 14 (Southbound Simplon Night Train)',
    transitWindow: '18-minute window created by Nadine Orell’s deliberate vault-seal delay in Vol I Ch. XI',
    summary:
      'Volume II opens forty minutes after Volume I’s closing train whistle—with zero resets. Henrik Lindholm boards the Milan sleeper with his left wrist still splinted from Trieste, his Vienna credentials flagged, and 420 CHF left in his coat.',
    falloutPoints: [
      'Nadine Orell is placed under internal Directorate review within 6 hours for breaking the 22:00 vault curfew.',
      'Dr. Tomas Berek’s Basel workshop is inspected at dawn on Nov 20, forcing him to smuggle the 1938 copper matrix south.',
      'Marta Kováč’s Czechoslovak hydrographic pass is flagged at Venice customs, severing her official Brno mail drop.',
      'Inspector Emil Varga files a provisional customs hold instead of an arrest warrant, prompting his punitive transfer to Innsbruck night sidings.',
    ],
    carriedInventory: [
      'Engraved Brass Dividers (Henrik)',
      'Hollow-Spine 1938 Meridian Ledger (Henrik)',
      'Trieste Plate 14-B Rubbing & 2B Nightingale Pencil (Marta)',
      '6.1% Antimony Copper Punch Matrix (Tomas Berek)',
      'Violet-Ink Vault Custody Carbon Stubs (Nadine Orell)',
      'Backwards-Numbered Freight Seal Ledger (Emil Varga)',
    ],
  },
  {
    fromVolume: 2,
    toVolume: 3,
    handoffTimestamp: '28 December 1962 · 06:15 CET',
    handoffLocation: 'Geneva Cornavin Station — Canton Archival Annex',
    transitWindow: '11 hours after the Bern railhead quarantine delay engineered by Emil Varga in Vol II Ch. XII',
    summary:
      'Volume III opens at daybreak the morning after Volume II’s Geneva arrival. All five operatives—formerly divided across archives, borders, and agencies—converge with bruised bodies, burned passports, and every piece of physical proof needed for the winter tribunal.',
    falloutPoints: [
      'Marta Kováč carries a healing shoulder graze from the Innsbruck railyard ambush and relies on a Canton safe-conduct pass.',
      'Dr. Tomas Berek’s spectacles are taped at the bridge and his Basel foundry remains padlocked pending tribunal findings.',
      'Nadine Orell has forfeited her federal vault clearance and operates openly as a sworn witness with violet-ink originals.',
      'Inspector Emil Varga has confiscated the duplicate GRZ-02 seal die and walks with a left-knee brace from icy ballast.',
    ],
    carriedInventory: [
      'Complete 12-Station Nightingale Bearing Vector (Marta + Henrik)',
      'Authentic 1938 Copper Matrix + Lugano 1961 Watermark Radiographs (Tomas Berek)',
      'Duplicate GRZ-02 Lead-Seal Pliers + Reversed Waybill Ledger (Emil Varga)',
      'Violet-Ink Vault Originals + Geneva Clearing House Wire Receipts (Nadine Orell)',
    ],
  },
];

// Volume II: 12 distinct chapters (Nov 19 – Dec 28, 1962) continuing directly from Vol I Ch. XII
const VOLUME_2_CHAPTERS: VolumeChapterSpec[] = [
  {
    id: 'ch-01',
    num: 1,
    roman: 'I',
    stationCode: 'ZRH-11',
    protagonist: 'Henrik Lindholm',
    counterpart: 'Agent Nadine Orell',
    plateId: 'plate-04',
    title: 'Forty Minutes Past the Seal',
    dateline: '19 November 1962 · 22:40 CET',
    location: 'Zurich Hauptbahnhof → Chiasso',
    artifact: 'Hollow-Spine 1938 Ledger & Splinted Wrist',
    transitDetail: 'Simplon Night Express · 3h 45m to Chiasso border post',
    leadIn: 'Forty minutes after',
    openingRest:
      'Nadine Orell delayed the Zurich vault wax seal in Volume I, Henrik Lindholm gripped the cold brass rail of Platform 14 with his uninjured right hand, feeling the elastic bandage tighten around his Trieste wrist fracture as the Milan sleeper hissed through freezing mist.',
    continuityBeat:
      'Series Continuity Bridge (Vol I → Vol II): Carrying the exact 420 CHF reserve, left-wrist splint from Trieste (Vol I Ch. III), and brass dividers from Vienna (Vol I Ch. I), Henrik avoids the Chiasso passport clerk after noticing his "H. Lindner" cover matches a fresh teletype watch-list.',
    callbackLabel: 'Handoff from Vol I Ch. XI–XII (Zurich Vault Breach)',
  },
  {
    id: 'ch-02',
    num: 2,
    roman: 'II',
    stationCode: 'MIL-02',
    protagonist: 'Henrik Lindholm',
    counterpart: 'Marta Kováč',
    plateId: 'plate-01',
    title: 'The Chiasso Customs Redaction',
    dateline: '21 November 1962 · 07:15 CET',
    location: 'Milan Centrale Archive',
    artifact: 'Burned Alias Passport ("H. Lindner")',
    transitDetail: 'Lombardy Local Rail · 1h 10m south of Swiss frontier',
    leadIn: 'Beneath the vaulted',
    openingRest:
      'travertine arches of Milan Centrale, Henrik recognized Marta Kováč’s tiny three-stroke nightingale mark penciled in the lower corner of a timetable bulletin—proof that her Venice ferry crossing had cleared before the Adriatic fog closed the channel.',
    continuityBeat:
      'Character Interconnect: Marta’s habitual nightingale margin glyph (established in Vol I Ch. III) acts as an earned tradecraft signal without breaking the Knowledge Matrix; Henrik deduces her safe-house address solely from the tidal offset written beside the glyph.',
    callbackLabel: 'Nightingale Margin Tell (Planted Vol I Ch. III)',
  },
  {
    id: 'ch-03',
    num: 3,
    roman: 'III',
    stationCode: 'BSL-13',
    protagonist: 'Dr. Tomas Berek',
    counterpart: 'Inspector Emil Varga',
    plateId: 'plate-03',
    title: 'Dawn Raid at the Basel Foundry',
    dateline: '24 November 1962 · 05:50 CET',
    location: 'Basel Kleinbasel Pressroom',
    artifact: 'Original 1938 Copperplate Punch Matrix (6.1% Sb)',
    transitDetail: 'Rhine Tram & Freight Siding · 40m before station lock',
    leadIn: 'Before the morning',
    openingRest:
      'smelting pots warmed in Kleinbasel, Dr. Tomas Berek double-tapped his brass micrometer caliper three times against the galley bench—his lifelong stammer vanishing completely as he recited the 6.1% antimony certification while wrapping the original 1938 copper matrix in rag proofs.',
    continuityBeat:
      'Chekhov Escalation (1938 Copper Matrix): Because inspectors padlock Berek’s foundry following his Volume I Ch. VIII alloy assay, he flees south with cracked spectacles and bruised ribs, refusing to surrender the only surviving pre-war printing matrix.',
    callbackLabel: 'Basel Antimony Assay Fallout (Vol I Ch. VIII)',
  },
  {
    id: 'ch-04',
    num: 4,
    roman: 'IV',
    stationCode: 'VCE-12',
    protagonist: 'Henrik Lindholm',
    counterpart: 'Dr. Tomas Berek',
    plateId: 'plate-02',
    title: 'The Vernier Notch of Venice',
    dateline: '27 November 1962 · 14:20 CET',
    location: 'Venice Giudecca Bindery',
    artifact: 'Engraved Brass Dividers (0.03 mm Vernier Scale)',
    transitDetail: 'Milan–Venice Rapid · 3h 20m across Po Valley',
    leadIn: 'Under low lagoon',
    openingRest:
      'light reflected off canal water, Henrik laid his grandfather’s engraved brass dividers beside Berek’s beta-radiograph paper plates and realized the 0.03 mm notch on the inner leg was not accidental wear—it matched the exact deletion interval of the Adriatic depth soundings.',
    continuityBeat:
      'Chekhov Escalation (Brass Dividers): The micro-notch first observed in Vienna (Vol I Ch. I) now links Henrik’s family instrument directly to Berek’s 1938 copperplate burin geometry.',
    callbackLabel: 'Brass Dividers Vernier Discovery (Vol I Ch. I)',
  },
  {
    id: 'ch-05',
    num: 5,
    roman: 'V',
    stationCode: 'INN-12',
    protagonist: 'Marta Kováč',
    counterpart: 'Inspector Emil Varga',
    plateId: 'plate-04',
    title: 'Snow on the Innsbruck Sidings',
    dateline: '02 December 1962 · 05:30 CET',
    location: 'Innsbruck West Freight Yard',
    artifact: 'Confiscated Duplicate GRZ-02 Lead Seal Die',
    transitDetail: 'Brenner Pass Freight Line · 6h 15m over alpine grade',
    leadIn: 'Along the frosted',
    openingRest:
      'ballast of Innsbruck’s night freight sidings, Inspector Emil Varga was tossing dry biscuits to two stray yard dogs when a gloved courier tried to swap the customs lead seal on Car 408—and Marta Kováč stepped out of the switchman’s hut to retrieve Varga’s reversed waybill ledger from the snow.',
    continuityBeat:
      'Anti-Reset Turning Point: Reassigned to night sidings for hesitating on Henrik’s warrant in Volume I, Varga discovers a duplicate GRZ-02 seal die minted by his own directorate; Marta takes a shallow shoulder graze while pulling him clear of the shunting locomotive.',
    callbackLabel: 'Varga’s Reversed Ledger & Duplicate Die (Vol I Ch. II & IX)',
  },
  {
    id: 'ch-06',
    num: 6,
    roman: 'VI',
    stationCode: 'LUG-06',
    protagonist: 'Marta Kováč',
    counterpart: 'Agent Nadine Orell',
    plateId: 'plate-05',
    title: 'The Lugano Paper Mill Watermark',
    dateline: '06 December 1962 · 11:05 CET',
    location: 'Lugano Cantonal Press Archive',
    artifact: '1961 Cotton-Rag Watermark Specimen',
    transitDetail: 'Gotthard Southbound Mail Coach · 4h 30m via Bellinzona',
    leadIn: 'Held flat against',
    openingRest:
      'a frosted north window in Lugano, the rag-paper invoice Nadine Orell smuggled out of Zurich revealed a twin-crown watermark that entered production in September 1961—shattering the official claim that the disputed ledger had lain undisturbed since 1938.',
    continuityBeat:
      'Knowledge Matrix Sync: Neither Marta nor Nadine guesses the printer’s identity; they cross-index the 1961 watermark wire-mark against Tomas Berek’s paper catalogue and Lugano customs excise receipts.',
    callbackLabel: 'Watermark Forgery Dated to Sept 1961',
  },
  {
    id: 'ch-07',
    num: 7,
    roman: 'VII',
    stationCode: 'BRN-14',
    protagonist: 'Dr. Tomas Berek',
    counterpart: 'Henrik Lindholm',
    plateId: 'plate-03',
    title: 'The Bindery Attic in Bern',
    dateline: '10 December 1962 · 19:40 CET',
    location: 'Bern Old Town Bindery',
    artifact: 'Sewn Signature & Adhesive Chemical Log',
    transitDetail: 'Lötschberg Tunnel Local · 2h 55m through alpine snow',
    leadIn: 'Above the smell',
    openingRest:
      'of boiled bone glue and linen thread in a Bern attic, Tomas Berek adjusted his taped wire-rim spectacles and proved that the counterfeit signatures had been kettle-stitched on a post-war Smyth machine rather than hand-sewn in pre-war Vienna.',
    continuityBeat:
      'Physical Continuity: Berek’s taped spectacles from the Basel raid and Henrik’s left-handed ink smudges on the binding comparison charts carry forward visibly through the Bern attic audit.',
    callbackLabel: 'Post-War Smyth Stitching Proof',
  },
  {
    id: 'ch-08',
    num: 8,
    roman: 'VIII',
    stationCode: 'GVA-14',
    protagonist: 'Agent Nadine Orell',
    counterpart: 'Marta Kováč',
    plateId: 'plate-01',
    title: 'Violet Ink Under Surveillance',
    dateline: '14 December 1962 · 16:12 CET',
    location: 'Geneva Rue du Rhône Tramline',
    artifact: 'Violet-Ink Vault Custody Carbon Stubs',
    transitDetail: 'Bern–Geneva Intercity · 1h 52m along Lake Geneva',
    leadIn: 'Checking her silver',
    openingRest:
      'pocket chronometer against the Cornavin platform master clock to the half-second, Nadine Orell slipped three violet-ink carbon stubs inside Marta Kováč’s coat pocket while two Directorate watchers paused behind a newspaper kiosk.',
    continuityBeat:
      'Anti-Reset Moral Cost: Suspended from vault clearance because of her 18-minute delay in Volume I Ch. XI, Nadine accepts permanent career ruin to deliver the proof of a backdated midnight vault entry.',
    callbackLabel: 'Nadine’s Vol I Protocol Breach & Violet-Ink Stubs',
  },
  {
    id: 'ch-09',
    num: 9,
    roman: 'IX',
    stationCode: 'TRS-15',
    protagonist: 'Inspector Emil Varga',
    counterpart: 'Henrik Lindholm',
    plateId: 'plate-02',
    title: 'The Second Fog at Molo Audace',
    dateline: '18 December 1962 · 05:45 CET',
    location: 'Trieste Harbor Coal Quay',
    artifact: 'Trieste Telegraph Tape Reel #408',
    transitDetail: 'Overnight Alpine-Adriatic Freight · 8h 10m via Villach',
    leadIn: 'Limping slightly on',
    openingRest:
      'his bruised left knee from Innsbruck, Inspector Emil Varga walked the wet stone pier at Molo Audace before sunrise, pausing to feed the black terrier near bollard six while signaling Henrik toward the harbor telegraph office where Marta’s young clerk still kept the November tape reel.',
    continuityBeat:
      'Volume I Payoff Seed: The junior telegraph clerk whom Marta broke protocol to warn in Volume I Ch. III preserves the unredacted November relay tape and hands it directly to Henrik and Varga.',
    callbackLabel: 'Trieste Clerk Saved in Vol I Ch. III',
  },
  {
    id: 'ch-10',
    num: 10,
    roman: 'X',
    stationCode: 'MUC-04',
    protagonist: 'Marta Kováč',
    counterpart: 'Dr. Tomas Berek',
    plateId: 'plate-05',
    title: 'The Munich Clearing House Ledger',
    dateline: '21 December 1962 · 13:30 CET',
    location: 'Munich Maximilianstrasse',
    artifact: 'Cross-Border Clearing Wire Receipts',
    transitDetail: 'Innsbruck–Munich Express · 2h 05m across Bavarian border',
    leadIn: 'Comparing the wire',
    openingRest:
      'reference numbers against Emil Varga’s reversed freight manifest, Marta Kováč traced the Lugano paper invoice to a numbered clearing syndicate in Geneva whose signatory had chaired the 1961 Adriatic Maritime Boundary subcommittee.',
    continuityBeat:
      'Adversary Motive Clarified: The forged meridian shifts a submerged Adriatic cable corridor 0.42° east—giving the clearing syndicate exclusive salvage and transit-tariff leverage without firing a single shot.',
    callbackLabel: 'Economic Motive Behind the 0.42° Meridian Shift',
  },
  {
    id: 'ch-11',
    num: 11,
    roman: 'XI',
    stationCode: 'ZRH-16',
    protagonist: 'Henrik Lindholm',
    counterpart: 'Agent Nadine Orell',
    plateId: 'plate-01',
    title: 'The Amnesty Offer on Bahnhofstrasse',
    dateline: '24 December 1962 · 18:05 CET',
    location: 'Zurich Bahnhofstrasse Annex',
    artifact: 'Unsigned Amnesty Stipulation',
    transitDetail: 'Munich–Zurich Evening Train · 4h 25m via Lindau',
    leadIn: 'Across a polished',
    openingRest:
      'walnut conference table while Christmas Eve bells rang over Zurich, a senior Archive Director slid a clean passport and full restoration of rank toward Henrik Lindholm—on the sole condition that he declare Marta Kováč’s Trieste rubbings unauthorized fabrications.',
    continuityBeat:
      'Anti-Reset Refusal: Henrik places his splinted left wrist beside the unsigned amnesty paper, declines restoration of clearance, and leaves the room with Nadine Orell under open winter surveillance.',
    callbackLabel: 'Henrik Rejects Convenient Reset / Amnesty',
  },
  {
    id: 'ch-12',
    num: 12,
    roman: 'XII',
    stationCode: 'BRN-17',
    protagonist: 'Inspector Emil Varga',
    counterpart: 'Henrik Lindholm',
    plateId: 'plate-04',
    title: 'Quarantine Delay at the Bern Railhead',
    dateline: '27 December 1962 · 19:15 CET',
    location: 'Bern Freight Junction → Geneva',
    artifact: 'Quarantine Hold Order #1962-B',
    transitDetail: 'Bern–Geneva Night Mail · 1h 55m arrival at Cornavin',
    leadIn: 'Writing the six-digit',
    openingRest:
      'waybill number backwards across the carbon quarantine slip, Inspector Emil Varga stalled the Directorate pursuit coach on Siding Three for eleven critical minutes—giving Henrik, Marta, Tomas, and Nadine the window to reach Geneva Cornavin before dawn.',
    continuityBeat:
      'Volume II → Volume III Bridge: All five interconnected characters survive into the final volume carrying the physical proof, burned passes, and unhealed wounds into the 28 December Geneva convergence.',
    callbackLabel: 'Direct Handoff to Vol III Ch. I (28 Dec 1962 · 06:15 CET)',
  },
];

// Volume III: 12 distinct chapters (Dec 29, 1962 – Feb 14, 1963) paying off every planted Chekhov's Gun
const VOLUME_3_CHAPTERS: VolumeChapterSpec[] = [
  {
    id: 'ch-01',
    num: 1,
    roman: 'I',
    stationCode: 'GVA-15',
    protagonist: 'Henrik Lindholm',
    counterpart: 'Agent Nadine Orell',
    plateId: 'plate-01',
    title: 'Daybreak at Cornavin Annex',
    dateline: '29 December 1962 · 06:15 CET',
    location: 'Geneva Cantonal Archive Annex',
    artifact: 'Canton Subpoena & Triplicate Dossier',
    transitDetail: 'On foot from Cornavin Platform 3 · 11h after Bern hold',
    leadIn: 'Eleven hours after',
    openingRest:
      'Emil Varga’s quarantine delay at the Bern railhead closed Volume II, Henrik Lindholm unwrapped the elastic splint from his scarred left wrist on the stone steps of Geneva’s Cantonal Annex while Nadine Orell synchronized her chronometer to the 06:15 chime.',
    continuityBeat:
      'Series Continuity Bridge (Vol II → Vol III): Opens at exact daybreak after Vol II Ch. XII; all five characters now share a unified Knowledge Matrix and file formal Canton witness petitions.',
    callbackLabel: 'Handoff from Vol II Ch. XII (Bern Quarantine Hold)',
  },
  {
    id: 'ch-02',
    num: 2,
    roman: 'II',
    stationCode: 'BRN-18',
    protagonist: 'Dr. Tomas Berek',
    counterpart: 'Agent Nadine Orell',
    plateId: 'plate-03',
    title: 'The Comparator Bench Protocol',
    dateline: '03 January 1963 · 09:40 CET',
    location: 'Bern Metrology Laboratory',
    artifact: 'Spectrographic Alloy Calibration Curves',
    transitDetail: 'Geneva–Bern Morning Express · 1h 50m',
    leadIn: 'Double-tapping his',
    openingRest:
      'brass micrometer caliper twice against the slate microscope stage, Dr. Tomas Berek spoke without a trace of his childhood stammer as he logged the 6.1% antimony emission line of the authentic 1938 copper matrix beside the 4.2% Lugano forgery.',
    continuityBeat:
      'Character Tell & Science: Berek’s calibrated spectrographic curves turn his Vol I Basel suspicion and Vol II smuggling run into court-admissible metallurgical evidence.',
    callbackLabel: 'Alloy Proof Completed (Vol I Ch. VIII → Vol II Ch. III)',
  },
  {
    id: 'ch-03',
    num: 3,
    roman: 'III',
    stationCode: 'BSL-19',
    protagonist: 'Henrik Lindholm',
    counterpart: 'Inspector Emil Varga',
    plateId: 'plate-04',
    title: 'The Unsealed Foundry Vault',
    dateline: '07 January 1963 · 14:10 CET',
    location: 'Basel Kleinbasel Foundry',
    artifact: '1938 Master Engraver’s Daybook',
    transitDetail: 'Bern–Basel Rail · 1h 15m under Canton court seal',
    leadIn: 'With the court',
    openingRest:
      'bailiff’s wax broken on Tomas Berek’s padlocked Basel door, Henrik Lindholm and Inspector Emil Varga recovered the 1938 master engraver’s daybook—recording the exact 0.03 mm burin calibration notch cut onto Henrik’s grandfather’s brass dividers.',
    continuityBeat:
      'Forensic Chain Link: Connects Henrik’s personal brass dividers directly to the Basel foundry’s pre-war tool inventory.',
    callbackLabel: '1938 Engraver’s Daybook Recovered',
  },
  {
    id: 'ch-04',
    num: 4,
    roman: 'IV',
    stationCode: 'STR-04',
    protagonist: 'Marta Kováč',
    counterpart: 'Inspector Emil Varga',
    plateId: 'plate-05',
    title: 'The Stuttgart Telegraph Relay Log',
    dateline: '11 January 1963 · 17:25 CET',
    location: 'Stuttgart Central Relay Station',
    artifact: 'Cut Relay Wire Maintenance Ticket #77-A',
    transitDetail: 'Basel–Stuttgart Express · 3h 30m north along Rhine',
    leadIn: 'Tracing the exact',
    openingRest:
      'four-minute teletype outage that masked the November Zurich vault breach, Marta Kováč and Emil Varga inspected the Stuttgart relay logbook and found a forged maintenance ticket written in the same reversed digit hand that had framed Varga’s Graz station.',
    continuityBeat:
      'Binding World Constraint: Respecting the hard 4-minute relay cadence established in Volume I, Marta proves the outage was manually bridged at Stuttgart rather than caused by storm static.',
    callbackLabel: 'November Relay Outage Deductions Verified',
  },
  {
    id: 'ch-05',
    num: 5,
    roman: 'V',
    stationCode: 'PRG-18',
    protagonist: 'Marta Kováč',
    counterpart: 'Henrik Lindholm',
    plateId: 'plate-01',
    title: 'Return to the Vltava Hydrographic Desk',
    dateline: '16 January 1963 · 10:50 CET',
    location: 'Prague Malá Strana Archive',
    artifact: 'Brno Hydrographic Counter-Seal',
    transitDetail: 'Stuttgart–Prague Night Rail · 8h 40m via Nuremberg',
    leadIn: 'Returning under a',
    openingRest:
      'Canton safe-conduct transit visa after her Brno passport had been burned in Volume II, Marta Kováč placed the twelve coastal rubbings side by side on the Vltava oak table so Henrik could verify every Prussian-blue sounding.',
    continuityBeat:
      'Character Arc Milestone: Marta’s burned Vol II pass is honored—she enters Prague only via formal Swiss Canton diplomatic safe-conduct, never a convenient reset.',
    callbackLabel: 'Safe-Conduct Return After Vol II Burned Pass',
  },
  {
    id: 'ch-06',
    num: 6,
    roman: 'VI',
    stationCode: 'BRQ-09',
    protagonist: 'Marta Kováč',
    counterpart: 'Agent Nadine Orell',
    plateId: 'plate-02',
    title: 'The Twelve Nightingales',
    dateline: '20 January 1963 · 15:40 CET',
    location: 'Brno Moravian Survey Hall',
    artifact: 'Complete 12-Station Nightingale Bearing Vector',
    transitDetail: 'Prague–Brno Express · 3h 15m across Bohemian plateau',
    leadIn: 'Aligning every tiny',
    openingRest:
      'three-stroke nightingale glyph she had penciled across twelve margins from Vienna to Lugano, Marta Kováč showed Nadine Orell how the angular offsets converged on Vault Box 19-C inside Geneva’s private maritime clearing house.',
    continuityBeat:
      'CHEKHOV PAYOFF #3 (Nightingale Margin Marks): Marta’s signature tell from Vol I Ch. III and Vol II Ch. II pays off as the geometric key linking all twelve falsified charts to a single vault account.',
    callbackLabel: 'Payoff: Nightingale Margin Marks (Vol I–III)',
  },
  {
    id: 'ch-07',
    num: 7,
    roman: 'VII',
    stationCode: 'GRZ-20',
    protagonist: 'Inspector Emil Varga',
    counterpart: 'Dr. Tomas Berek',
    plateId: 'plate-04',
    title: 'The Graz Directorate Audit',
    dateline: '24 January 1963 · 08:30 CET',
    location: 'Graz Southern Rail Customs House',
    artifact: 'Original Requisition Order for Duplicate Seal Die',
    transitDetail: 'Brno–Vienna–Graz Rail · 6h 05m via Semmering Pass',
    leadIn: 'Returning to the',
    openingRest:
      'exact oak customs counter where he had opened his pursuit of Henrik Lindholm in Volume I, Inspector Emil Varga laid the confiscated duplicate GRZ-02 lead-seal pliers beside his deputy director’s requisition ledger.',
    continuityBeat:
      'Full-Circle Character Closure: Varga brings the investigation back to Station GRZ-02 where his backwards-numbered waybills first exposed the conspiracy.',
    callbackLabel: 'Full Circle at Graz Station GRZ-02 (Vol I Ch. II)',
  },
  {
    id: 'ch-08',
    num: 8,
    roman: 'VIII',
    stationCode: 'VIE-22',
    protagonist: 'Henrik Lindholm',
    counterpart: 'Marta Kováč',
    plateId: 'plate-01',
    title: 'Stack IV of the Ringstrasse Revisited',
    dateline: '28 January 1963 · 13:15 CET',
    location: 'Vienna Ringstrasse Cartographic Archive',
    artifact: 'Original 1938 Unredacted Register Folio',
    transitDetail: 'Graz–Vienna Express · 2h 45m north',
    leadIn: 'Stepping back into',
    openingRest:
      'the cedar-scented aisle of Stack IV where the entire trilogy began on October 14, Henrik Lindholm showed the presiding magistrate the razor-cut binding stub where the counterfeit 1961 folio had been tipped in.',
    continuityBeat:
      'Chronological Symmetry: Mirrors Volume I Chapter I down to the exact cedar drawer and northern window light, measuring the full arc of Henrik’s transformation.',
    callbackLabel: 'Mirror Scene to Vol I Ch. I (Vienna Stack IV)',
  },
  {
    id: 'ch-09',
    num: 9,
    roman: 'IX',
    stationCode: 'GVA-19',
    protagonist: 'Dr. Tomas Berek',
    counterpart: 'Henrik Lindholm',
    plateId: 'plate-03',
    title: 'Wet Ink Before the Tribunal',
    dateline: '02 February 1963 · 10:00 CET',
    location: 'Geneva Hydrographic Tribunal Chamber',
    artifact: 'Live Wet-Ink Proof from 1938 Copper Matrix',
    transitDetail: 'Vienna–Geneva Direct Sleeper · 13h 20m',
    leadIn: 'Rolling stiff carbon',
    openingRest:
      'ink across the rescued 1938 copperplate punch matrix in open chamber, Dr. Tomas Berek pulled a crisp damp proof sheet and laid it directly over the 1961 Lugano counterfeit—revealing the 0.42° coastline displacement before every delegate.',
    continuityBeat:
      'CHEKHOV PAYOFF #2 (1938 Copper Matrix): The heavy plate Berek hid in Vol I Ch. VIII and smuggled across the Alps in Vol II Ch. III delivers decisive visual proof on the chamber table.',
    callbackLabel: 'Payoff: Original 1938 Copperplate Matrix (Vol I–III)',
  },
  {
    id: 'ch-10',
    num: 10,
    roman: 'X',
    stationCode: 'TRS-21',
    protagonist: 'Inspector Emil Varga',
    counterpart: 'Agent Nadine Orell',
    plateId: 'plate-02',
    title: 'The Dawn Patrol at the Coal Quay',
    dateline: '06 February 1963 · 04:17 CET',
    location: 'Trieste Eastern Coal Quay',
    artifact: 'Duplicate GRZ-02 Seal Die & Molo Audace Gate Key',
    transitDetail: 'Geneva–Trieste Night Express · 10h 45m',
    leadIn: 'Because the stray',
    openingRest:
      'harbor dogs refused to approach bollard six at 04:15, Inspector Emil Varga instantly knew two unmarked agents were waiting in the fog—diverting Nadine Orell and Henrik down the eastern coal quay where her silver chronometer cracked against an iron mooring ring at 04:17:30.',
    continuityBeat:
      'CHEKHOV PAYOFF #4 (Varga’s Patrol Tell & Seal Die): Varga’s stray-dog dawn habit (established in Vol I–II) saves the team from ambush, and his reversed checksum ledger completes Exhibit 4.',
    callbackLabel: 'Payoff: Varga’s Dawn Patrol & Duplicate Seal Die',
  },
  {
    id: 'ch-11',
    num: 11,
    roman: 'XI',
    stationCode: 'GVA-21',
    protagonist: 'Henrik Lindholm',
    counterpart: 'Dr. Tomas Berek',
    plateId: 'plate-05',
    title: 'Zero Parallel Under the Comparator',
    dateline: '10 February 1963 · 11:30 CET',
    location: 'Geneva Tribunal Metrology Desk',
    artifact: 'Matched Brass Dividers & 1938 Matrix Impression',
    transitDetail: 'Trieste–Geneva Return Sleeper · 10h 50m',
    leadIn: 'Under twenty-power',
    openingRest:
      'optical magnification, Henrik Lindholm placed the notched inner leg of his engraved brass dividers onto the master burin mark of Berek’s 1938 matrix—and the two 0.03 mm tool scars interlocked without a hair’s breadth of play.',
    continuityBeat:
      'CHEKHOV PAYOFF #1 (Engraved Brass Dividers): The mystery instrument carried in Henrik’s pocket from page 1 of Volume I locks geometrically into the 1938 matrix, sealing the verdict.',
    callbackLabel: 'Payoff: Engraved Brass Dividers (Vol I Ch. I → Vol III Ch. XI)',
  },
  {
    id: 'ch-12',
    num: 12,
    roman: 'XII',
    stationCode: 'GVA-22',
    protagonist: 'Agent Nadine Orell',
    counterpart: 'Marta Kováč',
    plateId: 'plate-01',
    title: 'The Public Errata of the Twelve Stations',
    dateline: '14 February 1963 · 16:00 CET',
    location: 'Geneva International Hydrographic Registry',
    artifact: 'Signed Public Errata & Cracked Silver Chronometer',
    transitDetail: 'Final Simultaneous Dispatch to All 12 European Stations',
    leadIn: 'Signing the final',
    openingRest:
      'public treaty errata in her unmistakable violet archival ink beside her cracked silver chronometer stopped at 04:17:30, Nadine Orell transmitted the restored 1938 meridian coordinates to every harbor from Vienna to Trieste—closing the dossier Henrik, Marta, Tomas, and Emil had carried through four months of winter.',
    continuityBeat:
      'CHEKHOV PAYOFF #5 & Series Resolution: Nadine’s violet-ink custody ledger and stopped chronometer close the Master Anchor Calendar (14 Oct 1962 – 14 Feb 1963) with every character’s moral arc honored on the page.',
    callbackLabel: 'Payoff: Violet-Ink Ledger & Chronometer · Trilogy Complete',
  },
];

// Volume I continuity beats mapped to chapters 1–12 so Volume I also explicitly sets up the trilogy arcs
export const VOLUME_1_CONTINUITY_BEATS: Record<number, { beat: string; callbackLabel: string }> = {
  1: {
    beat: 'Series Seed (Vol I → III): Henrik Lindholm pockets his grandfather’s engraved brass dividers (0.03 mm vernier notch) and breaks Ringstrasse requisition rules for the first time—an act whose fallout drives Volumes II and III.',
    callbackLabel: 'Plant: Brass Dividers & Henrik’s First Protocol Breach',
  },
  2: {
    beat: 'Series Seed (Vol I → III): Inspector Emil Varga logs Graz freight waybills backwards to detect checksum tampering and flags an impossible GRZ-02 seal—planting the forensic thread that turns him from pursuer into ally in Volume II.',
    callbackLabel: 'Plant: Varga’s Backwards Waybills & GRZ-02 Seal',
  },
  3: {
    beat: 'Series Seed (Vol I → II): Marta Kováč pencils her signature three-stroke nightingale mark on Plate 14-B and delays her ferry departure to warn a junior Trieste clerk—a moral breach that saves Henrik in Volume II Ch. IX.',
    callbackLabel: 'Plant: Nightingale Margin Mark & Trieste Harbor Clerk',
  },
  4: {
    beat: 'Character Interconnect: Dr. Tomas Berek and Agent Nadine Orell cross paths over the Venice diplomatic pouch endorsement, establishing Nadine’s violet-ink custody habit and silver chronometer calibration.',
    callbackLabel: 'Plant: Nadine’s Violet Ink & Chronometer Tell',
  },
  5: {
    beat: 'Physical Continuity: Henrik’s hairline left-wrist fracture from the Trieste pier swells inside his coat sleeve on the Gotthard Express—an injury carried unreset into Volume II’s opening chapter.',
    callbackLabel: 'Physical Fallout: Henrik’s Left-Wrist Injury',
  },
  6: {
    beat: 'Series Seed (Vol I → III): Nadine Orell detects an unauthorized midnight vault entry in Zurich synced to her silver chronometer—setting up her Volume II suspension and Volume III tribunal testimony.',
    callbackLabel: 'Plant: Backdated Zurich Midnight Vault Entry',
  },
  7: {
    beat: 'Character Interconnect: Marta Kováč transmits her Brno hydrographic rubbings to Dr. Tomas Berek, aligning coastal tidal anomalies with metallurgical plate wear without omniscient leaps.',
    callbackLabel: 'Knowledge Matrix: Tidal vs. Plate-Wear Correlation',
  },
  8: {
    beat: 'Series Seed (Vol I → III): Dr. Tomas Berek’s nitric etch proves the disputed plate carries 4.2% post-war antimony rather than 1938’s 6.1%; he hides the authentic 1938 copper matrix in a scrap-lead galley tray.',
    callbackLabel: 'Plant: Authentic 1938 Copperplate Matrix Hidden',
  },
  9: {
    beat: 'Character Interconnect: Inspector Emil Varga bruises his right knuckles forcing a Gotthard baggage latch and files a cautious customs hold instead of an immediate arrest warrant.',
    callbackLabel: 'Moral Turn Seed: Varga’s Provisional Hold',
  },
  10: {
    beat: 'Alias Burn Seed: Henrik’s official Vienna archive credentials are flagged on the alpine border teletype, forcing him toward the compromised "H. Lindner" cover that opens Volume II.',
    callbackLabel: 'Burned Credentials Trigger (Vol I → Vol II)',
  },
  11: {
    beat: 'Anti-Reset Turning Point: Agent Nadine Orell deliberately holds the Zurich diplomatic vault seal 18 minutes past the 22:00 curfew—saving Henrik while sealing her own Volume II suspension.',
    callbackLabel: 'Nadine’s 18-Minute Vault Breach (Vol I → Vol II)',
  },
  12: {
    beat: 'Volume I → Volume II Handoff: At 22:00 CET on 19 November 1962, Henrik boards the Zurich–Milan night train carrying the brass dividers, hollow-spine ledger, and 420 CHF—handing directly to Volume II Ch. I forty minutes later.',
    callbackLabel: 'Direct Handoff to Vol II: The Counterfeit Meridian',
  },
};

export const SERIES_VOLUMES: Record<SeriesVolumeNumber, SeriesVolumeInfo> = {
  1: {
    volumeNumber: 1,
    roman: 'I',
    slug: 'Vol01_The_Meridian_Ledger',
    isbn: '978-1-96204-811-4',
    timelineSpan: '14 Oct – 19 Nov 1962',
    primaryRoute: 'Vienna · Graz · Trieste · Venice · Gotthard · Zurich · Basel',
    titleEn: 'The Meridian Ledger',
    subtitleEn: 'Book I of The Meridian Dossier — The Falsified Adriatic Plate',
    localizedTitle: {
      en: 'The Meridian Ledger',
      hi: 'मध्याह्न लेखा बही',
      mr: 'मध्यान्ह नोंदवही',
      zh: '子午线账簿',
      'zh-tw': '子午線帳簿',
      ja: '子午線台帳',
      fr: 'Le Registre du Méridien',
      de: 'Das Meridian-Hauptbuch',
      es: 'El Libro del Meridiano',
      ar: 'سِجلّ خطّ الزوال',
      ru: 'Меридианная книга учёта',
      ko: '자오선 대장',
      he: 'פִּנְקַס הַמְּרִידִיאָן',
      fa: 'دفتر نصف‌النهار',
      th: 'สมุดเส้นเมอริเดียน',
      vi: 'Sổ Kinh Tuyến',
      bn: 'মধ্যাহ্ন খতিয়ান',
      el: 'Το Κατάστιχο του Μεσημβρινού',
      pt: 'O Livro-Razão do Meridiano',
      ta: 'மத்தியரேகை பதிவேடு',
      te: 'మధ్యాహ్న రేఖా పట్టిక',
      kn: 'ಮಧ್ಯಾಹ್ನ ರೇಖಾ ದಾಖಲೆ',
      ml: 'മധ്യരേഖാ രജിസ്റ്റർ',
      gu: 'મધ્યાહ્ન નોંધપોથી',
      pa: 'ਮਧਿਆਹਨ ਰਜਿਸਟਰ',
      or: 'ମଧ୍ୟାହ୍ନ ରେଖା ଖାତା',
      as: 'মধ্যাহ্ন ৰেখাৰ খতিয়ান',
      ur: 'نصف النہار کا کھاتہ',
      sa: 'मध्याह्नलेखापञ्जिका',
      ks: 'مَریڈین کھاتہٕ',
      sd: 'نصف النهار جو کاتو',
      ne: 'मध्याह्न अभिलेख पुस्तिका',
      kok: 'मध्याह्न नोंदवही',
      mai: 'मध्याह्न अभिलेख बही',
      doi: 'मध्याह्न लेखा बही',
      brx: 'मेरिडियन लिरबिलाइ',
      mni: 'ꯃꯦꯔꯤꯗꯤꯌꯟ ꯂꯥꯏꯔꯤꯛ',
      sat: 'ᱢᱮᱨᱤᱰᱤᱭᱟᱱ ᱯᱩᱛᱷᱤ',
      ...EUROPEAN_VOL1_TITLES,
    },
    localizedSubtitle: {
      en: 'Book I of The Meridian Dossier — The Falsified Adriatic Plate',
      hi: 'मध्याह्न अभिलेख त्रयी · खंड १ — जाली एड्रियाटिक ताम्रपत्र',
      mr: 'मध्यान्ह दस्तऐवज त्रयी · भाग १ — बनावट एड्रियाटिक ताम्रपट्टिका',
      zh: '子午线档案三部曲 · 第一卷 — 伪造的亚得里亚海铜版',
      'zh-tw': '子午線檔案三部曲 · 第一卷 — 偽造的亞得里亞海銅版',
      ja: '子午線台帳三部作・第一巻 — 偽造されたアドリア海銅版',
      fr: 'Tome I du Dossier Méridien — La Plaque Falsifiée de l’Adriatique',
      de: 'Band I der Meridian-Trilogie — Die gefälschte Adria-Kupferplatte',
      es: 'Tomo I del Expediente Meridiano — La Plancha Falsificada del Adriático',
      ar: 'المجلد الأول من ثلاثية خط الزوال — اللوحة الأدرياتيكية المزوّرة',
      ru: 'Том I трилогии «Меридианное досье» — Поддельная адриатическая гравюра',
      ko: '자오선 기록 삼부작 · 제1권 — 위조된 아드리아해 동판',
      he: 'כרך I של תיק המרידיאן — לוח הנחושת האדריאטי המזויף',
      fa: 'جلد ۱ از پرونده نصف‌النهار — لوح مسی جعلی آدریاتیک',
      th: 'เล่ม ๑ แห่งแฟ้มเส้นเมอริเดียน — แผ่นทองแดงเอเดรียติกปลอม',
      vi: 'Tập I của Hồ sơ Kinh tuyến — Bản khắc đồng Adriatic giả mạo',
      bn: 'মধ্যাহ্ন নথি ত্রয়ী · খণ্ড ১ — জাল অ্যাড্রিয়াটিক তাম্রফলক',
      el: 'Τόμος I του Φακέλου του Μεσημβρινού — Η Πλαστή Πλάκα της Αδριατικής',
      pt: 'Volume I do Dossiê Meridiano — A Chapa Falsificada do Adriático',
      ta: 'மத்தியரேகை ஆவணத் தொகுதி 1 — போலி அட்ரியாடிக் செப்புத் தகடு',
      te: 'మధ్యాహ్న రేఖా సంపుటి ౧ — నకిలీ అడ్రియాటిక్ రాగి ఫలకం',
      kn: 'ಮಧ್ಯಾಹ್ನ ರೇಖಾ ಸಂಪುಟ ೧ — ನಕಲಿ ಅಡ್ರಿಯಾಟಿಕ್ ತಾಮ್ರದ ಫಲಕ',
      ml: 'മധ്യരേഖാ വാല്യം 1 — വ്യാജ അഡ്രിയാറ്റിക് ചെമ്പുതകിട്',
      gu: 'મધ્યાહ્ન અભિલેખ ભાગ ૧ — નકલી એડ્રિયાટિક તાંબાની તકતી',
      pa: 'ਮਧਿਆਹਨ ਪੁਰਾਲੇਖ ਭਾਗ ੧ — ਨਕਲੀ ਐਡ੍ਰਿਆਟਿਕ ਤਾਂਬੇ ਦੀ ਪਲੇਟ',
      or: 'ମଧ୍ୟାହ୍ନ ଅଭିଲେଖ ଖଣ୍ଡ ୧ — ନକଲି ଆଡ୍ରିଆଟିକ୍ ତାମ୍ର ଫଳକ',
      as: 'মধ্যাহ্ন অভিলেখ খণ্ড ১ — নকল এড্ৰিয়াটিক তামৰ ফলক',
      ur: 'نصف النہار دستاویز · جلد ۱ — جعلی ایڈریاٹک تانبے کی تختی',
      sa: 'मध्याह्नाभिलेखत्रयी · खण्डः १ — कृत्रिम-एड्रियाटिकताम्रपत्रम्',
      ks: 'مَریڈین دستاویز · جلد ۱ — جعلی ایڈریاٹک ترامہٕ تختی',
      sd: 'نصف النهار دستاويز · جلد ۱ — جعلي ايڊرياٽڪ ٽامي جي تختي',
      ne: 'मध्याह्न अभिलेख खण्ड १ — नक्कली एड्रियाटिक तामाको पाता',
      kok: 'मध्याह्न अभिलेख भाग १ — बनावट एड्रियाटिक तांब्याची पट्टी',
      mai: 'मध्याह्न अभिलेख खण्ड १ — नकली एड्रियाटिक ताम्रपत्र',
      doi: 'मध्याह्न अभिलेख भाग १ — नकली एड्रियाटिक तांबे दी प्लेट',
      brx: 'मेरिडियन लिरबिलाइ खोन्दो १ — नख’ल एड्रियाटिक तामा प्लेट',
      mni: 'ꯃꯦꯔꯤꯗꯤꯌꯟ ꯈꯣꯝꯖꯤꯟ ꯱ — ꯁꯥꯁꯤꯟꯅꯕ ꯑꯦꯗ꯭ꯔꯤꯌꯥꯇꯤꯛ ꯀꯣꯔꯤ ꯄ꯭ꯂꯦꯠ',
      sat: 'ᱢᱮᱨᱤᱰᱤᱭᱟᱱ ᱦᱟᱹᱴᱤᱧ ᱑ — ᱱᱚᱠᱚᱞ ᱮᱰᱨᱤᱭᱟᱴᱤᱠ ᱛᱟᱢᱟ ᱯᱞᱮᱴ',
      ...EUROPEAN_VOL1_SUBTITLES,
    },
    localizedVolumeTag: {
      en: 'Book I of III',
      hi: 'खंड १ / ३',
      mr: 'भाग १ / ३',
      zh: '第一卷（共三卷）',
      'zh-tw': '第一卷（共三卷）',
      ja: '第一巻（全三巻）',
      fr: 'Tome I sur III',
      de: 'Band I von III',
      es: 'Tomo I de III',
      ar: 'المجلد ١ من ٣',
      ru: 'Том I из III',
      ko: '제1권 / 3권',
      he: 'כרך I מתוך III',
      fa: 'جلد ۱ از ۳',
      th: 'เล่ม ๑ จาก ๓',
      vi: 'Tập I / III',
      bn: 'খণ্ড ১ / ৩',
      el: 'Τόμος I από III',
      pt: 'Volume I de III',
      ta: 'தொகுதி 1 / 3',
      te: 'సంపుటి ౧ / ౩',
      kn: 'ಸಂಪುಟ ೧ / ೩',
      ml: 'വാല്യം 1 / 3',
      gu: 'ભાગ ૧ / ૩',
      pa: 'ਭਾਗ ੧ / ੩',
      or: 'ଖଣ୍ଡ ୧ / ୩',
      as: 'খণ্ড ১ / ৩',
      ur: 'جلد ۱ از ۳',
      sa: 'खण्डः १ / ३',
      ks: 'جلد ۱ از ۳',
      sd: 'جلد ۱ منجھان ۳',
      ne: 'खण्ड १ / ३',
      kok: 'भाग १ / ३',
      mai: 'खण्ड १ / ३',
      doi: 'भाग १ / ३',
      brx: 'खोन्दो १ / ३',
      mni: 'ꯈꯣꯝꯖꯤꯟ ꯱ / ꯳',
      sat: 'ᱦᱟᱹᱴᱤᱧ ᱑ / ᱓',
      ...EUROPEAN_VOL1_TAGS,
    },
    synopsis:
      'Vienna cartographer Henrik Lindholm uncovers a 0.42° longitude falsification in a 1938 Adriatic ledger, crossing paths with hydrographer Marta Kováč, metallurgist Dr. Tomas Berek, Swiss vault auditor Nadine Orell, and rail inspector Emil Varga.',
    handoffHeading: 'Series Opening — Master Anchor Calendar & Interconnected Cast (Book I of III)',
    handoffIntro:
      'Volume I initiates The Meridian Dossier Trilogy on 14 October 1962 in Vienna Stack IV. Every physical tell, wound, hidden artifact, and moral compromise introduced across Chapters I–XII carries directly into Volume II (The Counterfeit Meridian) and Volume III (The Zero Parallel) with zero convenient resets.',
  },
  2: {
    volumeNumber: 2,
    roman: 'II',
    slug: 'Vol02_The_Counterfeit_Meridian',
    isbn: '978-1-96204-812-1',
    timelineSpan: '19 Nov – 28 Dec 1962',
    primaryRoute: 'Zurich · Milan · Basel · Venice · Innsbruck · Lugano · Bern · Geneva',
    titleEn: 'The Counterfeit Meridian',
    subtitleEn: 'Book II of The Meridian Dossier — The Alpine Foundry Pursuit',
    localizedTitle: {
      en: 'The Counterfeit Meridian',
      hi: 'जाली मध्याह्न रेखा',
      mr: 'बनावट मध्यान्ह रेषा',
      zh: '伪造的子午线',
      'zh-tw': '偽造的子午線',
      ja: '偽造された子午線',
      fr: 'Le Méridien Contrefait',
      de: 'Der Gefälschte Meridian',
      es: 'El Meridiano Falsificado',
      ar: 'خطّ الزوال المزيّف',
      ru: 'Поддельный меридиан',
      ko: '위조된 자오선',
      he: 'המרידיאן המזויף',
      fa: 'نصف‌النهار جعلی',
      th: 'เส้นเมอริเดียนปลอม',
      vi: 'Kinh Tuyến Giả Mạo',
      bn: 'জাল মধ্যাহ্ন রেখা',
      el: 'Ο Πλαστός Μεσημβρινός',
      pt: 'O Meridiano Falsificado',
      ta: 'போலி மத்தியரேகை',
      te: 'నకిలీ మధ్యాహ్న రేఖ',
      kn: 'ನಕಲಿ ಮಧ್ಯಾಹ್ನ ರೇಖೆ',
      ml: 'വ്യാജ മധ്യരേഖ',
      gu: 'નકલી મધ્યાહ્ન રેખા',
      pa: 'ਨਕਲੀ ਮਧਿਆਹਨ ਰੇਖਾ',
      or: 'ନକଲି ମଧ୍ୟାହ୍ନ ରେଖା',
      as: 'নকল মধ্যাহ্ন ৰেখা',
      ur: 'جعلی نصف النہار',
      sa: 'कृत्रिममध्याह्नरेखा',
      ks: 'جعلی مَریڈین',
      sd: 'جعلي نصف النهار',
      ne: 'नक्कली मध्याह्न रेखा',
      kok: 'बनावट मध्याह्न रेश',
      mai: 'नकली मध्याह्न रेखा',
      doi: 'नकली मध्याह्न रेखा',
      brx: 'नख’ल मेरिडियन',
      mni: 'ꯁꯥꯁꯤꯟꯅꯕ ꯃꯦꯔꯤꯗꯤꯌꯟ',
      sat: 'ᱱᱚᱠᱚᱞ ᱢᱮᱨᱤᱰᱤᱭᱟᱱ',
      ...EUROPEAN_VOL2_TITLES,
    },
    localizedSubtitle: {
      en: 'Book II of The Meridian Dossier — The Alpine Foundry Pursuit',
      hi: 'मध्याह्न अभिलेख त्रयी · खंड २ — आल्पाइन ढलाईघर की खोज',
      mr: 'मध्यान्ह दस्तऐवज त्रयी · भाग २ — आल्पाइन टंकशाळेचा पाठलाग',
      zh: '子午线档案三部曲 · 第二卷 — 阿尔卑斯铸字厂追踪',
      'zh-tw': '子午線檔案三部曲 · 第二卷 — 阿爾卑斯鑄字廠追蹤',
      ja: '子午線台帳三部作・第二巻 — アルプス活字鋳造所の追跡',
      fr: 'Tome II du Dossier Méridien — La Poursuite de la Fonderie Alpine',
      de: 'Band II der Meridian-Trilogie — Die Jagd durch die Alpen-Gießerei',
      es: 'Tomo II del Expediente Meridiano — La Persecución de la Fundición Alpina',
      ar: 'المجلد الثاني من ثلاثية خط الزوال — مطاردة مسبك الألب',
      ru: 'Том II трилогии «Меридианное досье» — Погоня через альпийскую словолитню',
      ko: '자오선 기록 삼부작 · 제2권 — 알프스 주조소 추적',
      he: 'כרך II של תיק המרידיאן — המרדף אחר מיצקת האלפים',
      fa: 'جلد ۲ از پرونده نصف‌النهار — تعقیب ریخته‌گری آلپ',
      th: 'เล่ม ๒ แห่งแฟ้มเส้นเมอริเดียน — การไล่ล่าโรงหล่อแอลป์',
      vi: 'Tập II của Hồ sơ Kinh tuyến — Cuộc truy đuổi Xưởng đúc Alps',
      bn: 'মধ্যাহ্ন নথি ত্রয়ী · খণ্ড ২ — আল্পস ঢালাইশালার সন্ধান',
      el: 'Τόμος II του Φακέλου του Μεσημβρινού — Η Καταδίωξη στο Αλπικό Χυτήριο',
      pt: 'Volume II do Dossiê Meridiano — A Perseguição da Fundição Alpina',
      ta: 'மத்தியரேகை ஆவணத் தொகுதி 2 — ஆல்ப்ஸ் வார்ப்பகத் தேடல்',
      te: 'మధ్యాహ్న రేఖా సంపుటి ౨ — ఆల్ప్స్ ఫౌండ్రీ అన్వేషణ',
      kn: 'ಮಧ್ಯಾಹ್ನ ರೇಖಾ ಸಂಪುಟ ೨ — ಆಲ್ಪ್ಸ್ ಕಾರ್ಖಾನೆಯ ಹುಡುಕಾಟ',
      ml: 'മധ്യരേഖാ വാല്യം 2 — ആൽപ്സ് ഫൗണ്ടറി അന്വേഷണം',
      gu: 'મધ્યાહ્ન અભિલેખ ભાગ ૨ — આલ્પ્સ ઢાળશાળાની શોધ',
      pa: 'ਮਧਿਆਹਨ ਪੁਰਾਲੇਖ ਭਾਗ ੨ — ਆਲਪਸ ਢਾਲ-ਕਾਰਖ਼ਾਨੇ ਦੀ ਖੋਜ',
      or: 'ମଧ୍ୟାହ୍ନ ଅଭିଲେଖ ଖଣ୍ଡ ୨ — ଆଲ୍ପସ୍ କାରଖାନା ସନ୍ଧାନ',
      as: 'মধ্যাহ্ন অভিলেখ খণ্ড ২ — আল্পছ ঢালাইশালৰ সন্ধান',
      ur: 'نصف النہار دستاویز · جلد ۲ — الپس ڈھلائی خانے کا تعاقب',
      sa: 'मध्याह्नाभिलेखत्रयी · खण्डः २ — आल्प्सधातुशालायाः अन्वेषणम्',
      ks: 'مَریڈین دستاویز · جلد ۲ — الپس کارخانُک تعاقب',
      sd: 'نصف النهار دستاويز · جلد ۲ — الپس ڪارخاني جي ڳولا',
      ne: 'मध्याह्न अभिलेख खण्ड २ — आल्प्स ढलाइ कारखानाको खोजी',
      kok: 'मध्याह्न अभिलेख भाग २ — आल्प्स कारखान्याचो सोद',
      mai: 'मध्याह्न अभिलेख खण्ड २ — आल्प्स ढलाइ कारखानाक खोज',
      doi: 'मध्याह्न अभिलेख भाग २ — आल्प्स कारखाने दी खोज',
      brx: 'मेरिडियन लिरबिलाइ खोन्दो २ — आल्प्स कारखाना नागिरनाय',
      mni: 'ꯃꯦꯔꯤꯗꯤꯌꯟ ꯈꯣꯝꯖꯤꯟ ꯲ — ꯑꯥꯜꯞꯁ ꯐꯥꯎꯟꯗ꯭ꯔꯤ ꯊꯤꯕ',
      sat: 'ᱢᱮᱨᱤᱰᱤᱭᱟᱱ ᱦᱟᱹᱴᱤᱧ ᱒ — ᱟᱞᱯᱥ ᱠᱟᱨᱠᱷᱟᱱᱟ ᱯᱟᱱᱛᱮ',
      ...EUROPEAN_VOL2_SUBTITLES,
    },
    localizedVolumeTag: {
      en: 'Book II of III',
      hi: 'खंड २ / ३',
      mr: 'भाग २ / ३',
      zh: '第二卷（共三卷）',
      'zh-tw': '第二卷（共三卷）',
      ja: '第二巻（全三巻）',
      fr: 'Tome II sur III',
      de: 'Band II von III',
      es: 'Tomo II de III',
      ar: 'المجلد ٢ من ٣',
      ru: 'Том II из III',
      ko: '제2권 / 3권',
      he: 'כרך II מתוך III',
      fa: 'جلد ۲ از ۳',
      th: 'เล่ม ๒ จาก ๓',
      vi: 'Tập II / III',
      bn: 'খণ্ড ২ / ৩',
      el: 'Τόμος II από III',
      pt: 'Volume II de III',
      ta: 'தொகுதி 2 / 3',
      te: 'సంపుటి ౨ / ౩',
      kn: 'ಸಂಪುಟ ೨ / ೩',
      ml: 'വാല്യം 2 / 3',
      gu: 'ભાગ ૨ / ૩',
      pa: 'ਭਾਗ ੨ / ੩',
      or: 'ଖଣ୍ଡ ୨ / ୩',
      as: 'খণ্ড ২ / ৩',
      ur: 'جلد ۲ از ۳',
      sa: 'खण्डः २ / ३',
      ks: 'جلد ۲ از ۳',
      sd: 'جلد ۲ منجھان ۳',
      ne: 'खण्ड २ / ३',
      kok: 'भाग २ / ३',
      mai: 'खण्ड २ / ३',
      doi: 'भाग २ / ३',
      brx: 'खोन्दो २ / ३',
      mni: 'ꯈꯣꯝꯖꯤꯟ ꯲ / ꯳',
      sat: 'ᱦᱟᱹᱴᱤᱧ ᱒ / ᱓',
      ...EUROPEAN_VOL2_TAGS,
    },
    synopsis:
      'Opening forty minutes after Volume I closes in Zurich, Henrik flees south with a splinted wrist and burned credentials while Berek smuggles the 1938 copper matrix out of Basel, Nadine faces internal suspension, and Inspector Varga discovers his own customs seals were counterfeited.',
    handoffHeading: 'Volume I → Volume II Handoff Bridge (19 November 1962 · 22:40 CET · No Resets)',
    handoffIntro:
      'Volume II honors the exact physical, operational, and moral fallout of Volume I (The Meridian Ledger): Henrik Lindholm still wears his Trieste wrist splint and carries 420 CHF and his brass dividers; Nadine Orell is suspended for her 18-minute Zurich seal breach; Tomas Berek’s Basel foundry is raided at dawn; Marta Kováč’s Brno pass is flagged; and Emil Varga is reassigned to Innsbruck night sidings.',
    chapters: VOLUME_2_CHAPTERS,
  },
  3: {
    volumeNumber: 3,
    roman: 'III',
    slug: 'Vol03_The_Zero_Parallel',
    isbn: '978-1-96204-813-8',
    timelineSpan: '29 Dec 1962 – 14 Feb 1963',
    primaryRoute: 'Geneva · Bern · Basel · Stuttgart · Prague · Brno · Graz · Vienna · Trieste',
    titleEn: 'The Zero Parallel',
    subtitleEn: 'Book III of The Meridian Dossier — The Geneva Hydrographic Tribunal',
    localizedTitle: {
      en: 'The Zero Parallel',
      hi: 'शून्य अक्षांश रेखा',
      mr: 'शून्य समांतर रेषा',
      zh: '零度纬线',
      'zh-tw': '零度緯線',
      ja: '零度緯線',
      fr: 'Le Parallèle Zéro',
      de: 'Der Null-Breitengrad',
      es: 'El Paralelo Cero',
      ar: 'خطّ العرض الصفر',
      ru: 'Нулевая параллель',
      ko: '영도 위선',
      he: 'קו הרוחב האפס',
      fa: 'مدار صفر',
      th: 'เส้นขนานศูนย์',
      vi: 'Vĩ Tuyến Không',
      bn: 'শূন্য অক্ষরেখা',
      el: 'Ο Μηδενικός Παράλληλος',
      pt: 'O Paralelo Zero',
      ta: 'பூஜ்ய அட்சரேகை',
      te: 'శూన్య అక్షాంశ రేఖ',
      kn: 'ಶೂನ್ಯ ಅಕ್ಷಾಂಶ ರೇಖೆ',
      ml: 'പൂജ്യം അക്ഷാംശരേഖ',
      gu: 'શૂન્ય અક્ષાંશ રેખા',
      pa: 'ਸਿਫ਼ਰ ਅਕਸ਼ਾਂਸ਼ ਰੇਖਾ',
      or: 'ଶୂନ୍ୟ ଅକ୍ଷରେଖା',
      as: 'শূন্য অক্ষৰেখা',
      ur: 'صفر عرض بلد',
      sa: 'शून्याक्षांशरेखा',
      ks: 'صفر عرض بلد',
      sd: 'ٻڙي عرض بلد',
      ne: 'शून्य अक्षांश रेखा',
      kok: 'शून्य अक्षांश रेश',
      mai: 'शून्य अक्षांश रेखा',
      doi: 'शून्य अक्षांश रेखा',
      brx: 'लाथिख’ समान्तर हांखो',
      mni: 'ꯁꯨꯅ꯭ꯌ ꯂꯥꯏꯟ',
      sat: 'ᱥᱩᱱ ᱥᱚᱢᱟᱱ ᱜᱟᱨ',
      ...EUROPEAN_VOL3_TITLES,
    },
    localizedSubtitle: {
      en: 'Book III of The Meridian Dossier — The Geneva Hydrographic Tribunal',
      hi: 'मध्याह्न अभिलेख त्रयी · खंड ३ — जिनेवा जलसर्वेक्षण न्यायाधिकरण',
      mr: 'मध्यान्ह दस्तऐवज त्रयी · भाग ३ — जिनिव्हा जलसर्वेक्षण न्यायाधिकरण',
      zh: '子午线档案三部曲 · 第三卷 — 日内瓦水文仲裁庭',
      'zh-tw': '子午線檔案三部曲 · 第三卷 — 日內瓦水文仲裁庭',
      ja: '子午線台帳三部作・第三巻 — ジュネーヴ水路審判廷',
      fr: 'Tome III du Dossier Méridien — Le Tribunal Hydrographique de Genève',
      de: 'Band III der Meridian-Trilogie — Das Genfer Hydrographische Tribunal',
      es: 'Tomo III del Expediente Meridiano — El Tribunal Hidrográfico de Ginebra',
      ar: 'المجلد الثالث من ثلاثية خط الزوال — محكمة جنيف الهيدروغرافية',
      ru: 'Том III трилогии «Меридианное досье» — Женевский гидрографический трибунал',
      ko: '자오선 기록 삼부작 · 제3권 — 제네바 수로 심판정',
      he: 'כרך III של תיק המרידיאן — בית הדין ההידרוגרפי בז׳נבה',
      fa: 'جلد ۳ از پرونده نصف‌النهار — دادگاه آب‌نگاری ژنو',
      th: 'เล่ม ๓ แห่งแฟ้มเส้นเมอริเดียน — คณะตุลาการอุทกศาสตร์เจนีวา',
      vi: 'Tập III của Hồ sơ Kinh tuyến — Tòa án Thủy văn Geneva',
      bn: 'মধ্যাহ্ন নথি ত্রয়ী · খণ্ড ৩ — জেনেভা জলমানচিত্র ট্রাইব্যুনাল',
      el: 'Τόμος III του Φακέλου του Μεσημβρινού — Το Υδρογραφικό Δικαστήριο της Γενεύης',
      pt: 'Volume III do Dossiê Meridiano — O Tribunal Hidrográfico de Genebra',
      ta: 'மத்தியரேகை ஆவணத் தொகுதி 3 — ஜெனீவா நீர்வள தீர்ப்பாயம்',
      te: 'మధ్యాహ్న రేఖా సంపుటి ౩ — జెనీవా జలసర్వేక్షణ ట్రిబ్యునల్',
      kn: 'ಮಧ್ಯಾಹ್ನ ರೇಖಾ ಸಂಪುಟ ೩ — ಜಿನೀವಾ ಜಲಸಮೀಕ್ಷಾ ನ್ಯಾಯಮಂಡಳಿ',
      ml: 'മധ്യരേഖാ വാല്യം 3 — ജനീവ ജലസർവേ ട്രൈബ്യൂണൽ',
      gu: 'મધ્યાહ્ન અભિલેખ ભાગ ૩ — જિનીવા જળસર્વેક્ષણ ન્યાયાધિકરણ',
      pa: 'ਮਧਿਆਹਨ ਪੁਰਾਲੇਖ ਭਾਗ ੩ — ਜਿਨੀਵਾ ਜਲ-ਸਰਵੇਖਣ ਟ੍ਰਿਬਿਊਨਲ',
      or: 'ମଧ୍ୟାହ୍ନ ଅଭିଲେଖ ଖଣ୍ଡ ୩ — ଜେନେଭା ଜଳସର୍ବେକ୍ଷଣ ନ୍ୟାୟାଧିକରଣ',
      as: 'মধ্যাহ্ন অভিলেখ খণ্ড ৩ — জেনেভা জলমানচিত্ৰ ন্যায়াধিকৰণ',
      ur: 'نصف النہار دستاویز · جلد ۳ — جنیوا آبی پیمائش عدالت',
      sa: 'मध्याह्नाभिलेखत्रयी · खण्डः ३ — जिनेवा-जलसर्वेक्षणन्यायाधिकरणम्',
      ks: 'مَریڈین دستاویز · جلد ۳ — جنیوا آبی عدالت',
      sd: 'نصف النهار دستاويز · جلد ۳ — جنيوا آبي عدالت',
      ne: 'मध्याह्न अभिलेख खण्ड ३ — जेनेभा जलसर्वेक्षण न्यायाधिकरण',
      kok: 'मध्याह्न अभिलेख भाग ३ — जिनेव्हा जलसर्वेक्षण न्यायाधिकरण',
      mai: 'मध्याह्न अभिलेख खण्ड ३ — जिनेवा जलसर्वेक्षण न्यायाधिकरण',
      doi: 'मध्याह्न अभिलेख भाग ३ — जिनेवा जलसर्वेक्षण न्यायाधिकरण',
      brx: 'मेरिडियन लिरबिलाइ खोन्दो ३ — जेनेभा दै-सुथाइ बिचारसालि',
      mni: 'ꯃꯦꯔꯤꯗꯤꯌꯟ ꯈꯣꯝꯖꯤꯟ ꯳ — ꯖꯦꯅꯦꯚꯥ ꯋꯥꯌꯦꯜꯁꯪ',
      sat: 'ᱢᱮᱨᱤᱰᱤᱭᱟᱱ ᱦᱟᱹᱴᱤᱧ ᱓ — ᱡᱮᱱᱮᱵᱷᱟ ᱫᱟᱜ-ᱱᱚᱠᱥᱟ ᱵᱤᱪᱟᱹᱨ',
      ...EUROPEAN_VOL3_SUBTITLES,
    },
    localizedVolumeTag: {
      en: 'Book III of III',
      hi: 'खंड ३ / ३',
      mr: 'भाग ३ / ३',
      zh: '第三卷（共三卷）',
      'zh-tw': '第三卷（共三卷）',
      ja: '第三巻（全三巻）',
      fr: 'Tome III sur III',
      de: 'Band III von III',
      es: 'Tomo III de III',
      ar: 'المجلد ٣ من ٣',
      ru: 'Том III из III',
      ko: '제3권 / 3권',
      he: 'כרך III מתוך III',
      fa: 'جلد ۳ از ۳',
      th: 'เล่ม ๓ จาก ๓',
      vi: 'Tập III / III',
      bn: 'খণ্ড ৩ / ৩',
      el: 'Τόμος III από III',
      pt: 'Volume III de III',
      ta: 'தொகுதி 3 / 3',
      te: 'సంపుటి ౩ / ౩',
      kn: 'ಸಂಪುಟ ೩ / ೩',
      ml: 'വാല്യം 3 / 3',
      gu: 'ભાગ ૩ / ૩',
      pa: 'ਭਾਗ ੩ / ੩',
      or: 'ଖଣ୍ଡ ୩ / ୩',
      as: 'খণ্ড ৩ / ৩',
      ur: 'جلد ۳ از ۳',
      sa: 'खण्डः ३ / ३',
      ks: 'جلد ۳ از ۳',
      sd: 'جلد ۳ منجھان ۳',
      ne: 'खण्ड ३ / ३',
      kok: 'भाग ३ / ३',
      mai: 'खण्ड ३ / ३',
      doi: 'भाग ३ / ३',
      brx: 'खोन्दो ३ / ३',
      mni: 'ꯈꯣꯝꯖꯤꯟ ꯳ / ꯳',
      sat: 'ᱦᱟᱹᱴᱤᱧ ᱓ / ᱓',
      ...EUROPEAN_VOL3_TAGS,
    },
    synopsis:
      'Eleven hours after Varga’s Bern railhead quarantine delay, all five interconnected operatives converge in Geneva to align Henrik’s brass dividers, Berek’s 1938 copper matrix, Marta’s twelve nightingale marks, Varga’s duplicate seal die, and Nadine’s violet-ink custody stubs before the winter tribunal.',
    handoffHeading: 'Volume II → Volume III Handoff Bridge (29 December 1962 · 06:15 CET · Convergence)',
    handoffIntro:
      'Volume III resolves every Mystery Object and moral arc carried from Volumes I and II: Henrik removes his Trieste splint to testify publicly; Marta returns to Prague under Canton safe-conduct with all twelve nightingale margin marks; Tomas Berek strikes a live wet-ink proof from the 1938 copper matrix; Emil Varga turns in the duplicate GRZ-02 die; and Nadine Orell enters her violet-ink ledger into the permanent treaty record.',
    chapters: VOLUME_3_CHAPTERS,
  },
};

export const VOLUME_ORDER: SeriesVolumeNumber[] = [1, 2, 3];

export function getVolumeInfo(volumeNumber: SeriesVolumeNumber): SeriesVolumeInfo {
  return SERIES_VOLUMES[volumeNumber] || SERIES_VOLUMES[1];
}

export function emitSeriesContinuityBible(
  language: ManuscriptLanguage,
  includedVolumes: SeriesVolumeNumber[]
): string {
  const seriesTitle = SERIES_TITLE_BY_LANG[language] || SERIES_TITLE_BY_LANG.en;
  const lines: string[] = [
    '══════════════════════════════════════════════════════════════════════════════',
    `SERIES CONTINUITY BIBLE — ${seriesTitle.toUpperCase()}`,
    `Included Volumes in Box Set: ${includedVolumes.map((v) => `Volume ${SERIES_VOLUMES[v].roman} (${SERIES_VOLUMES[v].titleEn})`).join(' · ')}`,
    'Master Anchor Calendar ("One Clock" Rule): 14 October 1962 — 14 February 1963',
    '══════════════════════════════════════════════════════════════════════════════',
    '',
    '1. VOLUME ARCHITECTURE & TIMELINE',
    '──────────────────────────────────────────────────────────────────────────────',
  ];

  for (const v of includedVolumes) {
    const info = SERIES_VOLUMES[v];
    lines.push(
      `  Volume ${info.roman}: ${info.localizedTitle[language]} (${info.titleEn})`,
      `    ISBN:     ${info.isbn}`,
      `    Timeline: ${info.timelineSpan}`,
      `    Route:    ${info.primaryRoute}`,
      `    Synopsis: ${info.synopsis}`,
      ''
    );
  }

  lines.push(
    '2. INTERCONNECTED CHARACTER MATRIX (KNOWLEDGE, TELLS & ANTI-RESET ARCS)',
    '──────────────────────────────────────────────────────────────────────────────'
  );

  for (const char of SERIES_CHARACTERS) {
    lines.push(
      `  ◆ ${char.name} — ${char.role}`,
      `    Physical Tell: ${char.physicalTell}`,
      `    Moral Arc:     ${char.moralArcSummary}`
    );
    for (const v of includedVolumes) {
      const st = char.volumes[v];
      lines.push(
        `      [Vol ${SERIES_VOLUMES[v].roman} · ${st.stationCode}] ${st.location}`,
        `        Status/Alias: ${st.aliasStatus}`,
        `        Physical:     ${st.physicalState}`,
        `        Inventory:    ${st.carriedArtifacts.join('; ')}`,
        `        Knowledge:    ${st.knowledgeEarned}`,
        `        Moral Shift:  ${st.moralEvolution}`
      );
    }
    lines.push('');
  }

  lines.push(
    '3. VOLUME-TO-VOLUME HANDOFF INVENTORIES (NO CONVENIENT RESETS)',
    '──────────────────────────────────────────────────────────────────────────────'
  );

  for (const bridge of VOLUME_HANDOFF_BRIDGES) {
    lines.push(
      `  Vol ${SERIES_VOLUMES[bridge.fromVolume].roman} → Vol ${SERIES_VOLUMES[bridge.toVolume].roman} | ${bridge.handoffTimestamp} | ${bridge.handoffLocation}`,
      `    Transit Window: ${bridge.transitWindow}`,
      `    Summary:        ${bridge.summary}`,
      '    Carried Fallout:'
    );
    for (const pt of bridge.falloutPoints) lines.push(`      - ${pt}`);
    lines.push('    Carried Inventory:');
    for (const item of bridge.carriedInventory) lines.push(`      - ${item}`);
    lines.push('');
  }

  lines.push(
    '4. CHEKHOV’S GUN PLANT-AND-PAYOFF AUDIT',
    '──────────────────────────────────────────────────────────────────────────────'
  );

  for (const art of CHEKHOV_ARTIFACTS) {
    lines.push(
      `  ■ ${art.name} (${art.category})`,
      `    Plant    (Vol ${SERIES_VOLUMES[art.planted.volume].roman} · ${art.planted.chapterId}): ${art.planted.detail}`,
      `    Escalate (Vol ${SERIES_VOLUMES[art.escalated.volume].roman} · ${art.escalated.chapterId}): ${art.escalated.detail}`,
      `    Payoff   (Vol ${SERIES_VOLUMES[art.payoff.volume].roman} · ${art.payoff.chapterId}): ${art.payoff.detail}`,
      ''
    );
  }

  return lines.join('\n');
}
