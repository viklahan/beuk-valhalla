import { ContentBlock, IndexEntryItem, InlineRun, ManuscriptLanguage } from '../types/manuscript';
import { EUROPEAN_SCHOLARLY_LABELS } from './europeanLanguagePacks';

export interface ScholarlyLabels {
  equationWord: string;
  equationAbbr: string;
  listOfFiguresHeading: string;
  listOfFiguresIntro: string;
  listOfFiguresHeaders: [string, string, string, string];
  bibliographyLabel: string;
  bibliographyTitle: string;
  bibliographySubheading: string;
  bibliographyIntro: string;
  indexLabel: string;
  indexTitle: string;
  indexSubheading: string;
  indexIntro: string;
  seeWord: string;
  seeAlsoWord: string;
  crossRefLead: (eqLabel: string, figLabel: string, tblLabel: string, citeKey: string) => string;
}

const SCHOLARLY_LABELS: Record<ManuscriptLanguage, ScholarlyLabels> = {
  en: {
    equationWord: 'Equation',
    equationAbbr: 'Eq.',
    listOfFiguresHeading: 'List of Numbered Figures & Plates',
    listOfFiguresIntro:
      'Every numbered archival plate and analytical figure in this edition carries a stable cross-reference bookmark across RTF, DOCX, ODT, HTML5, Markdown, and EPUB 3.0.',
    listOfFiguresHeaders: ['Figure', 'Plate Asset', 'Chapter Anchor', 'Archival Description'],
    bibliographyLabel: 'Bibliography',
    bibliographyTitle: 'Archival Sources, Cartographic Monographs & Foundry Catalogues',
    bibliographySubheading: 'Selected Primary & Secondary Works Cited',
    bibliographyIntro:
      'All twenty-four bibliographic entries below are cross-linked directly from inline scholarly citations across Chapters I–XII and the critical footnote apparatus.',
    indexLabel: 'Index',
    indexTitle: 'Analytical Subject, Station & Proper-Name Index',
    indexSubheading: 'Alphabetical Index with Cross-Format Locators',
    indexIntro:
      'Locators resolve to exact chapter, figure, equation, and appendix anchors so converters can be verified for back-of-book hyperlink integrity.',
    seeWord: 'see',
    seeAlsoWord: 'See also',
    crossRefLead: () => 'Cross-reference verification:',
  },
  hi: {
    equationWord: 'समीकरण',
    equationAbbr: 'समी.',
    listOfFiguresHeading: 'क्रमांकित चित्रों एवं अभिलेखीय प्लेटों की सूची',
    listOfFiguresIntro:
      'इस संस्करण का प्रत्येक क्रमांकित चित्र RTF, DOCX, ODT, HTML5, Markdown और EPUB 3.0 में स्थिर क्रॉस-रेफ़रेंस बुकमार्क के साथ संबद्ध है।',
    listOfFiguresHeaders: ['चित्र', 'प्लेट फ़ाइल', 'अध्याय संदर्भ', 'अभिलेखीय विवरण'],
    bibliographyLabel: 'संदर्भ ग्रंथसूची',
    bibliographyTitle: 'अभिलेखीय स्रोत, मानचित्रकला विनिबंध एवं टाइप-ढलाई सूचियाँ',
    bibliographySubheading: 'उद्धृत प्राथमिक एवं द्वितीयक ग्रंथ',
    bibliographyIntro:
      'नीचे दी गई सभी चौबीस प्रविष्टियाँ अध्याय १ से अध्याय १२ के अंतर्निहित उद्धरणों और आलोचनात्मक पादटिप्पणियों से सीधे जुड़ी हैं।',
    indexLabel: 'अनुक्रमणिका',
    indexTitle: 'विषय, केंद्र एवं व्यक्तिवाचक नाम अनुक्रमणिका',
    indexSubheading: 'अकारादि क्रम अनुक्रमणिका एवं क्रॉस-फ़ॉर्मेट संकेतक',
    indexIntro:
      'प्रत्येक संकेतक संबंधित अध्याय, चित्र, समीकरण अथवा परिशिष्ट के सटीक बुकमार्क पर जाता है।',
    seeWord: 'देखें',
    seeAlsoWord: 'यह भी देखें',
    crossRefLead: () => 'क्रॉस-रेफ़रेंस सत्यापन:',
  },
  mr: {
    equationWord: 'समीकरण',
    equationAbbr: 'समी.',
    listOfFiguresHeading: 'क्रमांकित आकृत्या व अभिलेखीय फलकांची यादी',
    listOfFiguresIntro:
      'या आवृत्तीतील प्रत्येक क्रमांकित आकृती व छायाचित्र फलक सर्व सात निर्यात स्वरूपांमध्ये स्थिर क्रॉस-रेफरन्स बुकमार्कसह जोडलेले आहे।',
    listOfFiguresHeaders: ['आकृती', 'फलक फाइल', 'प्रकरण संदर्भ', 'अभिलेखीय वर्णन'],
    bibliographyLabel: 'संदर्भसूची',
    bibliographyTitle: 'अभिलेखीय साधने, नकाशाशास्त्र ग्रंथ व मुद्रण-ओतशाळा तालिका',
    bibliographySubheading: 'उद्धृत प्राथमिक व दुय्यम संदर्भ ग्रंथ',
    bibliographyIntro:
      'खालील सर्व चोवीस संदर्भ नोंदी प्रकरण १ ते प्रकरण १२ मधील मजकूर उद्धरणांशी व तळटीपांशी थेट जोडलेल्या आहेत।',
    indexLabel: 'सूची',
    indexTitle: 'विषय, स्थानक व व्यक्तिनाम विश्लेषणात्मक सूची',
    indexSubheading: 'अकारविल्हे सूची व क्रॉस-रेफरन्स दर्शक',
    indexIntro:
      'प्रत्येक दर्शक नेमक्या प्रकरण, आकृती, समीकरण किंवा परिशिष्टाच्या अँकरवर जातो।',
    seeWord: 'पहा',
    seeAlsoWord: 'हेही पहा',
    crossRefLead: () => 'क्रॉस-रेफरन्स पडताळणी:',
  },
  zh: {
    equationWord: '公式',
    equationAbbr: '式',
    listOfFiguresHeading: '编号插图与档案图版目录',
    listOfFiguresIntro:
      '本版本中的每一幅编号档案图版均在 RTF、DOCX、ODT、HTML5、Markdown 与 EPUB 3.0 中保持稳定的交叉引用书签。',
    listOfFiguresHeaders: ['图号', '图版文件', '章节锚点', '档案说明'],
    bibliographyLabel: '参考文献',
    bibliographyTitle: '档案文献、制图学专著与铸字厂目录',
    bibliographySubheading: '引证原始与二手文献目录',
    bibliographyIntro:
      '以下二十四条文献条目与第一章至第十二章正文引文及千余条学术脚注直接建立双向锚点关联。',
    indexLabel: '索引',
    indexTitle: '主题、站点与专名分析索引',
    indexSubheading: '按条目排列的跨格式定位索引',
    indexIntro:
      '各定位符直接指向对应章节、插图、公式与附录锚点，用于验证电子书与文档转换器的书后索引完整性。',
    seeWord: '参见',
    seeAlsoWord: '另见',
    crossRefLead: () => '交叉引用核验：',
  },
  'zh-tw': {
    equationWord: '公式',
    equationAbbr: '式',
    listOfFiguresHeading: '編號插圖與檔案圖版目錄',
    listOfFiguresIntro:
      '本版本中的每一幅編號檔案圖版均在 RTF、DOCX、ODT、HTML5、Markdown 與 EPUB 3.0 中保持穩定的交叉引用書籤。',
    listOfFiguresHeaders: ['圖號', '圖版檔案', '章節錨點', '檔案說明'],
    bibliographyLabel: '參考文獻',
    bibliographyTitle: '檔案文獻、製圖學專著與鑄字廠目錄',
    bibliographySubheading: '引證原始與二手文獻目錄',
    bibliographyIntro:
      '以下二十四條文獻條目與第一章至第十二章正文引文及千餘條學術註腳直接建立雙向錨點關聯。',
    indexLabel: '索引',
    indexTitle: '主題、站點與專名分析索引',
    indexSubheading: '按條目排列的跨格式定位索引',
    indexIntro:
      '各定位符直接指向對應章節、插圖、公式與附錄錨點，用於驗證電子書與文件轉換器的書後索引完整性。',
    seeWord: '參見',
    seeAlsoWord: '另見',
    crossRefLead: () => '交叉引用核驗：',
  },
  ja: {
    equationWord: '数式',
    equationAbbr: '式',
    listOfFiguresHeading: '番号付き図版・記録写真一覧',
    listOfFiguresIntro:
      '本版のすべての番号付き図版は、RTF・DOCX・ODT・HTML5・Markdown・EPUB 3.0間で一貫した相互参照アンカーを保持します。',
    listOfFiguresHeaders: ['図番号', '図版ファイル', '章アンカー', '記録解説'],
    bibliographyLabel: '参考文献',
    bibliographyTitle: '一次史料・測地学モノグラフ・活字鋳造所目録',
    bibliographySubheading: '引用文献一覧（24点）',
    bibliographyIntro:
      '以下の24件の文献目録は、第一章から第十二章の本文引用および脚注群と相互リンクされています。',
    indexLabel: '索引',
    indexTitle: '事項・観測局・人名総合索引',
    indexSubheading: '相互参照ロケータ付き巻末索引',
    indexIntro:
      '各ロケータは該当する章・図版・数式・付録のアンカーへ直接遷移します。',
    seeWord: '参照',
    seeAlsoWord: '関連項目',
    crossRefLead: () => '相互参照照合：',
  },
  fr: {
    equationWord: 'Équation',
    equationAbbr: 'Éq.',
    listOfFiguresHeading: 'Table des figures et planches numérotées',
    listOfFiguresIntro:
      'Chaque planche numérotée possède un signet de renvoi interne stable dans les sept formats exportés.',
    listOfFiguresHeaders: ['Figure', 'Planche', 'Ancre de chapitre', 'Description archivistique'],
    bibliographyLabel: 'Bibliographie',
    bibliographyTitle: 'Sources d’archives, traités cartographiques et catalogues de fonderies',
    bibliographySubheading: 'Ouvrages primaires et secondaires cités',
    bibliographyIntro:
      'Les vingt-quatre références ci-dessous sont reliées directement aux citations des chapitres I à XII et à l’appareil critique.',
    indexLabel: 'Index',
    indexTitle: 'Index analytique des matières, stations et noms propres',
    indexSubheading: 'Index alphabétique avec renvois interactifs',
    indexIntro:
      'Chaque renvoi pointe vers l’ancre exacte du chapitre, de la figure, de l’équation ou de l’annexe.',
    seeWord: 'voir',
    seeAlsoWord: 'Voir aussi',
    crossRefLead: () => 'Vérification des renvois :',
  },
  de: {
    equationWord: 'Gleichung',
    equationAbbr: 'Gl.',
    listOfFiguresHeading: 'Abbildungs- und Tafelverzeichnis',
    listOfFiguresIntro:
      'Jede nummerierte Archivtafel besitzt eine stabile Querverweis-Textmarke in allen sieben Exportformaten.',
    listOfFiguresHeaders: ['Abbildung', 'Bilddatei', 'Kapitelanker', 'Archivbeschreibung'],
    bibliographyLabel: 'Bibliografie',
    bibliographyTitle: 'Archivquellen, kartografische Monografien und Schriftgießereikataloge',
    bibliographySubheading: 'Zitierte Primär- und Sekundärliteratur',
    bibliographyIntro:
      'Alle vierundzwanzig Einträge sind direkt mit den Literaturverweisen in den Kapiteln I–XII verknüpft.',
    indexLabel: 'Register',
    indexTitle: 'Sach-, Stations- und Personenregister',
    indexSubheading: 'Alphabetisches Register mit Querverweis-Sprungmarken',
    indexIntro:
      'Jede Fundstelle verweist direkt auf das entsprechende Kapitel, die Abbildung, die Gleichung oder den Anhang.',
    seeWord: 'siehe',
    seeAlsoWord: 'Siehe auch',
    crossRefLead: () => 'Querverweis-Prüfung:',
  },
  es: {
    equationWord: 'Ecuación',
    equationAbbr: 'Ec.',
    listOfFiguresHeading: 'Índice de figuras y láminas numeradas',
    listOfFiguresIntro:
      'Cada lámina numerada dispone de un marcador de referencia cruzada estable en los siete formatos de exportación.',
    listOfFiguresHeaders: ['Figura', 'Archivo', 'Ancla de capítulo', 'Descripción documental'],
    bibliographyLabel: 'Bibliografía',
    bibliographyTitle: 'Fuentes de archivo, monografías cartográficas y catálogos tipográficos',
    bibliographySubheading: 'Obras primarias y secundarias citadas',
    bibliographyIntro:
      'Las veinticuatro referencias siguientes están enlazadas desde las citas de los capítulos I–XII y el aparato de notas.',
    indexLabel: 'Índice analítico',
    indexTitle: 'Índice temático, de estaciones y onomástico',
    indexSubheading: 'Índice alfabético con localizadores cruzados',
    indexIntro:
      'Cada localizador enlaza con el ancla exacta del capítulo, figura, ecuación o apéndice correspondiente.',
    seeWord: 'véase',
    seeAlsoWord: 'Véase también',
    crossRefLead: () => 'Verificación de referencias cruzadas:',
  },
  ar: {
    equationWord: 'معادلة',
    equationAbbr: 'معادلة',
    listOfFiguresHeading: 'فهرس الأشكال واللوحات الأرشيفية المرقّمة',
    listOfFiguresIntro:
      'تحمل كل لوحة مرقّمة في هذه الطبعة إشارة مرجعية متصالبة ثابتة عبر جميع الصيغ السبع المصدّرة.',
    listOfFiguresHeaders: ['الشكل', 'ملف اللوحة', 'مرساة الفصل', 'الوصف الأرشيفي'],
    bibliographyLabel: 'المراجع',
    bibliographyTitle: 'المصادر الأرشيفية والدراسات الخرائطية وفهارس المسابك',
    bibliographySubheading: 'قائمة المصادر الأولية والثانوية المستشهد بها',
    bibliographyIntro:
      'ترتبط المداخل الأربعة والعشرون التالية ارتباطاً مباشراً بالإحالات المرجعية في الفصول I–XII وجهاز الحواشي.',
    indexLabel: 'الكشّاف',
    indexTitle: 'الكشّاف التحليلي للموضوعات والمحطات والأعلام',
    indexSubheading: 'كشّاف هجائي مزوّد بروابط الإحالة الداخلية',
    indexIntro:
      'تنتقل كل إحالة مباشرة إلى موضع الفصل أو الشكل أو المعادلة أو الملحق المحدد.',
    seeWord: 'انظر',
    seeAlsoWord: 'انظر أيضاً',
    crossRefLead: () => 'التحقق من الإحالات المرجعية:',
  },
  ru: {
    equationWord: 'Уравнение',
    equationAbbr: 'Ур.',
    listOfFiguresHeading: 'Список нумерованных иллюстраций и таблиц',
    listOfFiguresIntro:
      'Каждая нумерованная архивная иллюстрация снабжена стабильной перекрёстной закладкой во всех семи форматах экспорта.',
    listOfFiguresHeaders: ['Рисунок', 'Файл', 'Якорь главы', 'Архивное описание'],
    bibliographyLabel: 'Библиография',
    bibliographyTitle: 'Архивные источники, картографические монографии и каталоги словолитен',
    bibliographySubheading: 'Цитируемые первоисточники и исследования',
    bibliographyIntro:
      'Все двадцать четыре библиографические записи связаны перекрёстными ссылками с главами I–XII и аппаратом примечаний.',
    indexLabel: 'Указатель',
    indexTitle: 'Предметно-именной и станционный указатель',
    indexSubheading: 'Алфавитный указатель с перекрёстными локаторами',
    indexIntro:
      'Каждый локатор ведёт непосредственно к якорю соответствующей главы, рисунка, уравнения или приложения.',
    seeWord: 'см.',
    seeAlsoWord: 'См. также',
    crossRefLead: () => 'Проверка перекрёстных ссылок:',
  },
  ko: {
    equationWord: '수식',
    equationAbbr: '식',
    listOfFiguresHeading: '번호가 매겨진 도판 및 기록 사진 목록',
    listOfFiguresIntro:
      '본 판의 모든 도판은 RTF, DOCX, ODT, HTML5, Markdown, EPUB 3.0 간 일관된 상호 참조 책갈피를 유지합니다.',
    listOfFiguresHeaders: ['도판', '파일명', '장 기준점', '기록 설명'],
    bibliographyLabel: '참고문헌',
    bibliographyTitle: '기록 사료, 지도학 단행본 및 활자 주조소 목록',
    bibliographySubheading: '인용된 1차 및 2차 문헌',
    bibliographyIntro:
      '아래 24건의 서지 항목은 제1장~제12장의 본문 인용 및 각주 장치와 직접 상호 연결됩니다.',
    indexLabel: '색인',
    indexTitle: '주제·관측국·고유명사 분석 색인',
    indexSubheading: '다중 형식 위치 표지 색인',
    indexIntro: '각 위치 표지는 해당 장, 도판, 수식 또는 부록의 기준점으로 직접 이동합니다.',
    seeWord: '참조',
    seeAlsoWord: '관련 항목',
    crossRefLead: () => '상호 참조 검증:',
  },
  he: {
    equationWord: 'משוואה',
    equationAbbr: 'מש׳',
    listOfFiguresHeading: 'רשימת איורים ולוחות ארכיוניים ממוספרים',
    listOfFiguresIntro:
      'כל איור ממוספר במהדורה זו נושא סימניית הפניה יציבה בכל שבעת פורמטי הייצוא.',
    listOfFiguresHeaders: ['איור', 'קובץ לוח', 'עוגן פרק', 'תיאור ארכיוני'],
    bibliographyLabel: 'ביבליוגרפיה',
    bibliographyTitle: 'מקורות ארכיון, מונוגרפיות קרטוגרפיות וקטלוגים של מיצקות',
    bibliographySubheading: 'מקורות ראשוניים ומשניים שצוטטו',
    bibliographyIntro:
      'כל 24 הרשומות הביבליוגרפיות מקושרות ישירות לציטוטים בפרקים I–XII ולהערות השוליים.',
    indexLabel: 'מפתח עניינים',
    indexTitle: 'מפתח נושאים, תחנות ושמות פרטיים',
    indexSubheading: 'מפתח אלפביתי עם מפנים דו-כיווניים',
    indexIntro: 'כל מפנה מוביל ישירות לעוגן הפרק, האיור, המשוואה או הנספח.',
    seeWord: 'ראה',
    seeAlsoWord: 'ראה גם',
    crossRefLead: () => 'אימות הפניות צולבות:',
  },
  fa: {
    equationWord: 'معادله',
    equationAbbr: 'معادله',
    listOfFiguresHeading: 'فهرست شکل‌ها و لوح‌های شماره‌گذاری‌شده',
    listOfFiguresIntro:
      'هر شکل شماره‌گذاری‌شده در این نسخه دارای نشانک ارجاع پایدار در هر هفت قالب خروجی است.',
    listOfFiguresHeaders: ['شکل', 'پرونده تصویر', 'مرجع فصل', 'توضیح بایگانی'],
    bibliographyLabel: 'کتابنامه',
    bibliographyTitle: 'منابع بایگانی، تک‌نگاری‌های نقشه‌برداری و فهرست‌های ریخته‌گری',
    bibliographySubheading: 'منابع دست‌اول و دست‌دوم',
    bibliographyIntro:
      'هر ۲۴ مدخل کتابنامه به‌طور مستقیم به ارجاع‌های فصل‌های ۱ تا ۱۲ پیوند دارند.',
    indexLabel: 'نمایه',
    indexTitle: 'نمایه موضوعی، ایستگاه‌ها و نام‌های خاص',
    indexSubheading: 'نمایه الفبایی با پیوندهای داخلی',
    indexIntro: 'هر نشانگر مستقیماً به فصل، شکل، معادله یا پیوست مربوط اشاره می‌کند.',
    seeWord: 'نک.',
    seeAlsoWord: 'همچنین نک.',
    crossRefLead: () => 'بررسی ارجاع متقابل:',
  },
  th: {
    equationWord: 'สมการ',
    equationAbbr: 'สมการ',
    listOfFiguresHeading: 'สารบัญภาพและแผ่นภาพหอจดหมายเหตุ',
    listOfFiguresIntro:
      'ภาพมีหมายเลขทุกภาพในฉบับนี้มีบุ๊กมาร์กอ้างอิงข้ามที่คงที่ในทุกรูปแบบการส่งออกทั้งเจ็ดรูปแบบ',
    listOfFiguresHeaders: ['ภาพที่', 'ไฟล์ภาพ', 'จุดยึดบท', 'คำอธิบายหอจดหมายเหตุ'],
    bibliographyLabel: 'บรรณานุกรม',
    bibliographyTitle: 'เอกสารหอจดหมายเหตุ ตำราแผนที่ และรายการโรงหล่อตัวพิมพ์',
    bibliographySubheading: 'เอกสารชั้นต้นและชั้นรองที่อ้างถึง',
    bibliographyIntro:
      'รายการบรรณานุกรมทั้ง ๒๔ รายการเชื่อมโยงโดยตรงกับการอ้างอิงในบทที่ ๑–๑๒ และเชิงอรรถ',
    indexLabel: 'ดัชนี',
    indexTitle: 'ดัชนีหัวเรื่อง สถานี และวิสามานยนาม',
    indexSubheading: 'ดัชนีพร้อมจุดอ้างอิงข้ามรูปแบบ',
    indexIntro: 'ตัวระบุตำแหน่งทุกจุดชี้ตรงไปยังบท ภาพ สมการ หรือภาคผนวกที่เกี่ยวข้อง',
    seeWord: 'ดู',
    seeAlsoWord: 'ดูเพิ่มเติม',
    crossRefLead: () => 'การตรวจสอบการอ้างอิงข้าม:',
  },
  vi: {
    equationWord: 'Phương trình',
    equationAbbr: 'PT',
    listOfFiguresHeading: 'Danh mục Hình ảnh & Bản ảnh Lưu trữ Đánh số',
    listOfFiguresIntro:
      'Mỗi bản ảnh được đánh số trong ấn bản này mang một dấu trang tham chiếu chéo ổn định trên cả bảy định dạng xuất.',
    listOfFiguresHeaders: ['Hình', 'Tệp ảnh', 'Neo chương', 'Mô tả lưu trữ'],
    bibliographyLabel: 'Tài liệu tham khảo',
    bibliographyTitle: 'Tư liệu Lưu trữ, Chuyên khảo Bản đồ & Danh mục Xưởng đúc chữ',
    bibliographySubheading: 'Các công trình sơ cấp và thứ cấp được trích dẫn',
    bibliographyIntro:
      'Cả hai mươi bốn mục thư mục dưới đây được liên kết trực tiếp từ trích dẫn trong Chương I–XII và hệ thống chú thích.',
    indexLabel: 'Chỉ mục',
    indexTitle: 'Chỉ mục Phân tích Chủ đề, Trạm & Tên riêng',
    indexSubheading: 'Chỉ mục theo bảng chữ cái kèm liên kết định vị',
    indexIntro: 'Mỗi định vị trỏ trực tiếp tới neo của chương, hình, phương trình hoặc phụ lục tương ứng.',
    seeWord: 'xem',
    seeAlsoWord: 'Xem thêm',
    crossRefLead: () => 'Kiểm chứng tham chiếu chéo:',
  },
  bn: {
    equationWord: 'সমীকরণ',
    equationAbbr: 'সমী.',
    listOfFiguresHeading: 'ক্রমিক চিত্র ও সংরক্ষণাগার প্লেটের তালিকা',
    listOfFiguresIntro:
      'এই সংস্করণের প্রতিটি ক্রমিক চিত্র সাতটি রপ্তানি বিন্যাসে স্থিতিশীল ক্রস-রেফারেন্স বুকমার্ক ধারণ করে।',
    listOfFiguresHeaders: ['চিত্র', 'প্লেট ফাইল', 'অধ্যায় নোঙর', 'সংরক্ষণাগার বিবরণ'],
    bibliographyLabel: 'গ্রন্থপঞ্জি',
    bibliographyTitle: 'সংরক্ষণাগার উৎস, মানচিত্রবিদ্যা গ্রন্থ ও হরফ ঢালাইশালার তালিকা',
    bibliographySubheading: 'উদ্ধৃত প্রাথমিক ও মাধ্যমিক গ্রন্থাবলি',
    bibliographyIntro:
      'নিচের ২৪টি গ্রন্থপঞ্জি ভুক্তি অধ্যায় ১–১২-এর উদ্ধৃতি ও পাদটীকার সাথে সরাসরি সংযুক্ত।',
    indexLabel: 'নির্দেশিকা',
    indexTitle: 'বিষয়, কেন্দ্র ও ব্যক্তি-নাম বিশ্লেষণমূলক নির্দেশিকা',
    indexSubheading: 'বর্ণানুক্রমিক নির্দেশিকা ও সংযোগসূত্র',
    indexIntro: 'প্রতিটি নির্দেশক সংশ্লিষ্ট অধ্যায়, চিত্র, সমীকরণ বা পরিশিষ্টের সঠিক অবস্থানে নিয়ে যায়।',
    seeWord: 'দেখুন',
    seeAlsoWord: 'আরও দেখুন',
    crossRefLead: () => 'ক্রস-রেফারেন্স যাচাই:',
  },
  el: {
    equationWord: 'Εξίσωση',
    equationAbbr: 'Εξ.',
    listOfFiguresHeading: 'Κατάλογος Αριθμημένων Εικόνων & Αρχειακών Πινάκων',
    listOfFiguresIntro:
      'Κάθε αριθμημένη εικόνα της έκδοσης διαθέτει σταθερό σελιδοδείκτη παραπομπής και στις επτά μορφές εξαγωγής.',
    listOfFiguresHeaders: ['Εικόνα', 'Αρχείο', 'Άγκυρα Κεφαλαίου', 'Αρχειακή Περιγραφή'],
    bibliographyLabel: 'Βιβλιογραφία',
    bibliographyTitle: 'Αρχειακές Πηγές, Χαρτογραφικές Μονογραφίες & Κατάλογοι Χυτηρίων',
    bibliographySubheading: 'Επιλεγμένες Πρωτογενείς & Δευτερογενείς Πηγές',
    bibliographyIntro:
      'Και οι είκοσι τέσσερις βιβλιογραφικές εγγραφές συνδέονται άμεσα με τις παραπομπές των Κεφαλαίων I–XII.',
    indexLabel: 'Ευρετήριο',
    indexTitle: 'Αναλυτικό Ευρετήριο Θεμάτων, Σταθμών & Κυρίων Ονομάτων',
    indexSubheading: 'Αλφαβητικό Ευρετήριο με Διασυνδεδεμένους Εντοπιστές',
    indexIntro: 'Κάθε εντοπιστής οδηγεί απευθείας στην άγκυρα του αντίστοιχου κεφαλαίου, εικόνας, εξίσωσης ή παραρτήματος.',
    seeWord: 'βλ.',
    seeAlsoWord: 'Βλ. επίσης',
    crossRefLead: () => 'Επαλήθευση παραπομπών:',
  },
  pt: {
    equationWord: 'Equação',
    equationAbbr: 'Eq.',
    listOfFiguresHeading: 'Lista de Figuras & Pranchas Arquivísticas Numeradas',
    listOfFiguresIntro:
      'Cada figura numerada nesta edição carrega um marcador de referência cruzada estável em todos os sete formatos exportados.',
    listOfFiguresHeaders: ['Figura', 'Arquivo', 'Âncora do Capítulo', 'Descrição Arquivística'],
    bibliographyLabel: 'Bibliografia',
    bibliographyTitle: 'Fontes Arquivísticas, Monografias Cartográficas & Catálogos de Fundição',
    bibliographySubheading: 'Obras Primárias e Secundárias Citadas',
    bibliographyIntro:
      'Todas as vinte e quatro entradas bibliográficas abaixo estão vinculadas diretamente às citações dos Capítulos I–XII e às notas.',
    indexLabel: 'Índice Remissivo',
    indexTitle: 'Índice Analítico de Assuntos, Estações & Nomes Próprios',
    indexSubheading: 'Índice Alfabético com Localizadores Multiformato',
    indexIntro: 'Cada localizador aponta para a âncora exata do capítulo, figura, equação ou apêndice correspondente.',
    seeWord: 'ver',
    seeAlsoWord: 'Ver também',
    crossRefLead: () => 'Verificação de referências cruzadas:',
  },
  ta: {
    equationWord: 'சமன்பாடு',
    equationAbbr: 'சம.',
    listOfFiguresHeading: 'எண்ணிடப்பட்ட படங்கள் மற்றும் தகடுகளின் பட்டியல்',
    listOfFiguresIntro: 'இந்தப் பதிப்பின் ஒவ்வொரு படமும் ஏழு கோப்பு வடிவங்களிலும் நிலையான குறுக்கு-குறிப்பு இணைப்பைக் கொண்டுள்ளது.',
    listOfFiguresHeaders: ['படம்', 'கோப்பு', 'அத்தியாயம்', 'ஆவண விளக்கம்'],
    bibliographyLabel: 'துணைநூற் பட்டியல்',
    bibliographyTitle: 'ஆவண மூலங்கள், வரைபடவியல் நூல்கள் மற்றும் வார்ப்பக அட்டவணைகள்',
    bibliographySubheading: 'மேற்கோள் காட்டப்பட்ட முதன்மை மற்றும் இரண்டாம் நிலை நூல்கள்',
    bibliographyIntro: 'கீழே உள்ள 24 நூல் குறிப்புகளும் அத்தியாயம் 1–12 மேற்கோள்களுடன் நேரடியாக இணைக்கப்பட்டுள்ளன.',
    indexLabel: 'பொருளடக்கச் சுட்டி',
    indexTitle: 'பொருள், நிலையம் மற்றும் பெயர் பகுப்பாய்வுச் சுட்டி',
    indexSubheading: 'அகரவரிசைச் சுட்டி மற்றும் இணைப்புகள்',
    indexIntro: 'ஒவ்வொரு சுட்டியும் தொடர்புடைய அத்தியாயம், படம், சமன்பாடு அல்லது பிற்சேர்க்கைக்குச் செல்லும்.',
    seeWord: 'காண்க',
    seeAlsoWord: 'மேலும் காண்க',
    crossRefLead: () => 'குறுக்கு-குறிப்பு சரிபார்ப்பு:',
  },
  te: {
    equationWord: 'సమీకరణం',
    equationAbbr: 'సమీ.',
    listOfFiguresHeading: 'క్రమ సంఖ్య గల చిత్రాలు మరియు ఫలకాల జాబితా',
    listOfFiguresIntro: 'ఈ సంస్కరణలోని ప్రతి చిత్రం ఏడు ఎగుమతి ఫార్మాట్లలో స్థిరమైన క్రాస్-రిఫరెన్స్ బుక్‌మార్క్ కలిగి ఉంటుంది.',
    listOfFiguresHeaders: ['చిత్రం', 'ఫైల్', 'అధ్యాయం', 'అభిలేఖన వివరణ'],
    bibliographyLabel: 'గ్రంథసూచి',
    bibliographyTitle: 'అభిలేఖన మూలాలు, పటశాస్త్ర గ్రంథాలు మరియు ఫౌండ్రీ జాబితాలు',
    bibliographySubheading: 'ఉదహరించిన ప్రాథమిక మరియు ద్వితీయ గ్రంథాలు',
    bibliographyIntro: 'క్రింది ౨౪ గ్రంథసూచి నమోదులు అధ్యాయం ౧–౧౨ ఉల్లేఖనాలతో నేరుగా అనుసంధానించబడ్డాయి.',
    indexLabel: 'సూచిక',
    indexTitle: 'విషయ, కేంద్ర మరియు నామ విశ్లేషణాత్మక సూచిక',
    indexSubheading: 'అక్షరక్రమ సూచిక మరియు లింకులు',
    indexIntro: 'ప్రతి సూచిక సంబంధిత అధ్యాయం, చిత్రం, సమీకరణం లేదా అనుబంధానికి దారితీస్తుంది.',
    seeWord: 'చూడండి',
    seeAlsoWord: 'ఇవి కూడా చూడండి',
    crossRefLead: () => 'క్రాస్-రిఫరెన్స్ తనిఖీ:',
  },
  kn: {
    equationWord: 'ಸಮೀಕರಣ',
    equationAbbr: 'ಸಮೀ.',
    listOfFiguresHeading: 'ಕ್ರಮಸಂಖ್ಯೆಯ ಚಿತ್ರಗಳು ಮತ್ತು ಫಲಕಗಳ ಪಟ್ಟಿ',
    listOfFiguresIntro: 'ಈ ಆವೃತ್ತಿಯ ಪ್ರತಿಯೊಂದು ಚಿತ್ರವೂ ಎಲ್ಲಾ ಏಳು ರಫ್ತು ಫಾರ್ಮ್ಯಾಟ್‌ಗಳಲ್ಲಿ ಸ್ಥಿರ ಕ್ರಾಸ್-ರೆಫರೆನ್ಸ್ ಹೊಂದಿದೆ.',
    listOfFiguresHeaders: ['ಚಿತ್ರ', 'ಫೈಲ್', 'ಅಧ್ಯಾಯ', 'ದಾಖಲೆ ವಿವರಣೆ'],
    bibliographyLabel: 'ಗ್ರಂಥಸೂಚಿ',
    bibliographyTitle: 'ದಾಖಲೆ ಮೂಲಗಳು, ನಕ್ಷಾಶಾಸ್ತ್ರ ಗ್ರಂಥಗಳು ಮತ್ತು ಕಾರ್ಖಾನೆ ಪಟ್ಟಿಗಳು',
    bibliographySubheading: 'ಉಲ್ಲೇಖಿತ ಪ್ರಾಥಮಿಕ ಮತ್ತು ದ್ವಿತೀಯ ಗ್ರಂಥಗಳು',
    bibliographyIntro: 'ಕೆಳಗಿನ ೨೪ ಗ್ರಂಥಸೂಚಿ ನಮೂದುಗಳು ಅಧ್ಯಾಯ ೧–೧೨ ರ ಉಲ್ಲೇಖಗಳಿಗೆ ನೇರವಾಗಿ ಜೋಡಿಸಲ್ಪಟ್ಟಿವೆ.',
    indexLabel: 'ಅನುಕ್ರಮಣಿಕೆ',
    indexTitle: 'ವಿಷಯ, ಕೇಂದ್ರ ಮತ್ತು ನಾಮ ವಿಶ್ಲೇಷಣಾತ್ಮಕ ಸೂಚಿ',
    indexSubheading: 'ವರ್ಣಮಾಲೆ ಸೂಚಿ ಮತ್ತು ಕೊಂಡಿಗಳು',
    indexIntro: 'ಪ್ರತಿಯೊಂದು ಸೂಚಕವೂ ಸಂಬಂಧಿತ ಅಧ್ಯಾಯ, ಚಿತ್ರ, ಸಮೀಕರಣ ಅಥವಾ ಅನುಬಂಧಕ್ಕೆ ಕರೆದೊಯ್ಯುತ್ತದೆ.',
    seeWord: 'ನೋಡಿ',
    seeAlsoWord: 'ಇದನ್ನೂ ನೋಡಿ',
    crossRefLead: () => 'ಕ್ರಾಸ್-ರೆಫರೆನ್ಸ್ ಪರಿಶೀಲನೆ:',
  },
  ml: {
    equationWord: 'സമവാക്യം',
    equationAbbr: 'സമ.',
    listOfFiguresHeading: 'അക്കമിട്ട ചിത്രങ്ങളുടെയും പ്ലേറ്റുകളുടെയും പട്ടിക',
    listOfFiguresIntro: 'ഈ പതിപ്പിലെ ഓരോ ചിത്രവും ഏഴു എക്സ്പോർട്ട് ഫോർമാറ്റുകളിലും സ്ഥിരമായ ക്രോസ്-റഫറൻസ് ബുക്ക്മാർക്ക് വഹിക്കുന്നു.',
    listOfFiguresHeaders: ['ചിത്രം', 'ഫയൽ', 'അധ്യായം', 'ആർക്കൈവ് വിവരണം'],
    bibliographyLabel: 'ഗ്രന്ഥസൂചി',
    bibliographyTitle: 'ആർക്കൈവ് ഉറവിടങ്ങൾ, ഭൂപടശാസ്ത്ര ഗ്രന്ഥങ്ങൾ, ഫൗണ്ടറി കാറ്റലോഗുകൾ',
    bibliographySubheading: 'ഉദ്ധരിച്ച പ്രാഥമികവും ദ്വിതീയവുമായ കൃതികൾ',
    bibliographyIntro: 'താഴെ കൊടുത്തിരിക്കുന്ന 24 ഗ്രന്ഥസൂചി കുറിപ്പുകൾ അധ്യായം 1–12 ഉദ്ധരണികളുമായി നേരിട്ട് ബന്ധിപ്പിച്ചിരിക്കുന്നു.',
    indexLabel: 'സൂചിക',
    indexTitle: 'വിഷയ, സ്റ്റേഷൻ, നാമ വിശകലന സൂചിക',
    indexSubheading: 'അക്ഷരമാലാക്രമ സൂചികയും ലിങ്കുകളും',
    indexIntro: 'ഓരോ സൂചകവും ബന്ധപ്പെട്ട അധ്യായം, ചിത്രം, സമവാക്യം അല്ലെങ്കിൽ അനുബന്ധത്തിലേക്ക് നയിക്കുന്നു.',
    seeWord: 'കാണുക',
    seeAlsoWord: 'ഇതും കാണുക',
    crossRefLead: () => 'ക്രോസ്-റഫറൻസ് പരിശോധന:',
  },
  gu: {
    equationWord: 'સમીકરણ',
    equationAbbr: 'સમી.',
    listOfFiguresHeading: 'ક્રમાંકિત આકૃતિઓ અને અભિલેખ પ્લેટોની યાદી',
    listOfFiguresIntro: 'આ આવૃત્તિની દરેક ક્રમાંકિત આકૃતિ સાતેય નિકાસ સ્વરૂપોમાં સ્થિર ક્રોસ-રેફરન્સ બુકમાર્ક ધરાવે છે.',
    listOfFiguresHeaders: ['આકૃતિ', 'ફાઇલ', 'પ્રકરણ', 'અભિલેખ વર્ણન'],
    bibliographyLabel: 'સંદર્ભસૂચિ',
    bibliographyTitle: 'અભિલેખ સ્રોતો, નકશાશાસ્ત્ર ગ્રંથો અને ઢાળશાળા સૂચિઓ',
    bibliographySubheading: 'ઉદ્ધૃત પ્રાથમિક અને ગૌણ ગ્રંથો',
    bibliographyIntro: 'નીચેની ૨૪ સંદર્ભ નોંધો પ્રકરણ ૧–૧૨ ના અવતરણો અને પાદટીપો સાથે સીધી જોડાયેલી છે.',
    indexLabel: 'અનુક્રમણિકા',
    indexTitle: 'વિષય, મથક અને નામ વિશ્લેષણાત્મક સૂચિ',
    indexSubheading: 'કક્કાવારી સૂચિ અને જોડાણો',
    indexIntro: 'દરેક સૂચક સંબંધિત પ્રકરણ, આકૃતિ, સમીકરણ અથવા પરિશિષ્ટના અંશ પર લઈ જાય છે.',
    seeWord: 'જુઓ',
    seeAlsoWord: 'આ પણ જુઓ',
    crossRefLead: () => 'ક્રોસ-રેફરન્સ ચકાસણી:',
  },
  pa: {
    equationWord: 'ਸਮੀਕਰਨ',
    equationAbbr: 'ਸਮੀ.',
    listOfFiguresHeading: 'ਕ੍ਰਮਬੱਧ ਚਿੱਤਰਾਂ ਅਤੇ ਪਲੇਟਾਂ ਦੀ ਸੂਚੀ',
    listOfFiguresIntro: 'ਇਸ ਐਡੀਸ਼ਨ ਦਾ ਹਰ ਚਿੱਤਰ ਸੱਤਾਂ ਨਿਰਯਾਤ ਫਾਰਮੈਟਾਂ ਵਿੱਚ ਸਥਿਰ ਕਰਾਸ-ਰੈਫ਼ਰੈਂਸ ਬੁੱਕਮਾਰਕ ਰੱਖਦਾ ਹੈ।',
    listOfFiguresHeaders: ['ਚਿੱਤਰ', 'ਫ਼ਾਈਲ', 'ਅਧਿਆਇ', 'ਪੁਰਾਲੇਖ ਵੇਰਵਾ'],
    bibliographyLabel: 'ਪੁਸਤਕ ਸੂਚੀ',
    bibliographyTitle: 'ਪੁਰਾਲੇਖ ਸਰੋਤ, ਨਕਸ਼ਾ-ਨਵੀਸੀ ਗ੍ਰੰਥ ਅਤੇ ਢਾਲ-ਕਾਰਖ਼ਾਨਾ ਸੂਚੀਆਂ',
    bibliographySubheading: 'ਹਵਾਲੇ ਵਜੋਂ ਵਰਤੇ ਮੁੱਢਲੇ ਅਤੇ ਸਹਾਇਕ ਗ੍ਰੰਥ',
    bibliographyIntro: 'ਹੇਠਾਂ ਦਿੱਤੀਆਂ ੨੪ ਸੂਚੀ ਇੰਦਰਾਜ਼ਾਂ ਅਧਿਆਇ ੧–੧੨ ਦੇ ਹਵਾਲਿਆਂ ਅਤੇ ਫੁਟਨੋਟਾਂ ਨਾਲ ਸਿੱਧੀਆਂ ਜੁੜੀਆਂ ਹਨ।',
    indexLabel: 'ਤਤਕਰਾ',
    indexTitle: 'ਵਿਸ਼ਾ, ਸਟੇਸ਼ਨ ਅਤੇ ਨਾਮ ਵਿਸ਼ਲੇਸ਼ਣਾਤਮਕ ਤਤਕਰਾ',
    indexSubheading: 'ਵਰਣਮਾਲਾ ਸੂਚੀ ਅਤੇ ਲਿੰਕ',
    indexIntro: 'ਹਰ ਸੰਕੇਤਕ ਸੰਬੰਧਿਤ ਅਧਿਆਇ, ਚਿੱਤਰ, ਸਮੀਕਰਨ ਜਾਂ ਅੰਤਿਕਾ ਤੱਕ ਲੈ ਜਾਂਦਾ ਹੈ।',
    seeWord: 'ਵੇਖੋ',
    seeAlsoWord: 'ਇਹ ਵੀ ਵੇਖੋ',
    crossRefLead: () => 'ਕਰਾਸ-ਰੈਫ਼ਰੈਂਸ ਜਾਂਚ:',
  },
  or: {
    equationWord: 'ସମୀକରଣ',
    equationAbbr: 'ସମୀ.',
    listOfFiguresHeading: 'କ୍ରମିକ ଚିତ୍ର ଏବଂ ପ୍ଲେଟ୍ ତାଲିକା',
    listOfFiguresIntro: 'ଏହି ସଂସ୍କରଣର ପ୍ରତ୍ୟେକ ଚିତ୍ର ସାତଟି ରପ୍ତାନି ଫର୍ମାଟରେ ସ୍ଥିର କ୍ରସ୍-ରେଫରେନ୍ସ ବୁକମାର୍କ ଧାରଣ କରେ।',
    listOfFiguresHeaders: ['ଚିତ୍ର', 'ଫାଇଲ୍', 'ଅଧ୍ୟାୟ', 'ଅଭିଲେଖ ବିବରଣୀ'],
    bibliographyLabel: 'ଗ୍ରନ୍ଥସୂଚୀ',
    bibliographyTitle: 'ଅଭିଲେଖ ଉତ୍ସ, ମାନଚିତ୍ର ଗ୍ରନ୍ଥ ଏବଂ କାରଖାନା ତାଲିକା',
    bibliographySubheading: 'ଉଦ୍ଧୃତ ପ୍ରାଥମିକ ଏବଂ ଗୌଣ ଗ୍ରନ୍ଥ',
    bibliographyIntro: 'ନିମ୍ନୋକ୍ତ ୨୪ଟି ଗ୍ରନ୍ଥସୂଚୀ ପ୍ରବିଷ୍ଟି ଅଧ୍ୟାୟ ୧–୧୨ ଉଦ୍ଧୃତି ସହିତ ସିଧାସଳଖ ସଂଯୁକ୍ତ।',
    indexLabel: 'ନିର୍ଘଣ୍ଟ',
    indexTitle: 'ବିଷୟ, କେନ୍ଦ୍ର ଏବଂ ନାମ ବିଶ୍ଳେଷଣାତ୍ମକ ନିର୍ଘଣ୍ଟ',
    indexSubheading: 'ବର୍ଣ୍ଣାନୁକ୍ରମିକ ସୂଚୀ ଏବଂ ଲିଙ୍କ୍',
    indexIntro: 'ପ୍ରତ୍ୟେକ ସୂଚକ ସମ୍ପୃକ୍ତ ଅଧ୍ୟାୟ, ଚିତ୍ର, ସମୀକରଣ କିମ୍ବା ପରିଶିଷ୍ଟକୁ ନେଇଯାଏ।',
    seeWord: 'ଦେଖନ୍ତୁ',
    seeAlsoWord: 'ଏହା ମଧ୍ୟ ଦେଖନ୍ତୁ',
    crossRefLead: () => 'କ୍ରସ୍-ରେଫରେନ୍ସ ଯାଞ୍ଚ:',
  },
  as: {
    equationWord: 'সমীকৰণ',
    equationAbbr: 'সমী.',
    listOfFiguresHeading: 'ক্ৰমিক চিত্ৰ আৰু অভিলেখ প্লেটৰ তালিকা',
    listOfFiguresIntro: 'এই সংস্কৰণৰ প্ৰতিটো চিত্ৰ সাতোটা ৰপ্তানি বিন্যাসত স্থিৰ ক্ৰছ-ৰেফাৰেন্স বুকমাৰ্কসহ সংযুক্ত।',
    listOfFiguresHeaders: ['চিত্ৰ', 'ফাইল', 'অধ্যায়', 'অভিলেখ বিৱৰণ'],
    bibliographyLabel: 'গ্ৰন্থপঞ্জী',
    bibliographyTitle: 'অভিলেখ উৎস, মানচিত্ৰকলা গ্ৰন্থ আৰু ঢালাইশাল তালিকা',
    bibliographySubheading: 'উদ্ধৃত প্ৰাথমিক আৰু মাধ্যমিক গ্ৰন্থ',
    bibliographyIntro: 'তলৰ ২৪টা গ্ৰন্থপঞ্জী ভুক্তি অধ্যায় ১–১২ৰ উদ্ধৃতি আৰু পাদটীকাৰ সৈতে পোনে পোনে সংযুক্ত।',
    indexLabel: 'সূচী',
    indexTitle: 'বিষয়, কেন্দ্ৰ আৰু নাম বিশ্লেষণাত্মক সূচী',
    indexSubheading: 'বৰ্ণানুক্ৰমিক সূচী আৰু সংযোগসূত্ৰ',
    indexIntro: 'প্ৰতিটো নিৰ্দেশকে সংশ্লিষ্ট অধ্যায়, চিত্ৰ, সমীকৰণ বা পৰিশিষ্টলৈ লৈ যায়।',
    seeWord: 'চাওক',
    seeAlsoWord: 'আৰু চাওক',
    crossRefLead: () => 'ক্ৰছ-ৰেফাৰেন্স পৰীক্ষা:',
  },
  ur: {
    equationWord: 'مساوات',
    equationAbbr: 'مسا.',
    listOfFiguresHeading: 'شمار شدہ تصاویر اور تختیوں کی فہرست',
    listOfFiguresIntro: 'اس اشاعت کی ہر تصویر ساتوں برآمدی قالبوں میں مستقل حوالہ جاتی نشان رکھتی ہے۔',
    listOfFiguresHeaders: ['تصویر', 'فائل', 'باب', 'دستاویزی تفصیل'],
    bibliographyLabel: 'کتابیات',
    bibliographyTitle: 'دستاویزی مآخذ، نقشہ نویسی کی کتب اور ڈھلائی خانہ فہرستیں',
    bibliographySubheading: 'حوالہ شدہ بنیادی اور ثانوی تصانیف',
    bibliographyIntro: 'ذیل کی ۲۴ کتابیاتی اندراجات باب ۱–۱۲ کے حوالوں اور حواشی سے براہِ راست مربوط ہیں۔',
    indexLabel: 'اشاریہ',
    indexTitle: 'موضوعات، مراکز اور اسماء کا تجزیاتی اشاریہ',
    indexSubheading: 'حروفِ تہجی کے مطابق اشاریہ اور روابط',
    indexIntro: 'ہر حوالہ متعلقہ باب، تصویر، مساوات یا ضمیمہ تک براہِ راست لے جاتا ہے۔',
    seeWord: 'دیکھیں',
    seeAlsoWord: 'مزید دیکھیں',
    crossRefLead: () => 'باہمی حوالہ تصدیق:',
  },
  sa: {
    equationWord: 'समीकरणम्',
    equationAbbr: 'समी.',
    listOfFiguresHeading: 'क्रमाङ्कितचित्राणां फलकानाञ्च सूची',
    listOfFiguresIntro: 'अस्य संस्करणस्य प्रत्येकं चित्रं सप्तसु निर्यातूपेषु स्थिरसन्दर्भचिह्नेन संबद्धम्।',
    listOfFiguresHeaders: ['चित्रम्', 'सञ्चिका', 'अध्यायः', 'अभिलेखविवरणम्'],
    bibliographyLabel: 'सन्दर्भग्रन्थसूची',
    bibliographyTitle: 'अभिलेखस्रोतांसि मानचित्रग्रन्थाः धातुशालासूच्यश्च',
    bibliographySubheading: 'उद्धृताः प्राथमिकद्वितीयकग्रन्थाः',
    bibliographyIntro: 'अधो निर्दिष्टाः चतुर्विंशतिप्रविष्टयः अध्याय १–१२ उद्धरणैः सह साक्षात् संबद्धाः।',
    indexLabel: 'अनुक्रमणिका',
    indexTitle: 'विषयकेन्द्रनामविश्लेषणात्मिका अनुक्रमणिका',
    indexSubheading: 'अकारादिक्रमसूची सन्दर्भसङ्केताश्च',
    indexIntro: 'प्रत्येकं सङ्केतः संबद्धाध्यायं चित्रं समीकरणं परिशिष्टं वा दर्शयति।',
    seeWord: 'पश्यतु',
    seeAlsoWord: 'अपरमपि पश्यतु',
    crossRefLead: () => 'अन्तःसन्दर्भसत्यापनम्:',
  },
  ks: {
    equationWord: 'مساوات',
    equationAbbr: 'مسا.',
    listOfFiguresHeading: 'شمار تصویرن تہٕ تختین ہِنٛز فہرست',
    listOfFiguresIntro: 'اَتھ اشاعتُک ہر تصویر سَتَن قالبَن منز مستقل حوالہٕ تھاوان چھُ۔',
    listOfFiguresHeaders: ['تصویر', 'فائل', 'باب', 'دستاویز تفصیل'],
    bibliographyLabel: 'کتابیات',
    bibliographyTitle: 'دستاویز مآخذ، نقشہٕ کتابہٕ تہٕ کارخانہٕ فہرستہٕ',
    bibliographySubheading: 'حوالہٕ شدہ بنیادی کتابہٕ',
    bibliographyIntro: 'بۆن ۲۴ کتابیاتی اندراج باب ۱–۱۲ حوالن سۭتؠ جُڑِتھ چِھ۔',
    indexLabel: 'اشاریہ',
    indexTitle: 'موضوع، مرکز تہٕ ناون ہُنٛد اشاریہ',
    indexSubheading: 'حروفِ تہجی اشاریہ تہٕ لنک',
    indexIntro: 'ہر حوالہٕ متعلقہ باب، تصویر، مساوات یا ضمیمس تام نِوان چھُ۔',
    seeWord: 'وُچھِو',
    seeAlsoWord: 'بیٚیہِ وُچھِو',
    crossRefLead: () => 'حوالہٕ تصدیق:',
  },
  sd: {
    equationWord: 'مساوات',
    equationAbbr: 'مسا.',
    listOfFiguresHeading: 'نمبر وار تصويرن ۽ تختين جي فھرست',
    listOfFiguresIntro: 'ھن اشاعت جي ھر تصوير ستن فارميٽن ۾ پڪو حوالو رکي ٿي۔',
    listOfFiguresHeaders: ['تصوير', 'فائل', 'باب', 'دستاويز تفصيل'],
    bibliographyLabel: 'ڪتابيات',
    bibliographyTitle: 'دستاويزي ماخذ، نقشي جا ڪتاب ۽ ڪارخاني جون فھرستون',
    bibliographySubheading: 'حوالي ڏنل بنيادي ۽ ثانوي ڪتاب',
    bibliographyIntro: 'ھيٺيان ۲۴ ڪتابياتي داخلائون باب ۱–۱۲ جي حوالن سان سڌو سنئون ڳنڍيل آھن۔',
    indexLabel: 'اشاريو',
    indexTitle: 'موضوع، مرڪز ۽ نالن جو اشاريو',
    indexSubheading: 'الف بي وار اشاريو ۽ لنڪ',
    indexIntro: 'ھر حوالو لاڳاپيل باب، تصوير، مساوات يا ضميمي ڏانھن وٺي وڃي ٿو۔',
    seeWord: 'ڏسو',
    seeAlsoWord: 'وڌيڪ ڏسو',
    crossRefLead: () => 'حوالن جي تصديق:',
  },
  ne: {
    equationWord: 'समीकरण',
    equationAbbr: 'समी.',
    listOfFiguresHeading: 'क्रमाङ्कित चित्र र प्लेटहरूको सूची',
    listOfFiguresIntro: 'यस संस्करणको प्रत्येक चित्र सातै निर्यात ढाँचामा स्थिर क्रस-रेफरेन्स बुकमार्कसहित जोडिएको छ।',
    listOfFiguresHeaders: ['चित्र', 'फाइल', 'अध्याय', 'अभिलेख विवरण'],
    bibliographyLabel: 'सन्दर्भग्रन्थसूची',
    bibliographyTitle: 'अभिलेख स्रोत, मानचित्र ग्रन्थ र ढलाइ कारखाना सूचीहरू',
    bibliographySubheading: 'उद्धृत प्राथमिक र द्वितीयक कृतिहरू',
    bibliographyIntro: 'तलका २४ सन्दर्भ प्रविष्टिहरू अध्याय १–१२ का उद्धरण र पादटिप्पणीसँग सिधै जोडिएका छन्।',
    indexLabel: 'अनुक्रमणिका',
    indexTitle: 'विषय, केन्द्र र नाम विश्लेषणात्मक अनुक्रमणिका',
    indexSubheading: 'वर्णानुक्रम सूची र लिङ्कहरू',
    indexIntro: 'प्रत्येक सूचक सम्बन्धित अध्याय, चित्र, समीकरण वा परिशिष्टमा पुग्छ।',
    seeWord: 'हेर्नुहोस्',
    seeAlsoWord: 'यो पनि हेर्नुहोस्',
    crossRefLead: () => 'क्रस-रेफरेन्स प्रमाणीकरण:',
  },
  kok: {
    equationWord: 'समीकरण',
    equationAbbr: 'समी.',
    listOfFiguresHeading: 'क्रमांकित चित्रां आनी फलकांची वळेरी',
    listOfFiguresIntro: 'ह्या आवृत्तींतलें दर एक चित्र सातूय रूपांनी स्थिर क्रॉस-रेफरन्स बुकमार्कासयत जोडिल्लें आसा।',
    listOfFiguresHeaders: ['चित्र', 'फायल', 'अध्याय', 'अभिलेख वर्णन'],
    bibliographyLabel: 'संदर्भसूची',
    bibliographyTitle: 'अभिलेख स्रोत, नकाशाशास्त्र ग्रंथ आनी कारखानो वळेऱ्यो',
    bibliographySubheading: 'उल्लेख केल्ले प्राथमिक आनी दुय्यम ग्रंथ',
    bibliographyIntro: 'सकयल दिल्ल्यो २४ संदर्भ नोंदी अध्याय १–१२ च्या उल्लेखांकडेन थेट जोडिल्ल्यो आसात।',
    indexLabel: 'सूची',
    indexTitle: 'विशय, केंद्र आनी नांव विश्लेषणात्मक सूची',
    indexSubheading: 'अकारादी क्रम सूची आनी जोडण्यो',
    indexIntro: 'दर एक दर्शक संबंदीत अध्याय, चित्र, समीकरण वा परिशिश्टाचेर वता।',
    seeWord: 'पळयात',
    seeAlsoWord: 'हेंय पळयात',
    crossRefLead: () => 'क्रॉस-रेफरन्स तपासणी:',
  },
  mai: {
    equationWord: 'समीकरण',
    equationAbbr: 'समी.',
    listOfFiguresHeading: 'क्रमांकित चित्र आ प्लेट सूची',
    listOfFiguresIntro: 'ई संस्करणक प्रत्येक चित्र सातो निर्यात प्रारूप मे स्थिर क्रॉस-रेफरन्स बुकमार्क रखैत अछि।',
    listOfFiguresHeaders: ['चित्र', 'फाइल', 'अध्याय', 'अभिलेख विवरण'],
    bibliographyLabel: 'सन्दर्भग्रन्थसूची',
    bibliographyTitle: 'अभिलेख स्रोत, मानचित्र ग्रन्थ आ ढलाइ कारखाना सूची',
    bibliographySubheading: 'उद्धृत प्राथमिक आ द्वितीयक ग्रन्थ',
    bibliographyIntro: 'नीचाँ देल २४ सन्दर्भ प्रविष्टि अध्याय १–१२ केर उद्धरण सँ सीधे जुड़ल अछि।',
    indexLabel: 'अनुक्रमणिका',
    indexTitle: 'विषय, केन्द्र आ नाम विश्लेषणात्मक अनुक्रमणिका',
    indexSubheading: 'अकारादि क्रम सूची आ कड़ी',
    indexIntro: 'प्रत्येक संकेतक सम्बन्धित अध्याय, चित्र, समीकरण वा परिशिष्ट पर लए जाइत अछि।',
    seeWord: 'देखू',
    seeAlsoWord: 'ईहो देखू',
    crossRefLead: () => 'क्रॉस-रेफरन्स जाँच:',
  },
  doi: {
    equationWord: 'समीकरण',
    equationAbbr: 'समी.',
    listOfFiguresHeading: 'क्रमांकित चित्रें ते प्लेटें दी सूची',
    listOfFiguresIntro: 'इस संस्करण दा हर चित्र सत्तें निर्यात रूपें च पक्का क्रॉस-रेफरेंस बुकमार्क रखदा ऐ।',
    listOfFiguresHeaders: ['चित्र', 'फाइल', 'अध्याय', 'अभिलेख ब्योरा'],
    bibliographyLabel: 'संदर्भ सूची',
    bibliographyTitle: 'अभिलेख स्रोत, नक्शा ग्रंथ ते कारखाना सूचियां',
    bibliographySubheading: 'हवाले आह्ले पैह्ले ते दूए ग्रंथ',
    bibliographyIntro: 'हेठ दित्तियां २४ संदर्भ प्रविष्टियां अध्याय १–१२ दे हवालें कन्नै सिद्दियां जुड़ियां न।',
    indexLabel: 'अनुक्रमणिका',
    indexTitle: 'विशा, केंद्र ते नांऽ विश्लेषणात्मक सूची',
    indexSubheading: 'अक्खर क्रम सूची ते लिंक',
    indexIntro: 'हर संकेतक संबधित अध्याय, चित्र, समीकरण जां परिशिष्ट उप्पर लै जांदा ऐ।',
    seeWord: 'दिक्खो',
    seeAlsoWord: 'एह् बी दिक्खो',
    crossRefLead: () => 'क्रॉस-रेफरेंस जांच:',
  },
  brx: {
    equationWord: 'समानथि',
    equationAbbr: 'समा.',
    listOfFiguresHeading: 'अनजिमा सावगारि आरो प्लेट फारिलाइ',
    listOfFiguresIntro: 'बे फसंथाननि मोनफ्रोम सावगारिया स्नि महराव स्थिर क्रस-रेफारेन्स बुकमार्क दं।',
    listOfFiguresHeaders: ['सावगारि', 'फाइल', 'अध्याय', 'लिरबिलाइ फोरमायथि'],
    bibliographyLabel: 'बिजाब फारिलाइ',
    bibliographyTitle: 'लिरबिलाइ फुंखा, मानसिथार बिजाब आरो कारखाना फारिलाइ',
    bibliographySubheading: 'मख’नाय गिबि आरो नैथि बिजाबफोर',
    bibliographyIntro: 'गाहायनि २४ बिजाब फारिलाइया अध्याय १–१२ नि मख’नायजों थोंजों नांजाबना दं।',
    indexLabel: 'दिन्थिफारि',
    indexTitle: 'आयदा, मिरु आरो मुं बिजिरनाय दिन्थिफारि',
    indexSubheading: 'हांखो फारि दिन्थिफारि आरो लिंक',
    indexIntro: 'मोनफ्रोम दिन्थिगिरिया सोमोन्दोगोनां अध्याय, सावगारि, समानथि एबा दाजाबदेरसिम लाङो।',
    seeWord: 'नाय',
    seeAlsoWord: 'बेखौबो नाय',
    crossRefLead: () => 'क्रस-रेफारेन्स नायबिजिरनाय:',
  },
  mni: {
    equationWord: 'ꯁꯃꯤꯀꯔꯟ',
    equationAbbr: 'ꯁꯃꯤ.',
    listOfFiguresHeading: 'ꯃꯁꯤꯡ ꯊꯥꯕ ꯁꯛꯇꯝ ꯑꯃꯁꯨꯡ ꯄ꯭ꯂꯦꯠ ꯄꯔꯤꯡ',
    listOfFiguresIntro: 'ꯐꯣꯡꯗꯣꯛ ꯑꯁꯤꯒꯤ ꯁꯛꯇꯝ ꯈꯨꯗꯤꯡ ꯃꯑꯣꯡ ꯷ ꯇ ꯀ꯭ꯔꯣꯁ-ꯔꯦꯐꯔꯦꯟꯁ ꯕꯨꯛꯃꯥꯔꯛ ꯌꯥꯎꯏ꯫',
    listOfFiguresHeaders: ['ꯁꯛꯇꯝ', 'ꯐꯥꯏꯜ', 'ꯄꯟꯗꯨꯞ', 'ꯑꯥꯔꯀꯥꯏꯚ ꯋꯥꯔꯤ'],
    bibliographyLabel: 'ꯂꯥꯏꯔꯤꯛ ꯄꯔꯤꯡ',
    bibliographyTitle: 'ꯑꯥꯔꯀꯥꯏꯚ ꯍꯧꯔꯛꯐꯝ, ꯃꯦꯞ ꯂꯥꯏꯔꯤꯛ ꯑꯃꯁꯨꯡ ꯐꯥꯎꯟꯗ꯭ꯔꯤ ꯄꯔꯤꯡ',
    bibliographySubheading: 'ꯄꯟꯈꯤꯕ ꯃꯔꯨꯑꯣꯏꯕ ꯂꯥꯏꯔꯤꯛꯁꯤꯡ',
    bibliographyIntro: 'ꯃꯈꯥꯒꯤ ꯂꯥꯏꯔꯤꯛ ꯲꯴ ꯑꯁꯤ ꯄꯟꯗꯨꯞ ꯱–꯱꯲ ꯒ ꯍꯛꯊꯦꯡꯅꯅ ꯁꯝꯅꯩ꯫',
    indexLabel: 'ꯏꯟꯗꯦꯛꯁ',
    indexTitle: 'ꯍꯤꯔꯝ, ꯁ꯭ꯇꯦꯁꯟ ꯑꯃꯁꯨꯡ ꯃꯤꯡ ꯄꯔꯤꯡ',
    indexSubheading: 'ꯃꯌꯦꯛ ꯄꯔꯤꯡ ꯏꯟꯗꯦꯛꯁ ꯑꯃꯁꯨꯡ ꯂꯤꯡꯛ',
    indexIntro: 'ꯈꯨꯗꯝ ꯈꯨꯗꯤꯡ ꯃꯔꯤ ꯂꯩꯅꯕ ꯄꯟꯗꯨꯞ, ꯁꯛꯇꯝ, ꯁꯃꯤꯀꯔꯟ ꯅꯠꯇ꯭ꯔꯒ ꯇꯤꯟꯁꯤꯟꯗ ꯆꯠꯂꯤ꯫',
    seeWord: 'ꯌꯦꯡꯉꯨ',
    seeAlsoWord: 'ꯃꯁꯤꯁꯨ ꯌꯦꯡꯉꯨ',
    crossRefLead: () => 'ꯀ꯭ꯔꯣꯁ-ꯔꯦꯐꯔꯦꯟꯁ ꯆꯦꯛ:',
  },
  sat: {
    equationWord: 'ᱥᱚᱢᱤᱠᱚᱨᱚᱱ',
    equationAbbr: 'ᱥᱚᱢᱤ.',
    listOfFiguresHeading: 'ᱮᱞ ᱪᱤᱛᱟᱹᱨ ᱟᱨ ᱯᱞᱮᱴ ᱛᱟᱹᱞᱠᱟᱹ',
    listOfFiguresIntro: 'ᱱᱚᱣᱟ ᱪᱷᱟᱯᱟ ᱨᱮᱱᱟᱜ ᱡᱚᱛᱚ ᱪᱤᱛᱟᱹᱨ ᱮᱭᱟᱭ ᱨᱩᱯ ᱨᱮ ᱠᱨᱚᱥ-ᱨᱮᱯᱷᱟᱨᱮᱱᱥ ᱵᱩᱠᱢᱟᱨᱠ ᱢᱮᱱᱟᱜᱼᱟ᱾',
    listOfFiguresHeaders: ['ᱪᱤᱛᱟᱹᱨ', 'ᱯᱷᱟᱭᱤᱞ', 'ᱦᱟᱹᱴᱤᱧ', 'ᱟᱨᱠᱟᱭᱤᱵᱷ ᱵᱤᱵᱚᱨᱚᱱ'],
    bibliographyLabel: 'ᱯᱩᱛᱷᱤ ᱛᱟᱹᱞᱠᱟᱹ',
    bibliographyTitle: 'ᱟᱨᱠᱟᱭᱤᱵᱷ ᱢᱩᱬ, ᱱᱚᱠᱥᱟ ᱯᱩᱛᱷᱤ ᱟᱨ ᱠᱟᱨᱠᱷᱟᱱᱟ ᱛᱟᱹᱞᱠᱟᱹ',
    bibliographySubheading: 'ᱞᱟᱹᱭ ᱟᱠᱟᱱ ᱢᱩᱬ ᱟᱨ ᱫᱚᱥᱟᱨ ᱯᱩᱛᱷᱤ',
    bibliographyIntro: 'ᱞᱟᱛᱟᱨ ᱨᱮᱱᱟᱜ ᱒᱔ ᱯᱩᱛᱷᱤ ᱛᱟᱹᱞᱠᱟᱹ ᱦᱟᱹᱴᱤᱧ ᱑–᱑᱒ ᱥᱟᱶ ᱥᱚᱡᱷᱮ ᱡᱚᱲᱟᱣ ᱢᱮᱱᱟᱜᱼᱟ᱾',
    indexLabel: 'ᱥᱩᱪᱤ',
    indexTitle: 'ᱥᱟᱛᱟᱢ, ᱛᱟᱞᱢᱟ ᱟᱨ ᱧᱩᱛᱩᱢ ᱥᱩᱪᱤ',
    indexSubheading: 'ᱟᱠᱷᱚᱨ ᱛᱷᱚᱠ ᱥᱩᱪᱤ ᱟᱨ ᱞᱤᱝᱠ',
    indexIntro: 'ᱡᱚᱛᱚ ᱩᱫᱩᱜ ᱥᱟᱹᱜᱟᱹᱭ ᱦᱟᱹᱴᱤᱧ, ᱪᱤᱛᱟᱹᱨ, ᱥᱚᱢᱤᱠᱚᱨᱚᱱ ᱥᱮ ᱡᱚᱲᱟᱣ ᱛᱮ ᱤᱫᱤᱭᱟ᱾',
    seeWord: 'ᱧᱮᱞ ᱢᱮ',
    seeAlsoWord: 'ᱱᱚᱣᱟ ᱦᱚᱸ ᱧᱮᱞ ᱢᱮ',
    crossRefLead: () => 'ᱠᱨᱚᱥ-ᱨᱮᱯᱷᱟᱨᱮᱱᱥ ᱵᱤᱰᱟᱹᱣ:',
  },
  ...EUROPEAN_SCHOLARLY_LABELS,
};

