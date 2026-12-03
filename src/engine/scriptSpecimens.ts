import type { ContentBlock, InlineRun, ManuscriptLanguage } from '../types/manuscript';

export interface NormalizationSpecimenRecord {
  id: string;
  sectionId: string;
  blockId: string;
  nfcText: string;
  nfcCodePoints: string[];
  nfdText: string;
  nfdCodePoints: string[];
  notes: string;
}

export interface ScriptStressSpecimen {
  scriptFamily: string;
  featureSummary: string;
  nativeText: string;
  rtlInsideLtrRuns: InlineRun[];
  ltrInsideRtlRuns: InlineRun[];
}

export const NFC_SPECIMEN_TEXT = 'caf\u00E9 na\u00EFve r\u00E9sum\u00E9 \u0141\u00F3d\u017A'.normalize('NFC');
export const NFD_SPECIMEN_TEXT = 'cafe\u0301 nai\u0308ve re\u0301sume\u0301 Lo\u0301dz\u0301'.normalize('NFD');

export function toCodePointList(str: string): string[] {
  const cps: string[] = [];
  for (const ch of str) {
    const cp = ch.codePointAt(0);
    if (cp !== undefined) {
      cps.push(`U+${cp.toString(16).toUpperCase().padStart(4, '0')}`);
    }
  }
  return cps;
}