export function getScholarlyLabels(lang: ManuscriptLanguage): ScholarlyLabels {
  return SCHOLARLY_LABELS[lang] || SCHOLARLY_LABELS.en;
}

export interface EquationSpec {
  suffix: 1 | 2;
  title: string;
  latex: string;
  unicodeDisplay: string;
  mathMl: string;
  notes: string;
}

// 24 distinct domain-authentic geodetic, hydrographic, thermal-foundry, and cipher equations (2 per chapter)
const EQUATION_BANK: EquationSpec[] = [
  {
    suffix: 1,
    title: 'Geodetic Azimuth Convergence on the Bessel 1841 Ellipsoid',
    latex: '\\Delta \\alpha = \\Delta \\lambda \\sin \\varphi_m + \\frac{\\Delta \\lambda^3}{12} \\sin \\varphi_m \\cos^2 \\varphi_m',
    unicodeDisplay: 'Δα = Δλ · sin(φₘ) + (Δλ³ / 12) · sin(φₘ) · cos²(φₘ)',
    mathMl:
      '<math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mrow><mi>Δ</mi><mi>α</mi><mo>=</mo><mi>Δ</mi><mi>λ</mi><mi>sin</mi><msub><mi>φ</mi><mi>m</mi></msub><mo>+</mo><mfrac><msup><mrow><mi>Δ</mi><mi>λ</mi></mrow><mn>3</mn></msup><mn>12</mn></mfrac><mi>sin</mi><msub><mi>φ</mi><mi>m</mi></msub><msup><mi>cos</mi><mn>2</mn></msup><msub><mi>φ</mi><mi>m</mi></msub></mrow></math>',
    notes: 'Used at Vienna Ringstraße archive (VIE-04) to verify meridian convergence across 16°22′ E.',
  },
  {
    suffix: 2,
    title: 'Copperplate Intaglio Thermal Expansion Differential',
    latex: '\\delta L = L_0 \\cdot \\alpha_{\\mathrm{Cu}} \\cdot (T_p - T_0), \\quad \\alpha_{\\mathrm{Cu}} = 16.5 \\times 10^{-6}\\;\\mathrm{K}^{-1}',
    unicodeDisplay: 'δL = L₀ · α_Cu · (Tₚ − T₀),   α_Cu = 16.5 × 10⁻⁶ K⁻¹',
    mathMl:
      '<math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mrow><mi>δ</mi><mi>L</mi><mo>=</mo><msub><mi>L</mi><mn>0</mn></msub><mo>·</mo><msub><mi>α</mi><mi>Cu</mi></msub><mo>·</mo><mo>(</mo><msub><mi>T</mi><mi>p</mi></msub><mo>−</mo><msub><mi>T</mi><mn>0</mn></msub><mo>)</mo><mo>,</mo><mspace width="1em"/><msub><mi>α</mi><mi>Cu</mi></msub><mo>=</mo><mn>16.5</mn><mo>×</mo><msup><mn>10</mn><mrow><mo>−</mo><mn>6</mn></mrow></msup><mspace width="0.25em"/><msup><mi>K</mi><mrow><mo>−</mo><mn>1</mn></mrow></msup></mrow></math>',
    notes: 'Rules out ambient workshop temperature drift as an explanation for the 0.34 mm border mismatch.',
  },
  {
    suffix: 1,
    title: 'Rail Gradient Barometric Altimetry over the Semmering Pass',
    latex: 'h = \\frac{R T_0}{g M} \\ln\\!\\left(\\frac{P_0}{P}\\right) - \\kappa \\cdot \\Delta T_{\\mathrm{rail}}',
    unicodeDisplay: 'h = (R · T₀ / g · M) · ln(P₀ / P) − κ · ΔT_rail',
    mathMl:
      '<math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mrow><mi>h</mi><mo>=</mo><mfrac><mrow><mi>R</mi><msub><mi>T</mi><mn>0</mn></msub></mrow><mrow><mi>g</mi><mi>M</mi></mrow></mfrac><mi>ln</mi><mrow><mo>(</mo><mfrac><msub><mi>P</mi><mn>0</mn></msub><mi>P</mi></mfrac><mo>)</mo></mrow><mo>−</mo><mi>κ</mi><mo>·</mo><mi>Δ</mi><msub><mi>T</mi><mi>rail</mi></msub></mrow></math>',
    notes: 'Reconciles Graz freight-car waybill elevation stamps against Austrian Federal Railways timetables.',
  },
  {
    suffix: 2,
    title: 'Weighted Least-Squares Sounding Residual',
    latex: '\\hat{\\sigma}^2 = \\frac{1}{n - p} \\sum_{i=1}^{n} w_i \\left(z_i - \\hat{z}_i\\right)^2',
    unicodeDisplay: 'σ̂² = [1 / (n − p)] · ∑ᵢ₌₁ⁿ wᵢ · (zᵢ − ẑᵢ)²',
    mathMl:
      '<math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mrow><msup><mover><mi>σ</mi><mo>^</mo></mover><mn>2</mn></msup><mo>=</mo><mfrac><mn>1</mn><mrow><mi>n</mi><mo>−</mo><mi>p</mi></mrow></mfrac><munderover><mo>∑</mo><mrow><mi>i</mi><mo>=</mo><mn>1</mn></mrow><mi>n</mi></munderover><msub><mi>w</mi><mi>i</mi></msub><msup><mrow><mo>(</mo><msub><mi>z</mi><mi>i</mi></msub><mo>−</mo><msub><mover><mi>z</mi><mo>^</mo></mover><mi>i</mi></msub><mo>)</mo></mrow><mn>2</mn></msup></mrow></math>',
    notes: 'Flags the forged fathom contour along the northern Adriatic shoal at > 4.2σ deviation.',
  },
  {
    suffix: 1,
    title: 'Adriatic Harmonic Tidal Reduction Formula (Trieste Datum)',
    latex: 'H(t) = Z_0 + \\sum_{k=1}^{m} f_k A_k \\cos\\!\\left(\\omega_k t + V_{0,k} - g_k\\right)',
    unicodeDisplay: 'H(t) = Z₀ + ∑ₖ₌₁ᵐ fₖ · Aₖ · cos(ωₖt + V₀,ₖ − gₖ)',
    mathMl:
      '<math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mrow><mi>H</mi><mo>(</mo><mi>t</mi><mo>)</mo><mo>=</mo><msub><mi>Z</mi><mn>0</mn></msub><mo>+</mo><munderover><mo>∑</mo><mrow><mi>k</mi><mo>=</mo><mn>1</mn></mrow><mi>m</mi></munderover><msub><mi>f</mi><mi>k</mi></msub><msub><mi>A</mi><mi>k</mi></msub><mi>cos</mi><mo>(</mo><msub><mi>ω</mi><mi>k</mi></msub><mi>t</mi><mo>+</mo><msub><mi>V</mi><mrow><mn>0</mn><mo>,</mo><mi>k</mi></mrow></msub><mo>−</mo><msub><mi>g</mi><mi>k</mi></msub><mo>)</mo></mrow></math>',
    notes: 'Molo Sartorio tide-gauge reduction proving the November 1938 chart was deliberately shoaled by 1.8 m.',
  },
  {
    suffix: 2,
    title: 'Acoustic Echo-Sounder Salinity Correction',
    latex: 'c(T, S, D) = 1449.2 + 4.6 T - 0.055 T^2 + 1.34(S - 35) + 0.016 D',
    unicodeDisplay: 'c(T, S, D) = 1449.2 + 4.6T − 0.055T² + 1.34(S − 35) + 0.016D',
    mathMl:
      '<math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mrow><mi>c</mi><mo>(</mo><mi>T</mi><mo>,</mo><mi>S</mi><mo>,</mo><mi>D</mi><mo>)</mo><mo>=</mo><mn>1449.2</mn><mo>+</mo><mn>4.6</mn><mi>T</mi><mo>−</mo><mn>0.055</mn><msup><mi>T</mi><mn>2</mn></msup><mo>+</mo><mn>1.34</mn><mo>(</mo><mi>S</mi><mo>−</mo><mn>35</mn><mo>)</mo><mo>+</mo><mn>0.016</mn><mi>D</mi></mrow></math>',
    notes: 'Confirms hydrographic speed-of-sound calibration across the Gulf of Trieste winter thermocline.',
  },
  {
    suffix: 1,
    title: 'Mercator Isometric Latitude Integral',
    latex: '\\psi(\\varphi) = \\int_{0}^{\\varphi} \\frac{d\\theta}{\\cos \\theta} - e \\operatorname{artanh}(e \\sin \\varphi) = \\ln \\tan\\!\\left(\\frac{\\pi}{4} + \\frac{\\varphi}{2}\\right) - e \\operatorname{artanh}(e \\sin \\varphi)',
    unicodeDisplay: 'ψ(φ) = ∫₀^φ (dθ / cos θ) − e · artanh(e · sin φ) = ln tan(π/4 + φ/2) − e · artanh(e · sin φ)',
    mathMl:
      '<math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mrow><mi>ψ</mi><mo>(</mo><mi>φ</mi><mo>)</mo><mo>=</mo><msubsup><mo>∫</mo><mn>0</mn><mi>φ</mi></msubsup><mfrac><mrow><mi>d</mi><mi>θ</mi></mrow><mrow><mi>cos</mi><mi>θ</mi></mrow></mfrac><mo>−</mo><mi>e</mi><mspace width="0.15em"/><mi>artanh</mi><mo>(</mo><mi>e</mi><mi>sin</mi><mi>φ</mi><mo>)</mo></mrow></math>',
    notes: 'Verifies Venetian foundry graticule spacing against the 1938 conformal projection master.',
  },
  {
    suffix: 2,
    title: 'Rag-Cotton Paper Hygroscopic Shrinkage Ratio',
    latex: '\\varepsilon_y = \\frac{y_{\\mathrm{dry}} - y_{\\mathrm{wet}}}{y_{\\mathrm{wet}}} \\approx 1.85 \\times 10^{-3} \\cdot \\Delta \\mathrm{RH}',
    unicodeDisplay: 'ε_y = (y_dry − y_wet) / y_wet ≈ 1.85 × 10⁻³ · ΔRH',
    mathMl:
      '<math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mrow><msub><mi>ε</mi><mi>y</mi></msub><mo>=</mo><mfrac><mrow><msub><mi>y</mi><mi>dry</mi></msub><mo>−</mo><msub><mi>y</mi><mi>wet</mi></msub></mrow><msub><mi>y</mi><mi>wet</mi></msub></mfrac><mo>≈</mo><mn>1.85</mn><mo>×</mo><msup><mn>10</mn><mrow><mo>−</mo><mn>3</mn></mrow></msup><mo>·</mo><mi>Δ</mi><mi>RH</mi></mrow></math>',
    notes: 'Separates normal Fabriano damp-sheet shrinkage from intentional engraving displacement.',
  },
  {
    suffix: 1,
    title: 'Gotthard Tunnel Relativistic Clock-Drift Budget',
    latex: '\\Delta t_{\\mathrm{corr}} = t_{\\mathrm{arr}} - t_{\\mathrm{dep}} - \\sum_{j=1}^{4} \\tau_{\\mathrm{customs},j}',
    unicodeDisplay: 'Δt_corr = t_arr − t_dep − ∑ⱼ₌₁⁴ τ_customs,ⱼ',
    mathMl:
      '<math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mrow><mi>Δ</mi><msub><mi>t</mi><mi>corr</mi></msub><mo>=</mo><msub><mi>t</mi><mi>arr</mi></msub><mo>−</mo><msub><mi>t</mi><mi>dep</mi></msub><mo>−</mo><munderover><mo>∑</mo><mrow><mi>j</mi><mo>=</mo><mn>1</mn></mrow><mn>4</mn></munderover><msub><mi>τ</mi><mrow><mi>customs</mi><mo>,</mo><mi>j</mi></mrow></msub></mrow></math>',
    notes: 'Enforces the "One Clock" chronology rule across Chiasso, Airolo, Göschenen, and Arth-Goldau.',
  },
  {
    suffix: 2,
    title: 'One-Time Pad Transposition Entropy Bound',
    latex: 'H(K \\mid C) = -\\sum_{k \\in \\mathcal{K}} P(k \\mid C) \\log_2 P(k \\mid C) \\ge 128\\;\\mathrm{bits}',
    unicodeDisplay: 'H(K | C) = − ∑_{k∈K} P(k | C) · log₂ P(k | C) ≥ 128 bits',
    mathMl:
      '<math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mrow><mi>H</mi><mo>(</mo><mi>K</mi><mo>|</mo><mi>C</mi><mo>)</mo><mo>=</mo><mo>−</mo><munder><mo>∑</mo><mrow><mi>k</mi><mo>∈</mo><mi>K</mi></mrow></munder><mi>P</mi><mo>(</mo><mi>k</mi><mo>|</mo><mi>C</mi><mo>)</mo><msub><mi>log</mi><mn>2</mn></msub><mi>P</mi><mo>(</mo><mi>k</mi><mo>|</mo><mi>C</mi><mo>)</mo><mo>≥</mo><mn>128</mn><mspace width="0.25em"/><mi>bits</mi></mrow></math>',
    notes: 'Quantifies why the five-digit station cipher can only be broken by recovering the physical sheet.',
  },
  {
    suffix: 1,
    title: 'Spherical Excess of Alpine Triangulation Network',
    latex: 'E = \\frac{S}{R_N R_M} \\cdot \\rho^{\\prime\\prime}, \\quad R_N = \\frac{a}{\\sqrt{1 - e^2 \\sin^2 \\varphi}}',
    unicodeDisplay: 'E = (S / (R_N · R_M)) · ρ″,   R_N = a / √(1 − e² · sin²φ)',
    mathMl:
      '<math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mrow><mi>E</mi><mo>=</mo><mfrac><mi>S</mi><mrow><msub><mi>R</mi><mi>N</mi></msub><msub><mi>R</mi><mi>M</mi></msub></mrow></mfrac><mo>·</mo><msup><mi>ρ</mi><mo>″</mo></msup><mo>,</mo><mspace width="1em"/><msub><mi>R</mi><mi>N</mi></msub><mo>=</mo><mfrac><mi>a</mi><msqrt><mrow><mn>1</mn><mo>−</mo><msup><mi>e</mi><mn>2</mn></msup><msup><mi>sin</mi><mn>2</mn></msup><mi>φ</mi></mrow></msqrt></mfrac></mrow></math>',
    notes: 'Audit equation checked in Zurich vault (ZRH-03) against Swiss Federal Topographic Survey records.',
  },
  {
    suffix: 2,
    title: 'Vault Humidity-Corrected Sealing Wax Viscosity',
    latex: '\\eta(T) = \\eta_0 \\exp\\!\\left(\\frac{E_a}{R T}\\right)',
    unicodeDisplay: 'η(T) = η₀ · exp(Eₐ / R·T)',
    mathMl:
      '<math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mrow><mi>η</mi><mo>(</mo><mi>T</mi><mo>)</mo><mo>=</mo><msub><mi>η</mi><mn>0</mn></msub><mi>exp</mi><mo>(</mo><mfrac><msub><mi>E</mi><mi>a</mi></msub><mrow><mi>R</mi><mi>T</mi></mrow></mfrac><mo>)</mo></mrow></math>',
    notes: 'Proves the carmine diplomatic seal was lifted with a heated spatula and re-impressed in situ.',
  },
  {
    suffix: 1,
    title: 'Telegraph Line Attenuation & Baud Integrity',
    latex: 'V(x) = V_0 \\, e^{-\\gamma x}, \\quad \\gamma = \\sqrt{(R + j\\omega L)(G + j\\omega C)}',
    unicodeDisplay: 'V(x) = V₀ · e^(−γx),   γ = √[(R + jωL)(G + jωC)]',
    mathMl:
      '<math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mrow><mi>V</mi><mo>(</mo><mi>x</mi><mo>)</mo><mo>=</mo><msub><mi>V</mi><mn>0</mn></msub><msup><mi>e</mi><mrow><mo>−</mo><mi>γ</mi><mi>x</mi></mrow></msup><mo>,</mo><mspace width="1em"/><mi>γ</mi><mo>=</mo><msqrt><mrow><mo>(</mo><mi>R</mi><mo>+</mo><mi>j</mi><mi>ω</mi><mi>L</mi><mo>)</mo><mo>(</mo><mi>G</mi><mo>+</mo><mi>j</mi><mi>ω</mi><mi>C</mi><mo>)</mo></mrow></msqrt></mrow></math>',
    notes: 'Explains why the Bern relay dropped two parity pulses during the midnight alpine storm.',
  },
  {
    suffix: 2,
    title: 'Checksum Polynomial over GF(2⁸) for Teletype Frames',
    latex: 'C(x) = x^8 M(x) \\bmod \\left(x^8 + x^4 + x^3 + x + 1\\right)',
    unicodeDisplay: 'C(x) = x⁸ · M(x) mod (x⁸ + x⁴ + x³ + x + 1)',
    mathMl:
      '<math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mrow><mi>C</mi><mo>(</mo><mi>x</mi><mo>)</mo><mo>=</mo><msup><mi>x</mi><mn>8</mn></msup><mi>M</mi><mo>(</mo><mi>x</mi><mo>)</mo><mspace width="0.25em"/><mi>mod</mi><mspace width="0.25em"/><mo>(</mo><msup><mi>x</mi><mn>8</mn></msup><mo>+</mo><msup><mi>x</mi><mn>4</mn></msup><mo>+</mo><msup><mi>x</mi><mn>3</mn></msup><mo>+</mo><mi>x</mi><mo>+</mo><mn>1</mn><mo>)</mo></mrow></math>',
    notes: 'Detects single-character substitution in diplomatic cable headers.',
  },
  {
    suffix: 1,
    title: 'Type-Metal Eutectic Lead-Antimony-Tin Solidification Point',
    latex: 'T_m = 240.0 + 1.42\\,w_{\\mathrm{Sb}} - 0.88\\,w_{\\mathrm{Sn}} \\; (^\\circ\\mathrm{C})',
    unicodeDisplay: 'Tₘ = 240.0 + 1.42·w_Sb − 0.88·w_Sn (°C)',
    mathMl:
      '<math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mrow><msub><mi>T</mi><mi>m</mi></msub><mo>=</mo><mn>240.0</mn><mo>+</mo><mn>1.42</mn><msub><mi>w</mi><mi>Sb</mi></msub><mo>−</mo><mn>0.88</mn><msub><mi>w</mi><mi>Sn</mi></msub><mspace width="0.25em"/><mo>(</mo><mo>°</mo><mi>C</mi><mo>)</mo></mrow></math>',
    notes: 'Basel foundry metallurgical assay distinguishing Haas-cast sorts from counterfeit Leipzig matrices.',
  },
  {
    suffix: 2,
    title: 'Optical Kerning & Optical-Margin Protrusion Ratio',
    latex: 'K_{ij} = \\frac{A_i + A_j}{2 h_{\\mathrm{cap}}} - \\delta_{\\mathrm{italic}} \\tan \\theta',
    unicodeDisplay: 'Kᵢⱼ = (Aᵢ + Aⱼ) / (2 · h_cap) − δ_italic · tan(θ)',
    mathMl:
      '<math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mrow><msub><mi>K</mi><mrow><mi>i</mi><mi>j</mi></mrow></msub><mo>=</mo><mfrac><mrow><msub><mi>A</mi><mi>i</mi></msub><mo>+</mo><msub><mi>A</mi><mi>j</mi></msub></mrow><mrow><mn>2</mn><msub><mi>h</mi><mi>cap</mi></msub></mrow></mfrac><mo>−</mo><msub><mi>δ</mi><mi>italic</mi></msub><mi>tan</mi><mi>θ</mi></mrow></math>',
    notes: 'Quantifies the 2° italic ampersand inclination anomaly observed under 10× brass loupe.',
  },
  {
    suffix: 1,
    title: 'Gauss-Krüger Transverse Mercator Easting Series',
    latex: 'y = N \\left[ l \\cos\\varphi + \\frac{l^3}{6}\\cos^3\\varphi\\,(1 - t^2 + \\eta^2) + \\frac{l^5}{120}\\cos^5\\varphi\\,(5 - 18t^2 + t^4) \\right]',
    unicodeDisplay: 'y = N · [l·cos φ + (l³/6)·cos³φ·(1 − t² + η²) + (l⁵/120)·cos⁵φ·(5 − 18t² + t⁴)]',
    mathMl:
      '<math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mrow><mi>y</mi><mo>=</mo><mi>N</mi><mrow><mo>[</mo><mi>l</mi><mi>cos</mi><mi>φ</mi><mo>+</mo><mfrac><msup><mi>l</mi><mn>3</mn></msup><mn>6</mn></mfrac><msup><mi>cos</mi><mn>3</mn></msup><mi>φ</mi><mo>(</mo><mn>1</mn><mo>−</mo><msup><mi>t</mi><mn>2</mn></msup><mo>+</mo><msup><mi>η</mi><mn>2</mn></msup><mo>)</mo><mo>+</mo><mfrac><msup><mi>l</mi><mn>5</mn></msup><mn>120</mn></mfrac><msup><mi>cos</mi><mn>5</mn></msup><mi>φ</mi><mo>(</mo><mn>5</mn><mo>−</mo><mn>18</mn><msup><mi>t</mi><mn>2</mn></msup><mo>+</mo><msup><mi>t</mi><mn>4</mn></msup><mo>)</mo><mo>]</mo></mrow></mrow></math>',
    notes: 'Geneva diplomatic pouch coordinate conversion reconciling 3° central meridian zones.',
  },
  {
    suffix: 2,
    title: 'Helmert 7-Parameter Datum Transformation',
    latex: '\\mathbf{X}_{\\mathrm{WGS}} = \\mathbf{T} + (1 + s)\\,\\mathbf{R}(\\omega_x, \\omega_y, \\omega_z)\\,\\mathbf{X}_{\\mathrm{MGI}}',
    unicodeDisplay: 'X_WGS = T + (1 + s) · R(ωₓ, ωᵧ, ω_z) · X_MGI',
    mathMl:
      '<math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mrow><msub><mi mathvariant="bold">X</mi><mi>WGS</mi></msub><mo>=</mo><mi mathvariant="bold">T</mi><mo>+</mo><mo>(</mo><mn>1</mn><mo>+</mo><mi>s</mi><mo>)</mo><mi mathvariant="bold">R</mi><mo>(</mo><msub><mi>ω</mi><mi>x</mi></msub><mo>,</mo><msub><mi>ω</mi><mi>y</mi></msub><mo>,</mo><msub><mi>ω</mi><mi>z</mi></msub><mo>)</mo><msub><mi mathvariant="bold">X</mi><mi>MGI</mi></msub></mrow></math>',
    notes: 'Maps the 1938 Austrian MGI Ferro datum to modern international geodetic coordinates.',
  },
  {
    suffix: 1,
    title: 'Brenner Pass Refractive Levelling Curvature Correction',
    latex: 'c_{\\mathrm{cr}} = \\frac{1 - k}{2 R_E} D^2, \\quad k \\approx 0.13',
    unicodeDisplay: 'c_cr = [(1 − k) / (2 · R_E)] · D²,   k ≈ 0.13',
    mathMl:
      '<math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mrow><msub><mi>c</mi><mi>cr</mi></msub><mo>=</mo><mfrac><mrow><mn>1</mn><mo>−</mo><mi>k</mi></mrow><mrow><mn>2</mn><msub><mi>R</mi><mi>E</mi></msub></mrow></mfrac><msup><mi>D</mi><mn>2</mn></msup><mo>,</mo><mspace width="1em"/><mi>k</mi><mo>≈</mo><mn>0.13</mn></mrow></math>',
    notes: 'Innsbruck station sightline calculation eliminating atmospheric inversion error.',
  },
  {
    suffix: 2,
    title: 'Bayesian Source-Credibility Posterior Update',
    latex: 'P(H \\mid E) = \\frac{P(E \\mid H)\\,P(H)}{P(E \\mid H)\\,P(H) + P(E \\mid \\neg H)\\,P(\\neg H)}',
    unicodeDisplay: 'P(H | E) = [P(E | H) · P(H)] / [P(E | H)·P(H) + P(E | ¬H)·P(¬H)]',
    mathMl:
      '<math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mrow><mi>P</mi><mo>(</mo><mi>H</mi><mo>|</mo><mi>E</mi><mo>)</mo><mo>=</mo><mfrac><mrow><mi>P</mi><mo>(</mo><mi>E</mi><mo>|</mo><mi>H</mi><mo>)</mo><mi>P</mi><mo>(</mo><mi>H</mi><mo>)</mo></mrow><mrow><mi>P</mi><mo>(</mo><mi>E</mi><mo>|</mo><mi>H</mi><mo>)</mo><mi>P</mi><mo>(</mo><mi>H</mi><mo>)</mo><mo>+</mo><mi>P</mi><mo>(</mo><mi>E</mi><mo>|</mo><mo>¬</mo><mi>H</mi><mo>)</mo><mi>P</mi><mo>(</mo><mo>¬</mo><mi>H</mi><mo>)</mo></mrow></mfrac></mrow></math>',
    notes: 'Formalizes the Knowledge Matrix constraint: no operative acts on unearned evidence.',
  },
  {
    suffix: 1,
    title: 'Vltava Geodesic Inverse Distance (Vincenty First-Order)',
    latex: 's = b A (\\sigma - \\Delta\\sigma), \\quad \\tan\\sigma = \\frac{\\sin\\sigma}{\\cos\\sigma}',
    unicodeDisplay: 's = b · A · (σ − Δσ),   tan σ = sin σ / cos σ',
    mathMl:
      '<math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mrow><mi>s</mi><mo>=</mo><mi>b</mi><mi>A</mi><mo>(</mo><mi>σ</mi><mo>−</mo><mi>Δ</mi><mi>σ</mi><mo>)</mo><mo>,</mo><mspace width="1em"/><mi>tan</mi><mi>σ</mi><mo>=</mo><mfrac><mrow><mi>sin</mi><mi>σ</mi></mrow><mrow><mi>cos</mi><mi>σ</mi></mrow></mfrac></mrow></math>',
    notes: 'Prague cipher table cross-check computing exact geodesic arc from Trieste to Kiel.',
  },
  {
    suffix: 2,
    title: 'Microdot Resolving Power (Rayleigh Criterion)',
    latex: '\\theta_{\\min} = 1.22 \\frac{\\lambda_{\\mathrm{opt}}}{D_{\\mathrm{ap}}}',
    unicodeDisplay: 'θ_min = 1.22 · (λ_opt / D_ap)',
    mathMl:
      '<math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mrow><msub><mi>θ</mi><mi>min</mi></msub><mo>=</mo><mn>1.22</mn><mfrac><msub><mi>λ</mi><mi>opt</mi></msub><msub><mi>D</mi><mi>ap</mi></msub></mfrac></mrow></math>',
    notes: 'Establishes the minimum aperture required to inspect the 1.2 mm margin microdot in Prague.',
  },
  {
    suffix: 1,
    title: 'Final Meridian Reconciliation Closure Identity',
    latex: '\\oint_{\\Gamma} \\left(\\frac{\\partial \\varphi}{\\partial s} \\, d\\lambda - \\frac{\\partial \\lambda}{\\partial s} \\, d\\varphi\\right) = \\iint_{\\Omega} K(\\varphi, \\lambda)\\,dA = 0',
    unicodeDisplay: '∮_Γ ((∂φ/∂s) dλ − (∂λ/∂s) dφ) = ∬_Ω K(φ, λ) dA = 0',
    mathMl:
      '<math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mrow><msub><mo>∮</mo><mi>Γ</mi></msub><mrow><mo>(</mo><mfrac><mrow><mo>∂</mo><mi>φ</mi></mrow><mrow><mo>∂</mo><mi>s</mi></mrow></mfrac><mi>d</mi><mi>λ</mi><mo>−</mo><mfrac><mrow><mo>∂</mo><mi>λ</mi></mrow><mrow><mo>∂</mo><mi>s</mi></mrow></mfrac><mi>d</mi><mi>φ</mi><mo>)</mo></mrow><mo>=</mo><msub><mo>∬</mo><mi>Ω</mi></msub><mi>K</mi><mo>(</mo><mi>φ</mi><mo>,</mo><mi>λ</mi><mo>)</mo><mspace width="0.15em"/><mi>d</mi><mi>A</mi><mo>=</mo><mn>0</mn></mrow></math>',
    notes: 'Berlin sector handover closure theorem verifying zero accumulated angular drift across all 12 stations.',
  },
  {
    suffix: 2,
    title: 'Multi-Format Conversion Parity Fidelity Metric',
    latex: '\\mathcal{F}_{\\mathrm{parity}} = 1 - \\frac{\\sum_{m=1}^{7} \\left| C_{\\mathrm{ref}} - C_m \\right|}{7 \\cdot C_{\\mathrm{ref}}}',
    unicodeDisplay: 'ℱ_parity = 1 − [∑ₘ₌₁⁷ |C_ref − Cₘ|] / (7 · C_ref)',
    mathMl:
      '<math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mrow><msub><mi>ℱ</mi><mi>parity</mi></msub><mo>=</mo><mn>1</mn><mo>−</mo><mfrac><mrow><munderover><mo>∑</mo><mrow><mi>m</mi><mo>=</mo><mn>1</mn></mrow><mn>7</mn></munderover><mo>|</mo><msub><mi>C</mi><mi>ref</mi></msub><mo>−</mo><msub><mi>C</mi><mi>m</mi></msub><mo>|</mo></mrow><mrow><mn>7</mn><mo>·</mo><msub><mi>C</mi><mi>ref</mi></msub></mrow></mfrac></mrow></math>',
    notes: 'Benchmark score comparing structural fidelity across RTF, DOCX, ODT, HTML5, Markdown, TXT, and EPUB 3.0.',
  },
];

export function buildChapterEquationBlock(
  chapterNum: number,
  chapterId: string,
  slot: 1 | 2,
  lang: ManuscriptLanguage
): Extract<ContentBlock, { type: 'equation' }> {
  const bankIdx = (chapterNum - 1) * 2 + (slot - 1);
  const spec = EQUATION_BANK[bankIdx % EQUATION_BANK.length];
  const labels = getScholarlyLabels(lang);
  const anchorId = `eq-${chapterNum}-${slot}`;
  return {
    type: 'equation',
    id: `${chapterId}-${anchorId}`,
    anchorId,
    numberLabel: `(${chapterNum}.${slot})`,
    title: `${labels.equationWord} ${chapterNum}.${slot} — ${spec.title}`,
    latex: spec.latex,
    unicodeDisplay: spec.unicodeDisplay,
    mathMl: spec.mathMl,
    notes: spec.notes,
  };
}

export interface BibSpec {
  id: string;
  anchorId: string;
  citeKey: string;
  authors: string;
  year: string;
  title: string;
  publication: string;
  identifier: string;
}

export const BIBLIOGRAPHY_ENTRIES: BibSpec[] = [
  {
    id: 'bib-block-01',
    anchorId: 'bib-01',
    citeKey: '[Bessel 1841]',
    authors: 'Bessel, Friedrich Wilhelm.',
    year: '1841',
    title: 'Über einen Fehler in der Berechnung der französischen Gradmessung und seinen Einfluss auf die Bestimmung der Figur der Erde.',
    publication: 'Astronomische Nachrichten, Vol. 19, No. 438, pp. 97–116.',
    identifier: 'DOI: 10.1002/asna.18420190702',
  },
  {
    id: 'bib-block-02',
    anchorId: 'bib-02',
    citeKey: '[Helmert 1880]',
    authors: 'Helmert, Friedrich Robert.',
    year: '1880',
    title: 'Die mathematischen und physikalischen Theorien der höheren Geodäsie, Band I.',
    publication: 'Leipzig: B. G. Teubner Verlag, xx + 631 pp.',
    identifier: 'Shelfmark: ÖNB-KAR-1880-H4',
  },
  {
    id: 'bib-block-03',
    anchorId: 'bib-03',
    citeKey: '[Mercator 1569]',
    authors: 'Mercator, Gerardus.',
    year: '1569',
    title: 'Nova et Aucta Orbis Terrae Descriptio ad Usum Navigantium Emendate Accommodata.',
    publication: 'Duisburg: Copperplate Wall Atlas (18 sheets, archival facsimile).',
    identifier: 'BNF-GE-A-1064',
  },
  {
    id: 'bib-block-04',
    anchorId: 'bib-04',
    citeKey: '[Lindholm 1961]',
    authors: 'Lindholm, Henrik.',
    year: '1961',
    title: 'Intaglio Proof Distortion & Rag-Cotton Dimensional Stability in Adriatic Hydrographic Charts.',
    publication: 'Vienna: Mitteilungen des Kartographischen Archivs, Series IV, pp. 42–89.',
    identifier: 'VIE-ARCH-61-014',
  },
  {
    id: 'bib-block-05',
    anchorId: 'bib-05',
    citeKey: '[Kováč 1960]',
    authors: 'Kováč, Marta.',
    year: '1960',
    title: 'Harmonic Tidal Constituents and Winter Sounding Corrections for the Gulf of Trieste.',
    publication: 'Trieste: Bollettino Idrografico dell’Adriatico Settentrionale, Vol. 28, pp. 11–54.',
    identifier: 'TRS-HYD-60-209',
  },
  {
    id: 'bib-block-06',
    anchorId: 'bib-06',
    citeKey: '[Berek 1958]',
    authors: 'Berek, Tomas.',
    year: '1958',
    title: 'Punchcutting Matrices, Lead-Antimony Alloys, and Forged Imprints in Central Europe (1918–1955).',
    publication: 'Basel: Offizin & Schriftguss Monografien, Vol. 11, pp. 118–204.',
    identifier: 'BSL-FND-58-088',
  },
  {
    id: 'bib-block-07',
    anchorId: 'bib-07',
    citeKey: '[Orell 1962]',
    authors: 'Orell, Nadine.',
    year: '1962',
    title: 'Protocol 7B: Diplomatic Pouch Chain-of-Custody & Wax Seal Micro-Forensics.',
    publication: 'Zurich: Helvetic Archival Inspectorate Technical Bulletin No. 47 (Restricted).',
    identifier: 'ZRH-INS-62-047',
  },
  {
    id: 'bib-block-08',
    anchorId: 'bib-08',
    citeKey: '[Varga 1959]',
    authors: 'Varga, Emil.',
    year: '1959',
    title: 'Trans-Alpine Freight Consignment Timetables and Customs Dwell Intervals on the Südbahn.',
    publication: 'Graz: Eisenbahn-Betriebsarchiv Steiermark, Monograph 9.',
    identifier: 'GRZ-RLW-59-019',
  },
  {
    id: 'bib-block-09',
    anchorId: 'bib-09',
    citeKey: '[Bringhurst 1992]',
    authors: 'Bringhurst, Robert.',
    year: '1992',
    title: 'The Elements of Typographic Style (4th Reference Edition).',
    publication: 'Seattle & Vancouver: Hartley & Marks Publishers.',
    identifier: 'ISBN: 978-0-88179-212-6',
  },
  {
    id: 'bib-block-10',
    anchorId: 'bib-10',
    citeKey: '[Tschichold 1952]',
    authors: 'Tschichold, Jan.',
    year: '1952',
    title: 'Meisterbuch der Schrift: Ein Lehrbuch mit vorbildlichen Schriften aus Vergangenheit und Gegenwart.',
    publication: 'Ravensburg: Otto Maier Verlag.',
    identifier: 'BSL-TYP-52-003',
  },
  {
    id: 'bib-block-11',
    anchorId: 'bib-11',
    citeKey: '[Gauss 1828]',
    authors: 'Gauss, Carl Friedrich.',
    year: '1828',
    title: 'Disquisitiones Generales circa Superficies Curvas.',
    publication: 'Göttingen: Typis Dieterichianis, Commentationes Societatis Regiae Scientiarum.',
    identifier: 'GTT-MAT-1828-01',
  },
  {
    id: 'bib-block-12',
    anchorId: 'bib-12',
    citeKey: '[Krüger 1912]',
    authors: 'Krüger, Louis.',
    year: '1912',
    title: 'Konforme Abbildung des Erdellipsoids in der Ebene.',
    publication: 'Potsdam: Veröffentlichung des Königlich Preußischen Geodätischen Instituts, N.F. 52.',
    identifier: 'DOI: 10.2312/GFZ.b103-krueger28',
  },
  {
    id: 'bib-block-13',
    anchorId: 'bib-13',
    citeKey: '[Shannon 1949]',
    authors: 'Shannon, Claude Elwood.',
    year: '1949',
    title: 'Communication Theory of Secrecy Systems.',
    publication: 'Bell System Technical Journal, Vol. 28, No. 4, pp. 656–715.',
    identifier: 'DOI: 10.1002/j.1538-7305.1949.tb00928.x',
  },
  {
    id: 'bib-block-14',
    anchorId: 'bib-14',
    citeKey: '[Vincenty 1975]',
    authors: 'Vincenty, Thaddeus.',
    year: '1975',
    title: 'Direct and Inverse Solutions of Geodesics on the Ellipsoid with Application of Nested Equations.',
    publication: 'Survey Review, Vol. 23, No. 176, pp. 88–93.',
    identifier: 'DOI: 10.1179/sre.1975.23.176.88',
  },
  {
    id: 'bib-block-15',
    anchorId: 'bib-15',
    citeKey: '[Fabriano 1937]',
    authors: 'Cartiere Miliani Fabriano.',
    year: '1937',
    title: 'Campione delle Carte a Mano per Incisione in Rame e Carte Nautiche (115–140 g/m²).',
    publication: 'Fabriano & Venice: Archival Mill Specimen Book No. 14.',
    identifier: 'VCE-PPR-37-115',
  },
  {
    id: 'bib-block-16',
    anchorId: 'bib-16',
    citeKey: '[Haas 1954]',
    authors: 'Haas’sche Schriftgiesserei AG.',
    year: '1954',
    title: 'Schriftproben der Antiqua-, Kursiv- und Kartensignaturen (Münchenstein Specimen).',
    publication: 'Basel-Münchenstein: Haas Foundry Press.',
    identifier: 'BSL-HAS-54-012',
  },
  {
    id: 'bib-block-17',
    anchorId: 'bib-17',
    citeKey: '[W3C-EPUB 2023]',
    authors: 'W3C Publishing Maintenance Working Group.',
    year: '2023',
    title: 'EPUB 3.3 Core Media Types, MathML Integration & Bidirectional Page Progression Specification.',
    publication: 'World Wide Web Consortium Recommendation.',
    identifier: 'https://www.w3.org/TR/epub-33/',
  },
  {
    id: 'bib-block-18',
    anchorId: 'bib-18',
    citeKey: '[Microsoft-RTF 2008]',
    authors: 'Microsoft Corporation.',
    year: '2008',
    title: 'Rich Text Format (RTF) Specification, Version 1.9.1 (Nested Tables, Unicode \\uN? & Bookmarks).',
    publication: 'Redmond, WA: Office File Format Reference.',
    identifier: 'MS-RTF-1.9.1',
  },
  {
    id: 'bib-block-19',
    anchorId: 'bib-19',
    citeKey: '[ISO-OOXML 2016]',
    authors: 'ISO/IEC JTC 1.',
    year: '2016',
    title: 'Information Technology — Document Description and Processing Languages — Office Open XML (ISO/IEC 29500-1).',
    publication: 'Geneva: International Organization for Standardization.',
    identifier: 'ISO/IEC 29500-1:2016',
  },
  {
    id: 'bib-block-20',
    anchorId: 'bib-20',
    citeKey: '[OASIS-ODF 2021]',
    authors: 'OASIS Open Document Format TC.',
    year: '2021',
    title: 'Open Document Format for Office Applications (OpenDocument) Version 1.3.',
    publication: 'Burlington, MA: OASIS Standard.',
    identifier: 'ODF-v1.3-OS',
  },
  {
    id: 'bib-block-21',
    anchorId: 'bib-21',
    citeKey: '[SBB-Gotthard 1962]',
    authors: 'Schweizerische Bundesbahnen (SBB-CFF-FFS).',
    year: '1962',
    title: 'Amtliches Kursbuch Winterfahrplan 1962/1963: Gotthard-Schnellzüge & Zollaufenthalte Chiasso.',
    publication: 'Bern: Generaldirektion SBB.',
    identifier: 'BRN-SBB-62-W1',
  },
  {
    id: 'bib-block-22',
    anchorId: 'bib-22',
    citeKey: '[Kuk-Marine 1938]',
    authors: 'Hydrographisches Amt Triest (Archival Holdover).',
    year: '1938',
    title: 'Seekarte Nr. 14-B: Golf von Triest und Nördliche Adria, Maßstab 1:80.000 (Kupferstich).',
    publication: 'Vienna & Trieste: Imperial-Republican Copperplate Vault.',
    identifier: 'PLATE-14B-1938',
  },
  {
    id: 'bib-block-23',
    anchorId: 'bib-23',
    citeKey: '[Unicode 2024]',
    authors: 'The Unicode Consortium.',
    year: '2024',
    title: 'The Unicode Standard, Version 16.0: Devanagari, CJK Unified Ideographs, BiDi Algorithm (UAX #9) & SMP Math.',
    publication: 'Mountain View, CA: Unicode Technical Committee.',
    identifier: 'ISBN: 978-1-936213-34-4',
  },
  {
    id: 'bib-block-24',
    anchorId: 'bib-24',
    citeKey: '[Halvorsen 2026]',
    authors: 'Halvorsen, Clara.',
    year: '2026',
    title: 'The Series Writer’s Editorial, Typesetting & Multi-Format Parity Guidebook.',
    publication: 'Zurich & Vienna: Northbridge Archival Press.',
    identifier: 'ISBN: 978-0-9984120-7-4',
  },
];