const NATIVE_SCRIPT_STRESS: Record<ManuscriptLanguage, { scriptFamily: string; featureSummary: string; nativeText: string }> = {
  en: {
    scriptFamily: 'Latin',
    featureSummary: 'Typographic ligatures, dashes, smart quotes, and technical symbols',
    nativeText: 'Archival copperplate proofing verifies em-dashes—and en-dashes (1962–1963)—alongside typographic ligatures (ﬁle, ﬂow, oﬃcial) and section marks (§14).',
  },
  de: {
    scriptFamily: 'Latin',
    featureSummary: 'Umlauts, Eszett (ß), capital sharp S (ẞ), and guillemets',
    nativeText: 'Die Kupferstich-Prüfung überprüft große Maßstäbe, Straßenverzeichnisse, Übergrößenträger und „Anführungszeichen“ sowie »Guillemets« im Archivbestand.',
  },
  fr: {
    scriptFamily: 'Latin',
    featureSummary: 'Accented vowels, cedilla, oe-ligature (œ), and narrow no-break spaces',
    nativeText: 'L’œuvre cartographique de l’archive vérifie les accents aigus, graves, circonflexes, le tréma (naïve), la cédille (façade) et les guillemets «\u00A0français\u00A0».',
  },
  es: {
    scriptFamily: 'Latin',
    featureSummary: 'Inverted punctuation (¿ ¡), tilde ñ, and acute vowels',
    nativeText: '¿Conserva el importador la ñ española, los acentos gráficos (cartografía, verificación, índice) y la diéresis (pingüino) sin alterar los signos ¡exactos!?',
  },
  pt: {
    scriptFamily: 'Latin',
    featureSummary: 'Nasal tilde (ã, õ), cedilla (ç), acute, grave, and circumflex accents',
    nativeText: 'A verificação arquivística preserva ç, ã, õ, ê, ô e à em registros cartográficos: edição, revisão, atenção, órgãos e experiência técnica.',
  },
  it: {
    scriptFamily: 'Latin',
    featureSummary: 'Grave and acute Italian accents with apostrophized elisions',
    nativeText: 'L’archivio verifica gli accenti gravi e acuti (città, perché, più, così, caffè, né) e le virgolette «caporali» nella collazione dei registri marittimi.',
  },
  nl: {
    scriptFamily: 'Latin',
    featureSummary: 'Trema/diaeresis vowels and IJ digraph collation',
    nativeText: 'De archiefcontrole toetst trema’s (coördinatie, reële, zeeën, geëxporteerd) en Nederlandse plaatsnamen zoals IJmuiden en ’s-Gravenhage.',
  },
  pl: {
    scriptFamily: 'Latin',
    featureSummary: 'Polish ogonek, kreska, slashed ł, and dot-above ż',
    nativeText: 'Kontrola archiwalna sprawdza wszystkie polskie znaki diakrytyczne: zażółć gęślą jaźń, Łódź, Gdańsk, źródełko oraz współrzędne geodezyjne.',
  },
  sv: {
    scriptFamily: 'Latin',
    featureSummary: 'Nordic ring-above å and umlauts ä, ö',
    nativeText: 'Arkivgranskningen kontrollerar å, ä och ö i sjökortens längdgrader: Göteborg, Malmö, Åland, översiktskarta och noggrannhet.',
  },
  da: {
    scriptFamily: 'Latin',
    featureSummary: 'Danish ligature æ, slashed ø, and ring-above å',
    nativeText: 'Arkivkontrollen efterprøver æ, ø og å i søkortets målinger: København, Århus, Øresund, nøjagtighed og håndskrevne anmærkninger.',
  },
  no: {
    scriptFamily: 'Latin',
    featureSummary: 'Norwegian æ, ø, å and guillemet quotation marks',
    nativeText: 'Arkivkontrollen etterprøver æ, ø og å i sjøkartets koordinater: Ålesund, Tromsø, Østfold, «nøyaktighet» og høydemålinger.',
  },
  fi: {
    scriptFamily: 'Latin',
    featureSummary: 'Finnish front vowels ä, ö, å and compound agglutination',
    nativeText: 'Arkistotarkastus vahvistaa merikarttojen ä- ja ö-kirjaimet: Jyväskylä, Hämeenlinna, säilytysjärjestelmä ja yhteensopivuustarkistus.',
  },
  cs: {
    scriptFamily: 'Latin',
    featureSummary: 'Czech háček (č, ď, ě, ň, ř, š, ť, ž), čárka, and kroužek (ů)',
    nativeText: 'Archivní ověření kontroluje českou diakritiku: příliš žluťoučký kůň úpěl ďábelské ódy, záznamy z Brna, Plzně a Českých Budějovic.',
  },
  hu: {
    scriptFamily: 'Latin',
    featureSummary: 'Hungarian double acute accents (ő, ű) and long vowels',
    nativeText: 'Az archívumi ellenőrzés vizsgálja a magyar kettős ékezeteket: árvíztűrő tükörfúrógép, Győr, Székesfehérvár és térképészeti jegyzék.',
  },
  ro: {
    scriptFamily: 'Latin',
    featureSummary: 'Romanian comma-below ș, ț and breve ă, circumflex â, î',
    nativeText: 'Verificarea arhivistică păstrează corect diacriticele românești cu virgulă dedesubt: ș, ț, ă, â, î — București, Iași, Constanța și înregistrări.',
  },
  uk: {
    scriptFamily: 'Cyrillic',
    featureSummary: 'Ukrainian Cyrillic letters є, і, ї, ґ and typographic apostrophe',
    nativeText: 'Архівна перевірка зберігає українські літери є, і, ї, ґ та апостроф: Київ, Львів, об’єднаний каталог, ґрунтовне картографування.',
  },
  bg: {
    scriptFamily: 'Cyrillic',
    featureSummary: 'Bulgarian Cyrillic with ъ, й, щ, ю, я and quotation marks',
    nativeText: 'Архивната проверка потвърждава българската кирилица: съдържание, картографски бележки, „точни координати“ и пристанищни регистри.',
  },
  hr: {
    scriptFamily: 'Latin',
    featureSummary: 'Croatian carons (č, ć, š, ž) and stroked đ',
    nativeText: 'Arhivska provjera čuva hrvatske dijakritičke znakove č, ć, đ, š, ž: Rijeka, Šibenik, Đakovo, bilješke i točnost pomorskih karata.',
  },
  sk: {
    scriptFamily: 'Latin',
    featureSummary: 'Slovak ä, ô, ĺ, ŕ, ľ, ť, ď, ň and acute/caron marks',
    nativeText: 'Archívne overenie zachováva slovenské znaky ä, ô, ĺ, ŕ, ľ, č, š, ž: Žilina, Košice, pamätný záznam, dôkladná kontrola a vŕba.',
  },
  sl: {
    scriptFamily: 'Latin',
    featureSummary: 'Slovenian carons (č, š, ž) and maritime archival terminology',
    nativeText: 'Arhivski pregled ohranja slovenske šumnike č, š, ž: Ljubljana, Koper, Tržaški zaliv, natančnost meritev in kartografski zapis.',
  },
  lt: {
    scriptFamily: 'Latin',
    featureSummary: 'Lithuanian ogoneks (ą, ę, į, ų), macron ū, dot-above ė, and carons',
    nativeText: 'Archyvinė patikra išsaugo visas lietuviškas raides ą, č, ę, ė, į, š, ų, ū, ž: Klaipėda, Šiauliai, jūrinių žemėlapių tikslumas.',
  },
  lv: {
    scriptFamily: 'Latin',
    featureSummary: 'Latvian macrons (ā, ē, ī, ū) and cedilla/comma palatals (ģ, ķ, ļ, ņ)',
    nativeText: 'Arhīva pārbaude saglabā latviešu garumzīmes un mīkstinājuma zīmes: Rīga, Liepāja, jūras kartogrāfija, precīzi mērījumi un rēķini.',
  },
  et: {
    scriptFamily: 'Latin',
    featureSummary: 'Estonian tilde õ and umlauts ä, ö, ü plus š, ž',
    nativeText: 'Arhiivikontroll säilitab eesti tähed õ, ä, ö, ü, š ja ž: Pärnu, Saaremaa, merekaartide mõõdistusandmed ja täpsustatud märkmed.',
  },
  ca: {
    scriptFamily: 'Latin',
    featureSummary: 'Catalan punt volat (l·l), cedilla ç, and grave/acute vowels',
    nativeText: 'La verificació arxivística conserva la ela geminada (col·lecció, paral·lel, il·lustració), la ç (força) i els accents oberts i tancats.',
  },
  ga: {
    scriptFamily: 'Latin',
    featureSummary: 'Irish síneadh fada (á, é, í, ó, ú) and eclipsis/lenition casing',
    nativeText: 'Deimhníonn an t-iniúchadh cartlainne gach síneadh fada (á, é, í, ó, ú): Baile Átha Cliath, Gaillimh, léarscáileanna mara agus nótaí beachta.',
  },
  ru: {
    scriptFamily: 'Cyrillic',
    featureSummary: 'Russian Cyrillic including ё, й, ъ, ь and guillemets',
    nativeText: 'Архивная сверка сохраняет буквы ё, й, ъ, ь и типографские кавычки «ёлочки»: съёмка береговой линии, учётный номер и чертёж.',
  },
  el: {
    scriptFamily: 'Greek',
    featureSummary: 'Modern Greek tonos, dialytika, final sigma (ς), and polytonic sample',
    nativeText: 'Η αρχειακή επαλήθευση διατηρεί τους τόνους, τα διαλυτικά (αϊ, οϊ) και το τελικό σίγμα (ς): χαρτογραφικός πίνακας, ἀκρίβεια μετρήσεων.',
  },
  vi: {
    scriptFamily: 'Latin',
    featureSummary: 'Vietnamese stacked diacritics (vowel quality + tone mark)',
    nativeText: 'Kiểm chứng lưu trữ giữ nguyên toàn bộ dấu thanh chồng chất tiếng Việt: nước, người, đường, chuyển tiếp, nghiên cứu, chuẩn mực và bản đồ.',
  },
  zh: {
    scriptFamily: 'Han (Simplified)',
    featureSummary: 'Simplified Hanzi, CJK full-width punctuation, and full-width numerals',
    nativeText: '档案馆核验简体汉字与全角标点符号：「子午线档案录」、《海图目录》；精确度（１９６２年１１月）——不遗漏任何字符！',
  },
  'zh-tw': {
    scriptFamily: 'Han (Traditional)',
    featureSummary: 'Traditional Hanzi, CJK corner brackets, and full-width forms',
    nativeText: '檔案館核驗繁體漢字與全形標點符號：「子午線檔案錄」、《海圖目錄》；精確度（１９６２年１１月）——確保字元完整無缺！',
  },
  ja: {
    scriptFamily: 'Kanji + Hiragana + Katakana',
    featureSummary: 'Mixed Kanji/Kana, Japanese quotation brackets, iteration mark, and full-width forms',
    nativeText: '海図測量局の検証記録：「子午線アーカイブ」『第拾四号原版』・カタカナ表記（チェックサム確認）、全角数字（１９６２年）および々・〜記号。',
  },
  ko: {
    scriptFamily: 'Hangul',
    featureSummary: 'Composed Hangul syllables, CJK punctuation, and mixed numeral spacing',
    nativeText: '해양 지도 보관소 검증 기록: 「자오선 기록철」 제14호 동판 원판, 정밀 측량 수치(1962년 11월) 및 한글 음절 조합 무결성 확인.',
  },
  th: {
    scriptFamily: 'Thai',
    featureSummary: 'Thai script without inter-word spaces, tone marks, above/below vowels, and Thai digits',
    nativeText: 'การตรวจสอบความถูกต้องของต้นฉบับภาษาไทยโดยไม่มีช่องว่างระหว่างคำพร้อมวรรณยุกต์และสระบนล่างในเอกสารแผนที่เดินเรือฉบับที่๑๔ปี๒๕๐๕',
  },
  ar: {
    scriptFamily: 'Arabic',
    featureSummary: 'Arabic contextual joining, optional diacritics (tashkil), Arabic-Indic digits, and bidi marks',
    nativeText: 'يُؤَكِّدُ سِجِلُّ الأرشيف البحريّ سلامةَ الرَّبط الحرفيّ والتشكيل وعلامات الترقيم العربية (،؛؟) والأرقام ١٩٦٢م في المخطوطات المتعددة\u200F.',
  },
  he: {
    scriptFamily: 'Hebrew',
    featureSummary: 'Hebrew non-joining RTL letters, final forms (ך ם ן ף ץ), and niqqud vowel points',
    nativeText: 'בְּדִיקַת הָאַרְכִיוֹן הַיַּמִּי שׁוֹמֶרֶת עַל נִקּוּד מָלֵא, אוֹתִיּוֹת סוֹפִיּוֹת (ך ם ן ף ץ) וְגֵרְשַׁיִם בְּמִסְמְכֵי הַמִּיפּוּי שֶׁל שְׁנַת 1962.',
  },
  fa: {
    scriptFamily: 'Arabic (Persian)',
    featureSummary: 'Persian letters (پ چ ژ گ), ZWNJ (نیم‌فاصله), and Eastern Persian digits',
    nativeText: 'بررسی بایگانی دریایی شکل‌های فارسی (پ، چ، ژ، گ)، نیم‌فاصله در واژه‌های «می‌شود»، «کتاب‌ها» و «ثبت‌شده» و ارقام فارسی ۱۹۶۲ را حفظ می‌کند.',
  },
  ur: {
    scriptFamily: 'Arabic (Nastaliq/Urdu)',
    featureSummary: 'Urdu extended letters (ٹ ڈ ڑ ے ں ھ) and RTL joining with ZWNJ',
    nativeText: 'بحری دستاویزات کی جانچ اردو کے مخصوص حروف (ٹ، ڈ، ڑ، ں، ے، ھ)، درست جوڑ اور اعداد ۱۹۶۲ کی مکمل حفاظت کی تصدیق کرتی ہے۔',
  },
  ks: {
    scriptFamily: 'Arabic (Kashmiri)',
    featureSummary: 'Kashmiri Perso-Arabic vowel marks and extended consonant joining',
    nativeText: 'کٲشُر دستاویز ریکارڈ چھُ بحری نقشَن، خاص حرفَن تہٕ ۱۹۶۲ کِس تاریخس منٛز درست متن برقرار تھاوان۔',
  },
  sd: {
    scriptFamily: 'Arabic (Sindhi)',
    featureSummary: 'Sindhi implosive/aspirated Perso-Arabic letters (ٻ ڀ ٺ ڦ ڳ ڻ)',
    nativeText: 'سنڌي آرڪائيو جاچ بحري نقشن، خاص اکرن (ٻ، ڀ، ٺ، ڦ، ڳ، ڻ) ۽ ۱۹۶۲ جي تاريخي رڪارڊ جي درستگي جي تصديق ڪري ٿي.',
  },
  hi: {
    scriptFamily: 'Devanagari',
    featureSummary: 'Devanagari conjuncts (क्ष, त्र, ज्ञ, श्र), reph, nukta, chandrabindu, and matras',
    nativeText: 'अभिलेखीय सत्यापन देवनागरी संयुक्ताक्षरों (क्षत्रिय, प्रक्षेपण, ज्ञानेश्वर, श्रृंखला), अनुस्वार, चंद्रबिंदु (आँकड़े), नुक्ता (क़, ज़) और मात्राओं की सटीकता जाँचता है।',
  },
  mr: {
    scriptFamily: 'Devanagari',
    featureSummary: 'Marathi Devanagari with ळ, eyelash reph (ऱ्ह), and conjunct clusters',
    nativeText: 'मराठी अभिलेख पडताळणीमध्ये ळ-कार, ऱ्हास, संयुक्ताक्षरे (क्ष, ज्ञ, त्र, श्र) आणि अनुस्वारयुक्त नोंदींची अचूक जपणूक तपासली जाते.',
  },
  sa: {
    scriptFamily: 'Devanagari',
    featureSummary: 'Sanskrit Devanagari avagraha (ऽ), visarga (ः), and multi-consonant conjuncts',
    nativeText: 'अभिलेखपरीक्षा संस्कृतसंयुक्ताक्षराणां (क्ष, ज्ञ, द्वन्द्व, स्त्री), विसर्गस्य, अवग्रहस्य (सोऽयम्) तथा मात्राणां शुद्धतां प्रमाणयति।',
  },
  ne: {
    scriptFamily: 'Devanagari',
    featureSummary: 'Nepali Devanagari conjuncts, halanta, and chandrabindu',
    nativeText: 'अभिलेखीय परीक्षणले नेपाली देवनागरीका संयुक्ताक्षर (क्ष, त्र, ज्ञ, श्र), चन्द्रबिन्दु (गाउँ, पाँच) र हलन्त अक्षरहरूको शुद्धता जाँच गर्दछ।',
  },
  kok: {
    scriptFamily: 'Devanagari',
    featureSummary: 'Konkani Devanagari conjuncts, ळ, and nasalization marks',
    nativeText: 'कोंकणी अभिलेख तपासणींत संयुक्ताक्षरां, ळ-कार, अनुस्वार आनी दर्याच्या नकाशांच्यो अचूक नोंदी सांभाळून दवरतात.',
  },
  mai: {
    scriptFamily: 'Devanagari',
    featureSummary: 'Maithili Devanagari conjuncts, vowel signs, and archival prose',
    nativeText: 'मैथिली अभिलेख सत्यापनमे देवनागरी संयुक्ताक्षर (क्ष, त्र, ज्ञ), मात्रा आ अनुस्वारक शुद्धता समुद्री मानचित्र अभिलेखमे सुरक्षित रहैत अछि।',
  },
  doi: {
    scriptFamily: 'Devanagari',
    featureSummary: 'Dogri Devanagari tonal/aspirated conjuncts and vowel matras',
    nativeText: 'डोगरी अभिलेख जांच देवनागरी संयुक्ताक्षरें, मात्राएं ते समुद्री नक्शें दे सटीक विवरणें दी शुद्धता पक्की करदी ऐ।',
  },
  brx: {
    scriptFamily: 'Devanagari',
    featureSummary: 'Bodo Devanagari vowel signs, conjuncts, and numerals',
    nativeText: 'बरʼ अभिलेख आनजादनाया देवनागरी हांखो, मात्रा आरो लैथोमा मानसावगारिनि थार फोरमायथिखौ रैखा खालामो।',
  },
  bn: {
    scriptFamily: 'Bengali',
    featureSummary: 'Bengali conjuncts (ক্ষ, জ্ঞ, ত্ত, শ্র), split matras (ো, ৌ), and Bengali digits',
    nativeText: 'অভিলেখাগার যাচাইকরণ বাংলা যুক্তাক্ষর (ক্ষ, জ্ঞ, শ্র, ন্ত্র), কারচিহ্ন (ে, ো, ৌ), চন্দ্রবিন্দু এবং বাংলা সংখ্যা ১৯৬২-এর অখণ্ডতা নিশ্চিত করে।',
  },
  as: {
    scriptFamily: 'Bengali-Assamese',
    featureSummary: 'Assamese distinct ৰ and ৱ letters with Indic conjunct clusters',
    nativeText: 'অভিলেখাগাৰ পৰীক্ষাই অসমীয়া বিশেষ আখৰ (ৰ, ৱ), যুক্তাক্ষৰ (ক্ষ, জ্ঞ, শ্ৰ) আৰু সাগৰীয় মানচিত্ৰৰ সঠিক তথ্য সুৰক্ষিত ৰাখে।',
  },
  ta: {
    scriptFamily: 'Tamil',
    featureSummary: 'Tamil pulli (virama), split vowels (ொ, ோ, ௌ), and Grantha conjuncts (க்ஷ, ஸ்ரீ)',
    nativeText: 'ஆவணக் காப்பகச் சரிபார்ப்பு தமிழ் உயிர்மெய் எழுத்துகள் (கொ, கோ, கௌ), புள்ளி மற்றும் கிரந்தக் கூட்டெழுத்துகளின் துல்லியத்தை உறுதி செய்கிறது.',
  },
  te: {
    scriptFamily: 'Telugu',
    featureSummary: 'Telugu vattulu subscript conjuncts, vowel matras, and anusvara',
    nativeText: 'ఆర్కైవ్ తనిఖీ తెలుగు ఒత్తులు (క్ష, జ్ఞ, త్ర, శ్ర), గుణింతాలు మరియు సముద్ర పటాల కచ్చితత్వాన్ని నిర్ధారిస్తుంది.',
  },
  kn: {
    scriptFamily: 'Kannada',
    featureSummary: 'Kannada ottakshara conjuncts, arkavattu, and vowel signs',
    nativeText: 'ದಾಖಲೆ ಪರಿಶೀಲನೆಯು ಕನ್ನಡ ಒತ್ತಕ್ಷರಗಳು (ಕ್ಷ, ಜ್ಞ, ತ್ರ, ಶ್ರ), ಗುಣಿತಾಕ್ಷರಗಳು ಮತ್ತು ನೌಕಾ ನಕ್ಷೆಗಳ ನಿಖರತೆಯನ್ನು ದೃಢಪಡಿಸುತ್ತದೆ.',
  },
  ml: {
    scriptFamily: 'Malayalam',
    featureSummary: 'Malayalam chillu letters (ൺ ൻ ർ ൽ ൾ), stacked conjuncts, and split vowels',
    nativeText: 'ആർക്കൈവ് പരിശോധന മലയാളത്തിലെ ചില്ലക്ഷരങ്ങൾ (ൺ, ൻ, ർ, ൽ, ൾ), കൂട്ടക്ഷരങ്ങൾ (ക്ഷ, ജ്ഞ, ത്ര) എന്നിവയുടെ കൃത്യത ഉറപ്പാക്കുന്നു.',
  },
  gu: {
    scriptFamily: 'Gujarati',
    featureSummary: 'Gujarati conjunct clusters (ક્ષ, જ્ઞ, ત્ર, શ્ર), matras, and Gujarati digits',
    nativeText: 'અભિલેખાગાર ચકાસણી ગુજરાતી જોડાક્ષરો (ક્ષ, જ્ઞ, ત્ર, શ્ર), માત્રાઓ અને ૧૯૬૨ના દરિયાઈ નકશાઓની ચોકસાઈ જાળવે છે.',
  },
  pa: {
    scriptFamily: 'Gurmukhi',
    featureSummary: 'Gurmukhi tippi, bindi, addak gemination, and pairin subscript consonants',
    nativeText: 'ਪੁਰਾਲੇਖ ਜਾਂਚ ਗੁਰਮੁਖੀ ਲਿਪੀ ਦੀਆਂ ਮਾਤਰਾਵਾਂ, ਟਿੱਪੀ, ਬਿੰਦੀ, ਅੱਧਕ (ਪੱਕਾ) ਅਤੇ ਪੈਰੀਂ ਹਾਹਾ/ਰਾਰਾ (ਪ੍ਰਕਾਸ਼) ਦੀ ਸ਼ੁੱਧਤਾ ਯਕੀਨੀ ਬਣਾਉਂਦੀ ਹੈ।',
  },
  or: {
    scriptFamily: 'Odia',
    featureSummary: 'Odia subscript phala conjuncts, split vowel matras, and Odia digits',
    nativeText: 'ଅଭିଲେଖାଗାର ଯାଞ୍ଚ ଓଡ଼ିଆ ଯୁକ୍ତାକ୍ଷର (କ୍ଷ, ଜ୍ଞ, ତ୍ର, ଶ୍ର), ମାତ୍ରା ଏବଂ ୧୯୬୨ର ସାମୁଦ୍ରିକ ମାନଚିତ୍ର ତଥ୍ୟର ସଠିକତା ସୁନିଶ୍ଚିତ କରେ।',
  },
  mni: {
    scriptFamily: 'Meetei Mayek',
    featureSummary: 'Meetei Mayek lonsum finals, cheitap vowel signs, and Meetei numerals',
    nativeText: 'ꯃꯤꯇꯩ ꯃꯌꯦꯛ ꯑꯥꯔꯀꯥꯏꯚ ꯆꯦꯛ-ꯑꯞꯅꯥ ꯂꯣꯟꯁꯨꯝ, ꯆꯩꯇꯞ ꯑꯃꯁꯨꯡ ꯱꯹꯶꯲ꯒꯤ ꯃꯦꯞ ꯔꯦꯀꯣꯔ꯭ꯗꯁꯤꯡꯒꯤ ꯑꯆꯨꯝꯕꯥ ꯐꯤꯚꯝ ꯉꯥꯛꯇꯨꯅꯥ ꯊꯝꯃꯤ꯫',
  },
  sat: {
    scriptFamily: 'Ol Chiki',
    featureSummary: 'Ol Chiki script letters, mu ttuddag nasalization, and Ol Chiki digits',
    nativeText: 'ᱚᱞ ᱪᱤᱠᱤ ᱟᱨᱠᱟᱭᱤᱵᱷ ᱛᱚᱞᱟᱥ ᱫᱚ ᱥᱟᱱᱛᱟᱲᱤ ᱚᱞ ᱟᱨ ᱑᱙᱖᱒ ᱨᱮᱱᱟᱜ ᱱᱚᱠᱥᱟ ᱨᱮᱠᱚᱨᱰ ᱨᱮᱱᱟᱜ ᱥᱟᱹᱨᱤ ᱛᱮᱫ ᱮ ᱥᱟᱵ ᱫᱚᱦᱚᱭᱟ᱾',
  },
};