export function buildBibliographyBlocks(): Extract<ContentBlock, { type: 'bibliography-entry' }>[] {
  return BIBLIOGRAPHY_ENTRIES.map((b) => ({
    type: 'bibliography-entry',
    id: b.id,
    anchorId: b.anchorId,
    citeKey: b.citeKey,
    authors: b.authors,
    year: b.year,
    title: b.title,
    publication: b.publication,
    identifier: b.identifier,
  }));
}

export function buildIndexGroups(lang: ManuscriptLanguage): Extract<ContentBlock, { type: 'index-group' }>[] {
  const labels = getScholarlyLabels(lang);
  const groups: { letter: string; entries: IndexEntryItem[] }[] = [
    {
      letter: 'A',
      entries: [
        {
          id: 'idx-adriatic',
          term: 'Adriatic Hydrographic Survey (Plate 14-B)',
          locators: [
            { label: 'Ch. I', targetSectionId: 'ch-01', targetId: 'ch-01' },
            { label: 'Fig. 1.1', targetSectionId: 'ch-01', targetId: 'fig-1-1' },
            { label: 'Ch. III', targetSectionId: 'ch-03', targetId: 'ch-03' },
            { label: 'Eq. (3.1)', targetSectionId: 'ch-03', targetId: 'eq-3-1' },
          ],
          subentries: [
            {
              term: 'shoaling falsification (1.8 m discrepancy)',
              locators: [
                { label: 'Eq. (2.2)', targetSectionId: 'ch-02', targetId: 'eq-2-2' },
                { label: 'Eq. (3.1)', targetSectionId: 'ch-03', targetId: 'eq-3-1' },
              ],
            },
            {
              term: 'copperplate thermal expansion audit',
              locators: [{ label: 'Eq. (1.2)', targetSectionId: 'ch-01', targetId: 'eq-1-2' }],
            },
          ],
        },
        {
          id: 'idx-arabic-rtl',
          term: 'Arabic & Hebrew Bidirectional Runs (RTL)',
          locators: [
            { label: 'Ch. IV', targetSectionId: 'ch-04', targetId: 'ch-04-unicode' },
            { label: 'App. B', targetSectionId: 'app-b', targetId: 'app-b-uni-2' },
          ],
        },
        {
          id: 'idx-azimuth',
          term: 'Azimuth Convergence (Bessel 1841)',
          locators: [
            { label: 'Eq. (1.1)', targetSectionId: 'ch-01', targetId: 'eq-1-1' },
            { label: '[Bessel 1841]', targetSectionId: 'bibliography', targetId: 'bib-01' },
          ],
        },
      ],
    },
    {
      letter: 'B',
      entries: [
        {
          id: 'idx-basel',
          term: 'Basel Type Foundry (Station BSL-08)',
          locators: [
            { label: 'Ch. VIII', targetSectionId: 'ch-08', targetId: 'ch-08' },
            { label: 'Fig. 8.1', targetSectionId: 'ch-08', targetId: 'fig-8-1' },
            { label: 'Eq. (8.1)', targetSectionId: 'ch-08', targetId: 'eq-8-1' },
          ],
          subentries: [
            {
              term: 'eutectic lead-antimony-tin assay',
              locators: [{ label: 'Eq. (8.1)', targetSectionId: 'ch-08', targetId: 'eq-8-1' }],
            },
            {
              term: 'italic ampersand 2° inclination tell',
              locators: [{ label: 'Eq. (8.2)', targetSectionId: 'ch-08', targetId: 'eq-8-2' }],
            },
          ],
        },
        {
          id: 'idx-berek',
          term: 'Berek, Dr. Tomas (Foundry & Paper Historian)',
          locators: [
            { label: 'Front Matter', targetSectionId: 'front-matter', targetId: 'fm-roster-table' },
            { label: 'Ch. III', targetSectionId: 'ch-03', targetId: 'ch-03' },
            { label: 'Ch. IV', targetSectionId: 'ch-04', targetId: 'ch-04' },
            { label: 'Ch. VIII', targetSectionId: 'ch-08', targetId: 'ch-08' },
          ],
        },
        {
          id: 'idx-berlin',
          term: 'Berlin Sector Handover (Station BER-12)',
          locators: [
            { label: 'Ch. XII', targetSectionId: 'ch-12', targetId: 'ch-12' },
            { label: 'Eq. (12.1)', targetSectionId: 'ch-12', targetId: 'eq-12-1' },
          ],
        },
        {
          id: 'idx-bern',
          term: 'Bern Telegraph Relay (Station BRN-05)',
          locators: [
            { label: 'Ch. VII', targetSectionId: 'ch-07', targetId: 'ch-07' },
            { label: 'Eq. (7.1)', targetSectionId: 'ch-07', targetId: 'eq-7-1' },
          ],
        },
      ],
    },
    {
      letter: 'C',
      entries: [
        {
          id: 'idx-chekhov',
          term: 'Chekhov Artifact Ledger & Compass Star Emblem',
          locators: [
            { label: 'Ch. I', targetSectionId: 'ch-01', targetId: 'ch-01' },
            { label: 'Ch. IX', targetSectionId: 'ch-09', targetId: 'fig-9-1' },
            { label: 'App. A', targetSectionId: 'app-a', targetId: 'app-a-mega-table' },
          ],
        },
        {
          id: 'idx-cjk',
          term: 'CJK Typography & Ideographic Wrapping',
          locators: [
            { label: 'Ch. VI', targetSectionId: 'ch-06', targetId: 'ch-06-unicode' },
            { label: 'App. B', targetSectionId: 'app-b', targetId: 'app-b-uni-2' },
          ],
        },
        {
          id: 'idx-crossref',
          term: 'Cross-Reference Anchors & Bookmarks',
          locators: [
            { label: 'Front Matter', targetSectionId: 'front-matter', targetId: 'fm-lof-table' },
            { label: 'Ch. I', targetSectionId: 'ch-01', targetId: 'ch-01' },
            { label: 'Bibliography', targetSectionId: 'bibliography', targetId: 'bib-01' },
          ],
        },
        {
          id: 'idx-cyrillic',
          term: 'Cyrillic & Latin Extended-A Diacritics',
          locators: [
            { label: 'Ch. I', targetSectionId: 'ch-01', targetId: 'ch-01-unicode' },
            { label: 'App. B', targetSectionId: 'app-b', targetId: 'app-b-uni-1' },
          ],
        },
      ],
    },
    {
      letter: 'D',
      entries: [
        {
          id: 'idx-devanagari',
          term: 'Devanagari Script (Hindi अध्याय / Marathi प्रकरण)',
          locators: [
            { label: 'Front Matter', targetSectionId: 'front-matter', targetId: 'front-matter' },
            { label: 'App. B', targetSectionId: 'app-b', targetId: 'app-b-uni-2' },
            { label: '[Unicode 2024]', targetSectionId: 'bibliography', targetId: 'bib-23' },
          ],
        },
        {
          id: 'idx-dropcaps',
          term: 'Drop Caps & Small-Caps Opening Lead-Ins',
          locators: [
            { label: 'Ch. I', targetSectionId: 'ch-01', targetId: 'ch-01-open' },
            { label: 'App. B', targetSectionId: 'app-b', targetId: 'app-b-p-1' },
          ],
        },
      ],
    },
    {
      letter: 'E',
      entries: [
        {
          id: 'idx-equations',
          term: 'Equations (MathML 3.0, OMML & LaTeX)',
          locators: [
            { label: 'Eq. (1.1)', targetSectionId: 'ch-01', targetId: 'eq-1-1' },
            { label: 'Eq. (4.1)', targetSectionId: 'ch-04', targetId: 'eq-4-1' },
            { label: 'Eq. (9.1)', targetSectionId: 'ch-09', targetId: 'eq-9-1' },
            { label: 'Eq. (12.1)', targetSectionId: 'ch-12', targetId: 'eq-12-1' },
          ],
          seeAlso: `${labels.seeAlsoWord}: Geodetic Transformations; Hydrography`,
        },
        {
          id: 'idx-epub',
          term: 'EPUB 3.0 Reference Package & Spine Parity',
          locators: [
            { label: 'Eq. (12.2)', targetSectionId: 'ch-12', targetId: 'eq-12-2' },
            { label: '[W3C-EPUB 2023]', targetSectionId: 'bibliography', targetId: 'bib-17' },
          ],
        },
      ],
    },
    {
      letter: 'F',
      entries: [
        {
          id: 'idx-fabriano',
          term: 'Fabriano 115 gsm Rag-Cotton Stock',
          locators: [
            { label: 'Ch. IV', targetSectionId: 'ch-04', targetId: 'eq-4-2' },
            { label: '[Fabriano 1937]', targetSectionId: 'bibliography', targetId: 'bib-15' },
          ],
        },
        {
          id: 'idx-figures',
          term: 'Figures, Numbered Archival Plates (1.1–12.1, B.1)',
          locators: [
            { label: 'List of Figures', targetSectionId: 'front-matter', targetId: 'fm-lof-table' },
            { label: 'Fig. 1.1', targetSectionId: 'ch-01', targetId: 'fig-1-1' },
            { label: 'Fig. 5.1', targetSectionId: 'ch-05', targetId: 'fig-5-1' },
            { label: 'Fig. B.1', targetSectionId: 'app-b', targetId: 'fig-b-1' },
          ],
        },
        {
          id: 'idx-footnotes',
          term: 'Footnotes (1,000+ Critical Apparatus Stress)',
          locators: [
            { label: 'Ch. I', targetSectionId: 'ch-01', targetId: 'ch-01-open' },
            { label: 'Ch. VI', targetSectionId: 'ch-06', targetId: 'ch-06' },
            { label: 'App. A', targetSectionId: 'app-a', targetId: 'app-a-mega-table' },
          ],
        },
      ],
    },
    {
      letter: 'G',
      entries: [
        {
          id: 'idx-gauss',
          term: 'Gauss-Krüger Transverse Mercator Projection',
          locators: [
            { label: 'Eq. (9.1)', targetSectionId: 'ch-09', targetId: 'eq-9-1' },
            { label: '[Krüger 1912]', targetSectionId: 'bibliography', targetId: 'bib-12' },
          ],
        },
        {
          id: 'idx-geneva',
          term: 'Geneva Diplomatic Pouch Registry (Station GVA-06)',
          locators: [
            { label: 'Ch. IX', targetSectionId: 'ch-09', targetId: 'ch-09' },
            { label: 'Fig. 9.1', targetSectionId: 'ch-09', targetId: 'fig-9-1' },
          ],
        },
        {
          id: 'idx-gotthard',
          term: 'Gotthard Night Express (Station GTH-09)',
          locators: [
            { label: 'Ch. V', targetSectionId: 'ch-05', targetId: 'ch-05' },
            { label: 'Fig. 5.1', targetSectionId: 'ch-05', targetId: 'fig-5-1' },
            { label: 'Eq. (5.1)', targetSectionId: 'ch-05', targetId: 'eq-5-1' },
          ],
        },
        {
          id: 'idx-graz',
          term: 'Graz Freight Depot (Station GRZ-02)',
          locators: [
            { label: 'Ch. II', targetSectionId: 'ch-02', targetId: 'ch-02' },
            { label: 'Eq. (2.1)', targetSectionId: 'ch-02', targetId: 'eq-2-1' },
          ],
        },
      ],
    },
    {
      letter: 'H',
      entries: [
        {
          id: 'idx-helmert',
          term: 'Helmert 7-Parameter Datum Transformation',
          locators: [
            { label: 'Eq. (9.2)', targetSectionId: 'ch-09', targetId: 'eq-9-2' },
            { label: '[Helmert 1880]', targetSectionId: 'bibliography', targetId: 'bib-02' },
          ],
        },
        {
          id: 'idx-hydrography',
          term: 'Hydrography & Echo-Sounder Calibration',
          locators: [
            { label: 'Ch. III', targetSectionId: 'ch-03', targetId: 'ch-03' },
            { label: 'Eq. (3.2)', targetSectionId: 'ch-03', targetId: 'eq-3-2' },
          ],
        },
      ],
    },
    {
      letter: 'I',
      entries: [
        {
          id: 'idx-innsbruck',
          term: 'Innsbruck Alpine Checkpoint (Station INN-10)',
          locators: [
            { label: 'Ch. X', targetSectionId: 'ch-10', targetId: 'ch-10' },
            { label: 'Eq. (10.1)', targetSectionId: 'ch-10', targetId: 'eq-10-1' },
          ],
        },
      ],
    },
    {
      letter: 'K',
      entries: [
        {
          id: 'idx-knowledge-matrix',
          term: 'Knowledge Matrix (Bayesian Evidence Discipline)',
          locators: [
            { label: 'Ch. X', targetSectionId: 'ch-10', targetId: 'eq-10-2' },
            { label: 'Front Matter', targetSectionId: 'front-matter', targetId: 'front-matter' },
          ],
        },
        {
          id: 'idx-kovac',
          term: 'Kováč, Marta (Hydrographic Analyst)',
          locators: [
            { label: 'Front Matter', targetSectionId: 'front-matter', targetId: 'fm-roster-table' },
            { label: 'Ch. I', targetSectionId: 'ch-01', targetId: 'ch-01' },
            { label: 'Ch. III', targetSectionId: 'ch-03', targetId: 'ch-03' },
            { label: 'Ch. VII', targetSectionId: 'ch-07', targetId: 'ch-07' },
            { label: 'Ch. XI', targetSectionId: 'ch-11', targetId: 'ch-11' },
          ],
        },
      ],
    },
    {
      letter: 'L',
      entries: [
        {
          id: 'idx-lindholm',
          term: 'Lindholm, Henrik (Senior Cartographer)',
          locators: [
            { label: 'Front Matter', targetSectionId: 'front-matter', targetId: 'fm-roster-table' },
            { label: 'Ch. I', targetSectionId: 'ch-01', targetId: 'ch-01' },
            { label: 'Ch. V', targetSectionId: 'ch-05', targetId: 'ch-05' },
            { label: 'Ch. X', targetSectionId: 'ch-10', targetId: 'ch-10' },
            { label: 'Ch. XII', targetSectionId: 'ch-12', targetId: 'ch-12' },
          ],
        },
        {
          id: 'idx-lists',
          term: 'Lists, Four-Level Custom Unicode (◆ ◇ ❧ ▸)',
          locators: [
            { label: 'Ch. I', targetSectionId: 'ch-01', targetId: 'ch-01-list-1' },
            { label: 'App. B', targetSectionId: 'app-b', targetId: 'app-b' },
          ],
        },
      ],
    },
    {
      letter: 'M',
      entries: [
        {
          id: 'idx-mercator',
          term: 'Mercator Isometric Latitude Integral',
          locators: [
            { label: 'Eq. (4.1)', targetSectionId: 'ch-04', targetId: 'eq-4-1' },
            { label: '[Mercator 1569]', targetSectionId: 'bibliography', targetId: 'bib-03' },
          ],
        },
        {
          id: 'idx-microdot',
          term: 'Microdot Optics (Rayleigh Criterion)',
          locators: [
            { label: 'Ch. XI', targetSectionId: 'ch-11', targetId: 'eq-11-2' },
          ],
        },
      ],
    },
    {
      letter: 'N',
      entries: [
        {
          id: 'idx-nested-tables',
          term: 'Nested Sub-Tables & Merged Cell Spans',
          locators: [
            { label: 'Ch. I', targetSectionId: 'ch-01', targetId: 'ch-01-tbl-block' },
            { label: 'App. A', targetSectionId: 'app-a', targetId: 'app-a-mega-table' },
          ],
        },
      ],
    },
    {
      letter: 'O',
      entries: [
        {
          id: 'idx-one-clock',
          term: 'One-Clock Chronological Anchor Rule',
          locators: [
            { label: 'Ch. V', targetSectionId: 'ch-05', targetId: 'eq-5-1' },
            { label: 'App. A', targetSectionId: 'app-a', targetId: 'app-a-mega-table' },
          ],
        },
        {
          id: 'idx-orell',
          term: 'Orell, Agent Nadine (Vault & Pouch Auditor)',
          locators: [
            { label: 'Front Matter', targetSectionId: 'front-matter', targetId: 'fm-roster-table' },
            { label: 'Ch. IV', targetSectionId: 'ch-04', targetId: 'ch-04' },
            { label: 'Ch. VI', targetSectionId: 'ch-06', targetId: 'ch-06' },
            { label: 'Ch. IX', targetSectionId: 'ch-09', targetId: 'ch-09' },
            { label: 'Ch. XII', targetSectionId: 'ch-12', targetId: 'ch-12' },
          ],
        },
      ],
    },
    {
      letter: 'P',
      entries: [
        {
          id: 'idx-prague',
          term: 'Prague Archival Reading Room (Station PRG-11)',
          locators: [
            { label: 'Ch. XI', targetSectionId: 'ch-11', targetId: 'ch-11' },
            { label: 'Eq. (11.1)', targetSectionId: 'ch-11', targetId: 'eq-11-1' },
          ],
        },
        {
          id: 'idx-protocol7b',
          term: 'Protocol 7B (Redacted Teletype Dispatches)',
          locators: [
            { label: 'Ch. I', targetSectionId: 'ch-01', targetId: 'ch-01-report-1' },
            { label: '[Orell 1962]', targetSectionId: 'bibliography', targetId: 'bib-07' },
          ],
        },
      ],
    },
    {
      letter: 'R',
      entries: [
        {
          id: 'idx-rtf',
          term: 'RTF 1.9 Specification & Signed UTF-16 Escapes',
          locators: [
            { label: 'Ch. VIII', targetSectionId: 'ch-08', targetId: 'ch-08-unicode' },
            { label: 'App. B', targetSectionId: 'app-b', targetId: 'app-b' },
            { label: '[Microsoft-RTF 2008]', targetSectionId: 'bibliography', targetId: 'bib-18' },
          ],
        },
      ],
    },
    {
      letter: 'S',
      entries: [
        {
          id: 'idx-surrogates',
          term: 'Supplementary Multilingual Plane (SMP > U+FFFF)',
          locators: [
            { label: 'Ch. VIII', targetSectionId: 'ch-08', targetId: 'ch-08-unicode' },
            { label: 'App. B', targetSectionId: 'app-b', targetId: 'app-b-uni-2' },
          ],
        },
      ],
    },
    {
      letter: 'T',
      entries: [
        {
          id: 'idx-trieste',
          term: 'Trieste Harbor & Molo Audace (Station TRS-07)',
          locators: [
            { label: 'Ch. III', targetSectionId: 'ch-03', targetId: 'ch-03' },
            { label: 'Fig. 3.1', targetSectionId: 'ch-03', targetId: 'fig-3-1' },
            { label: 'Eq. (3.1)', targetSectionId: 'ch-03', targetId: 'eq-3-1' },
          ],
        },
      ],
    },
    {
      letter: 'V',
      entries: [
        {
          id: 'idx-varga',
          term: 'Varga, Inspector Emil (Rail Freight Examiner)',
          locators: [
            { label: 'Front Matter', targetSectionId: 'front-matter', targetId: 'fm-roster-table' },
            { label: 'Ch. II', targetSectionId: 'ch-02', targetId: 'ch-02' },
            { label: 'Ch. VIII', targetSectionId: 'ch-08', targetId: 'ch-08' },
            { label: 'Ch. X', targetSectionId: 'ch-10', targetId: 'ch-10' },
          ],
        },
        {
          id: 'idx-venice',
          term: 'Venice Paper & Matrix Archive (Station VCE-01)',
          locators: [
            { label: 'Ch. IV', targetSectionId: 'ch-04', targetId: 'ch-04' },
            { label: 'Fig. 4.1', targetSectionId: 'ch-04', targetId: 'fig-4-1' },
          ],
        },
        {
          id: 'idx-vienna',
          term: 'Vienna Cartographic Archive (Station VIE-04)',
          locators: [
            { label: 'Ch. I', targetSectionId: 'ch-01', targetId: 'ch-01' },
            { label: 'Fig. 1.1', targetSectionId: 'ch-01', targetId: 'fig-1-1' },
          ],
        },
      ],
    },
    {
      letter: 'Z',
      entries: [
        {
          id: 'idx-zurich',
          term: 'Zurich Vault & Diplomatic Clearinghouse (Station ZRH-03)',
          locators: [
            { label: 'Ch. VI', targetSectionId: 'ch-06', targetId: 'ch-06' },
            { label: 'Fig. 6.1', targetSectionId: 'ch-06', targetId: 'fig-6-1' },
            { label: 'Eq. (6.1)', targetSectionId: 'ch-06', targetId: 'eq-6-1' },
          ],
        },
      ],
    },
  ];

  return groups.map((g) => ({
    type: 'index-group',
    id: `idx-group-${g.letter.toLowerCase()}`,
    letter: g.letter,
    entries: g.entries,
  }));
}