export function getScriptStressSpecimen(lang: ManuscriptLanguage): ScriptStressSpecimen {
  const entry = NATIVE_SCRIPT_STRESS[lang];

  // Explicit bidirectional stress 1: RTL run embedded inside an LTR paragraph
  const rtlInsideLtrRuns: InlineRun[] = [
    { text: 'LTR-to-RTL bidi check: Station log endorsed as ' },
    { text: '\u2067أرشيف الخرائط البحرية — ميناء ترييستي\u2069', rtl: true, bold: true },
    { text: ' and verified against Levant folio ' },
    { text: '\u2067תִּיק מִיפּוּי יַמִּי 408\u2069', rtl: true },
    { text: ' with H' },
    { text: '2', subscript: true },
    { text: 'O datum and 10' },
    { text: '3', superscript: true },
    { text: ' m precision.' },
  ];

  // Explicit bidirectional stress 2: LTR run embedded inside an RTL paragraph
  const ltrInsideRtlRuns: InlineRun[] = [
    { text: '\u2067تأكيد الإحداثيات البحرية ضمن السجل المرجعي \u2069', rtl: true },
    { text: '\u2066MERIDIAN-VIE-04 / ISO-1962-11-14\u2069', mono: true },
    { text: '\u2067 مع مطابقة النسخة الأصلية بدقة كاملة.\u2069', rtl: true },
  ];

  return {
    scriptFamily: entry.scriptFamily,
    featureSummary: entry.featureSummary,
    nativeText: entry.nativeText,
    rtlInsideLtrRuns,
    ltrInsideRtlRuns,
  };
}

/**
 * Builds the deterministic native-script + bidi + NFC/NFD normalization blocks
 * included in both `small` and `full` manuscripts so every generated book exercises
 * script-specific shaping, bidirectional runs, and Unicode normalization.
 */
export function buildScriptAndNormalizationBlocks(
  lang: ManuscriptLanguage,
  sectionId: string
): { blocks: ContentBlock[]; normalizationSpecimens: NormalizationSpecimenRecord[] } {
  const spec = getScriptStressSpecimen(lang);

  const nativeBlockId = `${sectionId}-script-stress`;
  const bidiLtrBlockId = `${sectionId}-bidi-rtl-in-ltr`;
  const bidiRtlBlockId = `${sectionId}-bidi-ltr-in-rtl`;
  const normBlockId = `${sectionId}-unicode-norm`;

  const blocks: ContentBlock[] = [
    {
      type: 'unicode-specimen',
      id: nativeBlockId,
      title: `Native Script Stress Specimen (${lang.toUpperCase()} — ${spec.scriptFamily})`,
      scriptLabel: spec.scriptFamily,
      runs: [
        { text: spec.nativeText },
      ],
      notes: spec.featureSummary,
    },
    {
      type: 'paragraph',
      id: bidiLtrBlockId,
      indent: false,
      runs: spec.rtlInsideLtrRuns,
    },
    {
      type: 'paragraph',
      id: bidiRtlBlockId,
      indent: false,
      runs: spec.ltrInsideRtlRuns,
    },
    {
      type: 'unicode-specimen',
      id: normBlockId,
      title: 'Unicode Normalization Pair (NFC vs. NFD Combining Marks)',
      scriptLabel: 'NFC + NFD Combining Diacritics',
      runs: [
        { text: 'NFC precomposed: ', bold: true },
        { text: NFC_SPECIMEN_TEXT },
        { text: ' · ' },
        { text: 'NFD decomposed: ', smallCaps: true },
        { text: NFD_SPECIMEN_TEXT },
        { text: '.' },
      ],
      notes: 'Contains identical visible Latin diacritics encoded once in NFC (precomposed) and once in NFD (base letter + combining mark) to test importer normalization behavior.',
    },
  ];

  const normalizationSpecimens: NormalizationSpecimenRecord[] = [
    {
      id: 'norm-nfc-nfd-01',
      sectionId,
      blockId: normBlockId,
      nfcText: NFC_SPECIMEN_TEXT,
      nfcCodePoints: toCodePointList(NFC_SPECIMEN_TEXT),
      nfdText: NFD_SPECIMEN_TEXT,
      nfdCodePoints: toCodePointList(NFD_SPECIMEN_TEXT),
      notes: 'Canonical plain text in manifest sections is normalized to NFC; raw source files emit both NFC and NFD forms verbatim in this specimen block.',
    },
  ];

  return { blocks, normalizationSpecimens };
}