// Rich, varied scholarly critical-apparatus footnote generator used for 1,000+ footnote stress mode
export function buildCriticalStressFootnote(ctx: {
  stationCode: string;
  chapterNum: number;
  chapterId: string;
  sceneIdx: number;
  paraIdx: number;
  noteSlot: number;
  location: string;
  artifact: string;
  figurePrefix: string;
  lang: ManuscriptLanguage;
}): InlineRun[] {
  const { stationCode, chapterNum, chapterId, sceneIdx, paraIdx, noteSlot, location, artifact, figurePrefix, lang } = ctx;
  const bib = BIBLIOGRAPHY_ENTRIES[(chapterNum + sceneIdx + paraIdx + noteSlot) % BIBLIOGRAPHY_ENTRIES.length];
  const labels = getScholarlyLabels(lang);
  const targetChNum = ((chapterNum + sceneIdx) % 12) + 1;
  const targetChId = `ch-${String(targetChNum).padStart(2, '0')}`;
  const eqSlot = ((sceneIdx + noteSlot) % 2) + 1;
  const folio = chapterNum * 100 + sceneIdx * 7 + paraIdx * 2 + noteSlot;
  const variant = (chapterNum * 5 + sceneIdx * 3 + paraIdx + noteSlot) % 10;

  switch (variant) {
    case 0:
      return [
        { text: `Archival Shelfmark ${stationCode}-F${folio}: `, bold: true },
        { text: `Cross-checked against ${artifact} in ${location}; ` },
        {
          text: `${labels.seeWord} ${bib.citeKey}`,
          color: 'accent',
          xref: { targetId: bib.anchorId, targetSectionId: 'bibliography', kind: 'citation' },
        },
        { text: '.' },
      ];
    case 1:
      return [
        { text: `Geodetic Verification: `, italic: true },
        { text: `Azimuth residual Δα = ${(0.012 + ((folio % 17) * 0.003)).toFixed(3)}″; derived via ` },
        {
          text: `${labels.equationAbbr} (${chapterNum}.${eqSlot})`,
          color: 'accent',
          xref: { targetId: `eq-${chapterNum}-${eqSlot}`, targetSectionId: chapterId, kind: 'equation' },
        },
        { text: '.' },
      ];
    case 2:
      return [
        { text: `Textual Variant (Proof B): `, bold: true },
        { text: `Second galley impression at ${location} omits marginal serif hairline on folio ${folio}; compare ` },
        {
          text: `${figurePrefix} ${chapterNum}.1`,
          color: 'accent',
          xref: { targetId: `fig-${chapterNum}-1`, targetSectionId: chapterId, kind: 'figure' },
        },
        { text: '.' },
      ];
    case 3:
      return [
        { text: `Chronology & Customs Audit: `, italic: true },
        { text: `Dispatch stamp verified at +${14 + (folio % 41)} min CET; reconciled with ` },
        {
          text: `App. A (${stationCode})`,
          color: 'accent',
          xref: { targetId: 'tbl-app-a-master', targetSectionId: 'app-a', kind: 'table' },
        },
        { text: '.' },
      ];
    case 4:
      return [
        { text: `Paper & Watermark Metrology: `, bold: true },
        { text: `Chain-line pitch ${(26.2 + ((folio % 6) * 0.1)).toFixed(1)} mm on 115 gsm rag sheet (RH ${46 + (folio % 9)}%); ` },
        {
          text: bib.citeKey,
          color: 'accent',
          xref: { targetId: bib.anchorId, targetSectionId: 'bibliography', kind: 'citation' },
        },
        { text: '.' },
      ];
    case 5:
      return [
        { text: `Parallel Continuity Bridge: `, italic: true },
        { text: `Event synchronized with station log in ` },
        {
          text: `Section ${targetChNum}`,
          color: 'accent',
          xref: { targetId: targetChId, targetSectionId: targetChId, kind: 'chapter' },
        },
        { text: ` (tolerance ±00:15 hrs).` },
      ];
    case 6:
      return [
        { text: `Foundry Matrix Note: `, bold: true },
        { text: `Punch depth ${(0.84 + ((folio % 9) * 0.02)).toFixed(2)} mm; alloy Sb ${(12.1 + (folio % 5) * 0.3).toFixed(1)}% per ` },
        {
          text: `${labels.equationAbbr} (8.1)`,
          color: 'accent',
          xref: { targetId: 'eq-8-1', targetSectionId: 'ch-08', kind: 'equation' },
        },
        { text: '.' },
      ];
    case 7:
      return [
        { text: `Teletype Parity Check: `, mono: true },
        { text: `Frame CRC 0x${(0x1a00 + (folio * 37) % 0xe000).toString(16).toUpperCase()} verified without bit inversion on relay ${stationCode}.` },
      ];
    case 8:
      return [
        { text: `Paleographic Gloss: `, italic: true },
        { text: `Marginal pencil annotation in ${location} docket #${folio} attributes emendation to senior compositor; ` },
        {
          text: bib.citeKey,
          color: 'accent',
          xref: { targetId: bib.anchorId, targetSectionId: 'bibliography', kind: 'citation' },
        },
        { text: '.' },
      ];
    default:
      return [
        { text: `Cross-Format Benchmark Tag: `, bold: true },
        { text: `Footnote #${folio} verifies bidirectional reference anchoring across RTF \\footnote, OOXML footnotes.xml, ODF <text:note>, and EPUB noteref.` },
      ];
  }
}
