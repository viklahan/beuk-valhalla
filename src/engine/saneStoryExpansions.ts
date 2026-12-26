import type { ManuscriptLanguage } from '../types/manuscript';
import type { SaneStoryChapter } from './saneStories';

export interface SaneExpansionContext {
  chapterTitle: string;
  location: string;
  dateline: string;
  timePhase: string;
  weatherPhase: string;
  motif: string;
  sceneNum: number;
}

export interface SaneStoryExpansionPack {
  part2Chapters: SaneStoryChapter[];
  sceneSubheadings: string[];
  timePhases: string[];
  weatherPhases: string[];
  motifs: string[];
  /** Independent opening narrative sentences (setting + character presence). */
  openings: Array<(ctx: SaneExpansionContext) => string>;
  /** Independent middle narrative/dialogue beats (action, craft, conversation). */
  middles: Array<(ctx: SaneExpansionContext) => string>;
  /** Independent closing reflections (emotional resonance, harbour/river continuity). */
  closings: Array<(ctx: SaneExpansionContext) => string>;
  /** Standalone rich literary paragraphs (used alongside composed paragraphs for maximum variety). */
  paragraphs: Array<(ctx: SaneExpansionContext) => string>;
}

/**
 * Native-language Part II chapters (Chapters 7–12 for `full` editions) and
 * character-coherent combinatorial literary scene banks for all 12 handcrafted flagship stories.
 * Combining independent openings, dialogue/action middles, and reflections yields 500+
 * non-repeating native paragraphs per language — keeping `small` (~4.5k words) and `full`
 * (~52k words) varied, idiomatic, and strictly within each story's cast and setting.
 */
export const SANE_STORY_EXPANSIONS: Partial<Record<ManuscriptLanguage, SaneStoryExpansionPack>> = {
  en: {
    part2Chapters: [
      {
        title: 'The Strike Train in November',
        location: 'The Workshop Behind the Slipway',
        dateline: 'November 2',
        scenes: [
          [
            'November arrived on a dry north-easterly that rattled the cedar shingles above the workshop bench. Amina had cleared the far trestle to lay out the strike-train arbors in order of wear, each spindle resting on oiled linen beside a pencilled slip of paper. Tomas stood by the stove with a tin mug of chicory coffee, pretending not to measure the precision of her vernier caliper.',
            '“The third pinion still carries a slight burr from the winter of seventy-one,” Tomas remarked at last, peering over the rim of his spectacles. “Old Jacobsen filed it in the dark with a blunt needle file while the harbour froze.”',
            '“Then we will lap it true before the frost sets in,” Amina said, smiling without lifting her eyes from the jewel loupe. “And this time we are writing every measurement in the new maintenance ledger so the next keeper does not have to guess by ear.”',
          ],
        ],
      },
      {
        title: 'Soundings Along the Outer Sill',
        location: 'The Survey Launch',
        dateline: 'November 11',
        scenes: [
          [
            'At slack water Mateo steered the blue timber launch past the iron pilings of the south apron. Amina sat near the bow with a canvas satchel of lead markers and the council’s newly certified chart folded across her knees. Beneath the olive-green water, the stone sill of the old sluice lay swept clean by the autumn currents.',
            '“Six metres two at the eastern corner,” Mateo called, hauling the hemp line hand over hand until the brass weight broke the surface. “Not an inch of drift since the council divers lifted the old padlock.”',
            '“Good,” Amina answered, entering the figure in firm ink. “Clara says the herring boats have already started using the southern cut again at dawn.”',
          ],
        ],
      },
      {
        title: 'Letters from Geneva',
        location: 'Saltmarsh Lane',
        dateline: 'November 19',
        scenes: [
          [
            'A cream-coloured envelope bearing Swiss stamps waited beside the salt cellar when Amina visited Clara on Thursday evening. Inside was a courteous note from Master Delacroix in Geneva, holding open her bench beside the lake window until the end of March if she chose to return.',
            'Clara listened as Amina read the letter aloud, her fingers resting calmly on the porcelain teapot. “A generous offer,” the older woman murmured. “And notice how it does not make you hurry.”',
            '“It feels strange,” Amina admitted softly. “Seven years ago I could not wait for the morning ferry to pull away from Vermeer Quay. Now I listen for the quarter-hour bell before I realise I am counting.”',
          ],
        ],
      },
      {
        title: 'The Solstice Fog',
        location: 'The Octagonal Tower',
        dateline: 'December 21',
        scenes: [
          [
            'On the shortest afternoon of the year a sea fret rolled in so thick that the breakwater lantern vanished before three o’clock. Up in the belfry, Amina and Tomas checked the winter tallow along the great barrel chain while Mateo stood below on the granite steps testing the carry of the bronze bell across the water.',
            'When four o’clock struck, four deliberate notes moved cleanly through the white mist and echoed back from the slate roofs of Market Street. Down at the slipway, a trawler answered with two short blasts of its horn.',
            '“Hear that?” Tomas said quietly, wiping his knuckles on a cotton rag. “Radio beacons are fine things, daughter, yet a man in fog still trusts the sound he grew up knowing.”',
          ],
        ],
      },
      {
        title: 'The Apprentice’s Bench',
        location: 'Vermeer Quay',
        dateline: 'January 16',
        scenes: [
          [
            'By mid-January word had spread along the wharf that the Lind workshop had lit its second forge lamp. A sixteen-year-old fisher’s daughter named Nora Brandt began stopping by after school, first to watch Amina cut a bronze bush on the lathe and then to learn how to dress a brass tooth without rounding its shoulder.',
            'Tomas grumbled for the first three afternoons that the shop was not a parish classroom, yet on the fourth he silently placed his spare magnifying visor beside Nora’s stool and sharpened two gravers for her hand.',
            'Watching him lean patiently over the girl’s shoulder to explain the fall of an anchor escapement, Amina thought that some inheritances only mend once they are passed to someone outside the family name.',
          ],
        ],
      },
      {
        title: 'Spring Tide and Open Water',
        location: 'The South Breakwater',
        dateline: 'March 22',
        scenes: [
          [
            'When the equinoctial tide rose in late March, the rebuilt sluice gates turned smoothly on greased bronze pintles and held the harbour basin calm without a tremor. Half the town stood along the quay wall with coat collars turned to the brisk spring air, watching the gilded hands of the limestone tower glide toward noon.',
            'Amina stood between her father and Mateo, her Geneva reply already posted two weeks earlier—a polite decline accompanied by a promise to visit in autumn and bring Nora to see the lake workshops.',
            'At twelve precisely, twelve clear bronze notes rolled out over the bright green water of Vermeer Quay, steady as the tide and light with the salt wind of a new year.',
          ],
        ],
      },
    ],
    sceneSubheadings: [
      'Morning on the Slipway',
      'At the Horologist’s Bench',
      'Voices Along the Breakwater',
      'Notes from the Tide Ledger',
      'Lantern Light in the Belfry',
      'Tea in Saltmarsh Lane',
      'The Turning of the Tide',
      'Quiet Hours Before Dawn',
    ],
    timePhases: [
      'just after dawn',
      'in the crisp mid-morning light',
      'at the slack of the afternoon tide',
      'as dusk settled along the quay',
      'under the amber glow of the workshop lamps',
      'while the harbour grew quiet after nine',
    ],
    weatherPhases: [
      'salt mist drifting past the outer mole',
      'a brisk easterly combing whitecaps across the shoals',
      'pale sunlight breaking over wet slate roofs',
      'fine drizzle tapping softly against the dormer glass',
      'clear winter air carrying every gull cry across the basin',
      'low grey clouds moving slowly toward the headland',
    ],
    motifs: [
      'the brass ratchet pawl',
      'the leather tide ledger of 1954',
      'the octagonal limestone clock tower',
      'the cedar tool chest from Geneva',
      'the bronze bell high in the belfry',
      'the blue foolscap letter',
    ],
    openings: [
      (c) => `Along ${c.location}, ${c.timePhase}, Amina stood with ${c.weatherPhase} and watched the harbour water shift from slate to deep green.`,
      (c) => `Inside the timber workshop near ${c.location}, ${c.timePhase}, the smell of cedar shavings and warm linseed oil met Tomas as he lit the brass lamp.`,
      (c) => `At the granite steps below ${c.location}, Mateo coiled his damp sounding line ${c.timePhase} while ${c.weatherPhase}.`,
      (c) => `From the narrow window above Saltmarsh Lane, Clara listened ${c.timePhase} to the distant creak of halyards and the wash of the returning tide.`,
      (c) => `Climbing the worn stone spiral toward ${c.location}, Amina carried a folded oilcloth wrapped carefully around ${c.motif}.`,
      (c) => `By ${c.dateline}, the harbour boats moored along ${c.location} rode quietly on their hemp springs ${c.timePhase}.`,
      (c) => `Across the scrubbed pine table, ${c.motif} lay beside a fresh sheet of rag paper and two freshly sharpened pencils.`,
      (c) => `When the ferry horn faded beyond the outer headland ${c.timePhase}, only the steady tick of the workshop regulator filled the room.`,
    ],
    middles: [
      (c) => `“You measure twice when the wind turns east,” Tomas reminded her, checking the clearance on ${c.motif} with his brass feeler gauge before setting it gently on the felt tray.`,
      (c) => `Mateo unrolled the new hydrographic sheet and traced the channel contour with a calloused thumb, pointing out where the autumn scour had exposed the old limestone apron.`,
      (c) => `Amina adjusted her jewel loupe, dressed the tiny burr along the pinion shoulder with three deliberate strokes of an Arkansas slipstone, and tested the mesh between her fingers.`,
      (c) => `“A town remembers rumour for decades, yet forgets a quiet favour by Friday,” Clara remarked, pouring dark tea without spilling a single drop onto the saucer.`,
      (c) => `Together they checked the entry for ${c.dateline}, comparing the barometric dip against the pendulum’s slight winter gain across forty-eight hours of unbroken running.`,
      (c) => `“Do you remember when we raced cedar shavings down the rain gutter behind the customs shed?” Mateo asked softly, his shoulders relaxing as the kettle began to hum.`,
      (c) => `Nora leaned forward on the apprentice’s stool, watching how Tomas balanced a bronze collar between centres so the lathe cut left a mirror-bright finish without chatter.`,
      (c) => `Every bolt and chamfer on the cast-iron frame spoke of three generations of patience—not a single shortcut hidden under paint, only honest metal fitted to endure the salt air.`,
    ],
    closings: [
      (c) => `Out on the quay, fishermen mending brown twine glanced up at the frosted dial and raised a quiet hand toward the dormer window.`,
      (c) => `Neither of them hurried to break the silence, for the steady beat of the escapement said all that needed saying across Vermeer Quay.`,
      (c) => `As ${c.weatherPhase}, Amina closed the leather cover with a sense that the past had finally been set down in its rightful place.`,
      (c) => `Down by the south breakwater, the bell’s bronze overtone lingered above the water long after the last ripple smoothed against the stones.`,
      (c) => `In the margin beside ${c.dateline}, she left a clean note for whoever would climb these steps thirty winters from now.`,
      (c) => `With ${c.motif} resting securely in its place, the workshop felt less like a refuge from the world and more like a home worth keeping.`,
      (c) => `The gulls wheeled once above the octagonal limestone parapet and drifted seaward, leaving the harbour calm under the turning tide.`,
      (c) => `Tomas wiped his hands on a linen rag and smiled faintly—the quiet, unhurried smile of a craftsperson who no longer worked alone.`,
    ],
    paragraphs: [
      (c) =>
        `Out along ${c.location}, ${c.timePhase}, Amina paused with ${c.weatherPhase} and listened to the steady rhythm of water slapping against the granite steps. Even when her fingers were cold from the sea air, she kept returning to ${c.motif}, turning over each small mechanical detail until the pattern of the harbour made quiet sense again.`,
      (c) =>
        `Inside the timber cottage, Tomas adjusted the brass desk lamp and laid two sharpened files beside the tray of watch screws. “You measure twice when the wind turns east, Amina,” he told her without looking up, his voice carrying the dry affection that had taken thirty years to soften. “Salt finds every shortcut a craftsperson tries to hide.”`,
      (c) =>
        `Mateo arrived ${c.timePhase} with his oilskin folded over one arm and a fresh roll of sounding sheets tucked inside his coat. Together they spread the hydrographic paper across the scrubbed pine table, tracing the depth contour from the old sluice sill to the red channel buoy while the kettle murmured on the iron hob.`,
      (c) =>
        `Clara Vester listened from her wicker chair in Saltmarsh Lane, her porcelain cup balanced effortlessly between both palms. “A town remembers shame for decades, Amina, yet it forgets gratitude in a single season,” she murmured, listening to ${c.weatherPhase}. “That is why honest records—whether kept in brass or in good ink—matter long after our tempers cool.”`,
    ],
  },

  mr: {
    part2Chapters: [
      {
        title: 'नोव्हेंबरचा वारा आणि काचेची स्वच्छता',
        location: 'रत्नागिरी दीपगृह',
        dateline: '२ नोव्हेंबर',
        scenes: [
          [
            'नोव्हेंबरच्या पहिल्या आठवड्यात कोकण किनाऱ्यावर थंड ईशान्य वारा वाहू लागला. मृणालने दीपगृहाच्या वरच्या कक्षामध्ये पितळेचे सर्व लहान-मोठे दाते सुती कापडावर क्रमाने मांडले होते. प्रत्येक दात्याशेजारी तिने पेन्सिलने अचूक मोजमाप लिहून ठेवले होते.',
            'माधवराव हातात गरम काळ्या चहाचा कप घेऊन शांतपणे तिचे काम पाहत होते. “तुझ्या आजोबांनीही नेमकी अशीच नोंदवही ठेवली होती, मृणाल,” ते हसून म्हणाले. “काळाच्या ओघात आपण ती सवय विसरलो, पण यंत्राचे आयुष्य नोंदींवरच टिकते.”',
            'मृणालने हसून वडिलांकडे पाहिले आणि नव्या वहीच्या पहिल्या पानावर त्या दिवसाची तारीख व वाऱ्याचा वेग स्पष्ट अक्षरात नोंदवला.',
          ],
        ],
      },
      {
        title: 'दक्षिण बंदराची मोजणी',
        location: 'खोल समुद्राची होडी',
        dateline: '११ नोव्हेंबर',
        scenes: [
          [
            'सकाळच्या शांत भरतीच्या वेळी सिद्धार्थने निळी लाकडी होडी दक्षिण धक्क्याच्या खडकांपर्यंत नेली. मृणाल समोरच्या फळीवर बसून जुन्या नकाशाशी पाण्याची खोली पडताळून पाहत होती. स्वच्छ हिरवट पाण्याखाली जुन्या दगडी बांधाचा पाया स्पष्ट दिसत होता.',
            '“जुन्या खडकाजवळ साडेसहा मीटर खोली आहे,” सिद्धार्थने मोजमापाची दोरी वर ओढत सांगितले. “आता मच्छीमारांच्या होड्यांना अंधारातही सुरक्षित मार्ग मिळेल.”',
            'मृणालने नकाशावर नवी रेषा आखली आणि किनाऱ्यावर उभ्या असलेल्या पांढऱ्या दीपगृहाकडे समाधानाने पाहिले.',
          ],
        ],
      },
      {
        title: 'मुंबईहून आलेले पत्र',
        location: 'आजीचे अंगण',
        dateline: '१९ नोव्हेंबर',
        scenes: [
          [
            'गुरुवारी संध्याकाळी पोस्टमनने मुंबईच्या कार्यशाळेचे एक पांढरे पत्र अंगणात आणून दिले. त्यामध्ये मृणालच्या वरिष्ठ अभियंत्यांनी मार्चपर्यंत तिची जागा राखून ठेवल्याचे नम्रपणे कळवले होते.',
            'सुमनआजींनी पत्र ऐकल्यावर शांतपणे तुळशीपाशी दिवा लावला. “मनावर कोणतेही ओझे ठेवू नकोस, बाळा,” त्या म्हणाल्या. “तुला जिथे श्वास मोकळा वाटतो आणि तुझ्या हाताच्या कलेला अर्थ मिळतो, तेच तुझे खरे घर.”',
            'मृणाल अंगणातील जास्वंदीच्या झाडाकडे पाहत राहिली. समुद्राच्या लाटांचा आवाज तिला आता परका वाटत नव्हता.',
          ],
        ],
      },
      {
        title: 'डिसेंबरचे धुके आणि प्रकाशाची रेषा',
        location: 'दीपगृहाचा घुमट',
        dateline: '२१ डिसेंबर',
        scenes: [
          [
            'वर्षातील सर्वात लहान दिवशी संध्याकाळी समुद्रावरून दाट पांढरे धुके किनाऱ्यावर पसरले. काही क्षणांतच बंदराचे दिवे धुक्यात दिसेनासे झाले. वरच्या घुमटात मृणाल आणि माधवरावांनी दिव्याची वात व पितळी आरसा पुन्हा एकदा तपासला.',
            'सायंकाळी सहा वाजता दीपगृहाचा सोनेरी प्रकाशकिरण धुक्याला चिरत दूर समुद्रावर फिरू लागला. काही मिनिटांतच दूरवरच्या एका मच्छीमार बोटीने आनंदाने दोनदा भोंगा वाजवून सलामी दिली.',
            'माधवरावांच्या डोळ्यांत शांत अभिमान चमकला. “आधुनिक साधने कितीही आली, तरी धुक्यात अडकलेल्या खलाशाला दीपगृहाचा किरणच खरा आधार देतो,” ते हळूच म्हणाले.',
          ],
        ],
      },
      {
        title: 'नवी विद्यार्थिनी आणि जुनी कार्यशाळा',
        location: 'किनाऱ्यावरील कार्यशाळा',
        dateline: '१६ जानेवारी',
        scenes: [
          [
            'जानेवारीत गावातील महाविद्यालयात शिकणारी कावेरी नावाची तरुणी दररोज संध्याकाळी कार्यशाळेत येऊ लागली. तिला घड्याळाचे व दीपगृहाच्या फिरत्या भिंगाचे सूक्ष्म तंत्र शिकण्याची तीव्र आवड होती.',
            'सुरुवातीला माधवराव नेहमीप्रमाणे थोडे गंभीर राहिले, पण चौथ्या दिवशी त्यांनी स्वतःच आपले जुने भिंग आणि बारीक कानस कावेरीच्या टेबलावर ठेवली.',
            'वडिलांना नव्या पिढीला शांतपणे यंत्राचे गुपित समजावून सांगताना पाहून मृणालला वाटले की काही वारसे इतरांना दिल्यावरच खऱ्या अर्थाने जिवंत राहतात.',
          ],
        ],
      },
      {
        title: 'वसंत भरती आणि नवा किनारा',
        location: 'रत्नागिरीचा दक्षिण धक्का',
        dateline: '२२ मार्च',
        scenes: [
          [
            'मार्चच्या अखेरीस वसंत ऋतूची मोठी भरती आली, तेव्हा संपूर्ण गाव नव्याने उजळलेल्या दीपगृहाखाली जमले होते. मृणालने दोन आठवड्यांपूर्वीच मुंबईला नम्र नकार कळवून कोकणातच राहण्याचा निर्णय घेतला होता.',
            'संध्याकाळच्या केशरी आकाशाखाली दीपगृहाचा झोत शांतपणे फिरू लागला आणि समुद्राच्या लाटांवर प्रकाशाची अखंड रेषा उमटली. माधवराव, सिद्धार्थ आणि सुमनआजी तिच्या शेजारी उभे होते.',
            'जुने गैरसमज आता पूर्णपणे पुसले गेले होते, आणि कोकणच्या किनाऱ्यावर नव्या विश्वासाचा प्रकाश पुन्हा एकदा स्थिरपणे तेवत राहिला.',
          ],
        ],
      },
    ],
    sceneSubheadings: [
      'किनाऱ्यावरील पहाट',
      'कार्यशाळेतील शांत तास',
      'जुन्या नोंदवहीची पाने',
      'समुद्राच्या लाटांवरील संवाद',
      'आजीच्या अंगणातील संध्याकाळ',
      'दीपगृहाच्या पायऱ्यांवर',
      'भरती-ओहोटीचा हिशोब',
      'रात्रीच्या शांत प्रकाशात',
    ],
    timePhases: [
      'पहाटेच्या कोवळ्या उन्हात',
      'सकाळच्या मोकळ्या वाऱ्यात',
      'दुपारच्या ओहोटीच्या वेळी',
      'संध्याकाळच्या तांबूस आकाशाखाली',
      'कार्यशाळेतील पिवळ्या दिव्याच्या प्रकाशात',
      'रात्री बंदर शांत झाल्यावर',
    ],
    weatherPhases: [
      'खारे समुद्री धुके खडकांवरून सरकत असताना',
      'थंड सागरी वारा नारळाच्या झावळ्या हलवत असताना',
      'स्वच्छ निळे आकाश पाण्यात प्रतिबिंबित होत असताना',
      'रिमझिम पावसाचे थेंब खिडकीवर पडत असताना',
      'लाटांचा शांत ताल किनाऱ्यावर ऐकू येत असताना',
      'ढगांमधून मऊ सोनेरी किरणे खाली उतरत असताना',
    ],
    motifs: [
      'पितळेचे फिरते चक्र',
      '१९७४ ची जुनी भरती नोंदवही',
      'रत्नागिरीचे दगडी दीपगृह',
      'आजोबांचे निळे पत्र',
      'समुद्राचा पिवळा प्रकाशकिरण',
      'कार्यशाळेतील जुनी कानस',
    ],
    openings: [
      (c) => `${c.location} येथे ${c.timePhase}, ${c.weatherPhase} मृणाल दगडी कठड्यावर हात ठेवून समुद्राचा रंग बदलताना पाहत उभी होती.`,
      (c) => `${c.location} जवळील लाकडी कार्यशाळेत ${c.timePhase} लाकडाचा आणि शुद्ध तेलाचा ओळखीचा सुगंध पसरला होता.`,
      (c) => `धक्क्याच्या ओल्या पायऱ्यांवर सिद्धार्थने ${c.timePhase} आपली मोजमापाची दोरी नीट गुंडाळून ठेवली.`,
      (c) => `अंगणातील ओसरीवरून सुमनआजींनी ${c.timePhase} दूरवरून येणारा समुद्राच्या लाटांचा शांत आवाज ऐकला.`,
      (c) => `${c.location} च्या गोल दगडी पायऱ्या चढताना मृणालच्या हातात सुती कापडात गुंडाळलेले ${c.motif} होते.`,
      (c) => `${c.dateline} रोजी किनाऱ्यावरील मच्छीमार होड्या ${c.timePhase} शांत पाण्यावर हळूवार डोलत होत्या.`,
    ],
    middles: [
      (c) => `“समुद्राचा वारा बदलला की मोजमाप दोनदा तपासायचे, मृणाल,” माधवरावांनी ${c.motif} वरून हलकेच बोट फिरवत शांतपणे सांगितले.`,
      (c) => `सिद्धार्थने बंदराचा नवा नकाशा टेबलावर पसरला आणि दक्षिण खडकाजवळच्या स्वच्छ झालेल्या खोलीवर पेन्सिलने खूण केली.`,
      (c) => `मृणालने भिंग डोळ्याजवळ धरून पितळेच्या दात्यावरील बारीक खरबरीतपणा तीन हळुवार घासांत पूर्णपणे गुळगुळीत केला.`,
      (c) => `“गावाला गैरसमज विसरायला वर्षे जातात, पण सच्च्या अक्षरांची नोंद कायम राहते,” सुमनआजींनी आल्याचा चहा ओतताना हळूच म्हटले.`,
      (c) => `दोघांनी मिळून ${c.dateline} ची नोंद तपासली आणि भरतीच्या वेळेसोबत दीपगृहाच्या फिरण्याचा वेग अचूक जुळवून घेतला.`,
      (c) => `कावेरीने बाकड्यावर बसून लक्षपूर्वक पाहिले की माधवराव कशा संयमाने पितळेची कडी अचूक मध्यभागी बसवतात.`,
    ],
    closings: [
      (c) => `किनाऱ्यावर जाळी शिवणाऱ्या कोळी बांधवांनी वरच्या पिवळ्या प्रकाशाकडे पाहून समाधानाने हात उंचावून अभिवादन केले.`,
      (c) => `काही क्षण कोणीच काही बोलले नाही, कारण यंत्राचा शांत आणि नियमित आवाजच सर्व काही सांगून जात होता.`,
      (c) => `${c.weatherPhase}, मृणालने जुन्या वहीचे पान हळुवार मिटले आणि मनातील जुनी अस्वस्थता पूर्णपणे निवळल्याचे तिला जाणवले.`,
      (c) => `${c.dateline} च्या नोंदीशेजारी तिने भविष्यातील रखवालदारासाठी स्पष्ट आणि प्रामाणिक टीप लिहून ठेवली.`,
      (c) => `${c.motif} पुन्हा आपल्या योग्य जागी स्थिरावल्यावर ही कार्यशाळा केवळ कामाची जागा न राहता तिचे हक्काचे घर वाटू लागली.`,
      (c) => `माधवरावांनी कापडाने हात पुसले आणि त्यांच्या चेहऱ्यावर एका शांत, निश्चिंत कारागिराचे स्मित उमटले.`,
    ],
    paragraphs: [
      (c) =>
        `${c.location} येथे ${c.timePhase}, ${c.weatherPhase} मृणाल शांतपणे किनाऱ्याकडे पाहत उभी राहिली. तिच्या मनात अजूनही ${c.motif} याचे सूक्ष्म चित्र स्पष्ट होते, आणि प्रत्येक लहान तपशील तिला या गावाच्या जुन्या आठवणींशी पुन्हा जोडून देत होता.`,
      (c) =>
        `लाकडी टेबलावर माधवरावांनी पितळेचे सर्व भाग तेल लावून व्यवस्थित मांडले. “समुद्राच्या खाऱ्या वाऱ्यात घाईने केलेले काम कधीच टिकत नाही, मृणाल,” ते शांत स्वरात म्हणाले. “धीर धरून बसवलेला एकच स्क्रू दहा पावसाळे निभावून नेतो.”`,
      (c) =>
        `सिद्धार्थ ${c.timePhase} आपली मोजमापाची पिशवी आणि बंदराचा ताजा नकाशा घेऊन कार्यशाळेत आला. दोघांनी मिळून जुन्या धक्क्याच्या खोलीची नोंद नव्या कागदावर उतरवली, आणि चुलीवर उकळणाऱ्या आल्याच्या चहाचा सुगंध खोलीभर पसरला.`,
      (c) =>
        `सुमनआजी ओसरीवर बसून सुपातील तांदूळ निवडता निवडता हळूच म्हणाल्या, “गावाला गैरसमज लक्षात ठेवायला वर्षे लागतात, पण खरेपणाचा प्रकाश एकदा पडला की सगळी मने पुन्हा स्वच्छ होतात.” ${c.weatherPhase}, त्यांच्या शब्दांत कोकणच्या मातीचा शांत अनुभव जाणवत होता.`,
    ],
  },

  hi: {
    part2Chapters: [
      {
        title: 'नवंबर की धुंध और पीतल के पुर्जे',
        location: 'नीलघाट की कार्यशाला',
        dateline: '२ नवंबर',
        scenes: [
          [
            'नवंबर के पहले सप्ताह में नदी की ओर से ठंडी सुबह की हवा चलने लगी। देविका ने कार्यशाला की लंबी मेज पर घंटाघर के सभी अतिरिक्त पहिये और पेंच साफ कपड़े पर सजाकर रखे थे। हर पुर्जे के पास उसने पेंसिल से उसका सही माप लिखा था।',
            'रघुनाथ जी ने चश्मे के ऊपर से झाँककर कहा, “तुम्हारे दादा जी भी हर बरसात के बाद ऐसे ही पूरा हिसाब बही में लिखते थे, देविका। समय की देखभाल केवल औजार से नहीं, धैर्य से होती है।”',
            'देविका मुस्कुराई और नई बही के पहले पन्ने पर उस सुबह की तिथि और हवा का रुख साफ अक्षरों में दर्ज किया।',
          ],
        ],
      },
      {
        title: 'दक्षिणी घाट की गहराई',
        location: 'नदी की नाव',
        dateline: '११ नवंबर',
        scenes: [
          [
            'सुबह के शांत जल में कबीर ने लकड़ी की नाव दक्षिणी बांध के पुराने पत्थरों तक ले जाकर रोकी। देविका हाथ में नया नक्शा लेकर गहराई की रस्सी पर बने निशानों को ध्यान से देखती रही। साफ जल के नीचे पुराने फाटक की लोहे की जंजीर की जगह अब स्वच्छ पत्थर दिखाई दे रहे थे।',
            '“अब नावों के लिए यह किनारा पूरी तरह सुरक्षित है,” कबीर ने रस्सी समेटते हुए कहा। “मल्लाहों ने सुबह से ही इसी रास्ते से पार जाना शुरू कर दिया है।”',
            'देविका ने नक्शे पर अंतिम निशान लगाया और ऊपर चमकते घंटाघर के सुनहरे काँटों की ओर देखा।',
          ],
        ],
      },
      {
        title: 'दिल्ली से आया लिफाफा',
        location: 'दादी का आँगन',
        dateline: '१९ नवंबर',
        scenes: [
          [
            'गुरुवार की शाम डाकिया दिल्ली की बड़ी प्रयोगशाला से आया हुआ एक मोटा लिफाफा दे गया। उसमें देविका के वरिष्ठ अधिकारी ने लिखा था कि यदि वह मार्च तक लौटना चाहे तो उसका पद सुरक्षित रहेगा।',
            'दादी ने तुलसी के चौरे के पास दिया रखते हुए कहा, “जल्दबाजी मत कर बेटी। जहाँ तेरे मन को चैन मिले और तेरे हुनर से लोगों का भला हो, वही रास्ता चुनना।”',
            'देविका आँगन की सीढ़ी पर बैठकर नदी की शांत धारा सुनती रही। अब इस कस्बे की हवा में उसे कोई बोझ महसूस नहीं होता था।',
          ],
        ],
      },
      {
        title: 'दिसंबर का कोहरा और घंटाघर की गूँज',
        location: 'नीलघाट घंटाघर',
        dateline: '२१ दिसंबर',
        scenes: [
          [
            'साल के सबसे छोटे दिन दोपहर बाद ही नदी से इतना घना कोहरा उठा कि सामने वाला किनारा आँखों से ओझल हो गया। ऊपर मीनार में देविका और रघुनाथ जी ने लंगर और घंटे के हथौड़े पर ताजा तेल लगाया।',
            'जैसे ही शाम के पाँच बजे, काँसे के घंटे की पाँच गहरी आवाजें कोहरे को चीरती हुई दूर तक गूँज गईं। नदी के बीच से एक नौका ने उत्तर में अपनी घंटी दो बार बजाई।',
            'रघुनाथ जी ने धीमे स्वर में कहा, “कोहरे में रास्ता भटके नाविक के लिए आज भी पुराने घंटे की आवाज सबसे सच्चा सहारा है।”',
          ],
        ],
      },
      {
        title: 'नया शिष्य और पुरानी मेज',
        location: 'घाट की कार्यशाला',
        dateline: '१६ जनवरी',
        scenes: [
          [
            'जनवरी में कस्बे के स्कूल का होनहार छात्र रोहन रोज शाम कार्यशाला में आकर घड़ियों के छोटे-बड़े दाँतों को समझना सीखने लगा। पहले कुछ दिन रघुनाथ जी चुपचाप उसे देखते रहे, फिर एक दिन उन्होंने अपना पुराना आवर्धक लेंस उसके सामने रख दिया।',
            'पिता को नई पीढ़ी के साथ धैर्य से हुनर बाँटते देखकर देविका ने अनुभव किया कि सच्ची परंपरा बंद संदूक में नहीं, खुले हाथों में सुरक्षित रहती है।',
          ],
        ],
      },
      {
        title: 'बसंत की सुबह और खुला आकाश',
        location: 'नीलघाट का दक्षिणी किनारा',
        dateline: '२२ मार्च',
        scenes: [
          [
            'मार्च के अंत में जब नदी का जलस्तर शांत होकर चमकने लगा, तब कस्बे के लोग नए सिरे से सजे घंटाघर के नीचे एकत्र हुए। देविका ने दो सप्ताह पहले ही दिल्ली को विनम्र उत्तर भेज दिया था कि वह अब नीलघाट की कार्यशाला को आगे बढ़ाएगी।',
            'दोपहर के ठीक बारह बजे काँसे के बारह स्पष्ट स्वर नदी की लहरों पर तैरते चले गए—स्थिर, सच्चे और अतीत की हर धुंध से मुक्त।',
          ],
        ],
      },
    ],
    sceneSubheadings: [
      'घाट पर सुबह का उजाला',
      'कार्यशाला में पीतल की झंकार',
      'पुरानी बही के पन्ने',
      'नदी किनारे का संवाद',
      'आँगन में चाय और स्मृतियाँ',
      'मीनार की सीढ़ियों पर',
      'लहरों का शांत हिसाब',
      'संध्या की मंद रोशनी में',
    ],
    timePhases: [
      'भोर के पहले उजाले में',
      'सुबह की हल्की धूप में',
      'दोपहर के शांत पहर में',
      'संध्या के लाल आकाश के नीचे',
      'कार्यशाला की पीली रोशनी में',
      'रात को घाट शांत होने के बाद',
    ],
    weatherPhases: [
      'नदी से हल्का सफेद कोहरा उठ रहा था',
      'शीतल पूर्वी हवा लहरों को छूकर बह रही थी',
      'स्वच्छ धूप पुराने पत्थरों पर चमक रही थी',
      'हल्की फुहार खिड़की के काँच पर टपक रही थी',
      'आकाश के पार पंछियों की कतार लौट रही थी',
      'बादलों के बीच से सुनहरी किरणें झर रही थीं',
    ],
    motifs: [
      'पीतल का मुख्य चक्र',
      '१९७४ की पुरानी जल-बही',
      'नीलघाट का अष्टकोणीय घंटाघर',
      'पिता का नीला पत्र',
      'काँसे का बड़ा घंटा',
      'लकड़ी के बक्से के बारीक औजार',
    ],
    openings: [
      (c) => `${c.location} के पास ${c.timePhase}, जब ${c.weatherPhase}, देविका पत्थर की मुँडेर पर हाथ रखकर नदी की धारा देखती रही।`,
      (c) => `${c.location} की पुरानी कार्यशाला में ${c.timePhase} देवदार की छीलन और शुद्ध तेल की सोंधी गंध फैली हुई थी।`,
      (c) => `घाट की भीगी सीढ़ियों पर कबीर ने ${c.timePhase} गहराई मापने की रस्सी सलीके से समेटकर रखी।`,
      (c) => `आँगन की बरामदे से दादी ने ${c.timePhase} नदी पार से आती नौका की धीमी घंटी सुनी।`,
      (c) => `${c.location} की संकरी सीढ़ियाँ चढ़ते समय देविका के हाथों में सूती कपड़े में लिपटा ${c.motif} था।`,
      (c) => `${c.dateline} के दिन घाट से बँधी सभी नावें ${c.timePhase} शांत जल पर धीरे-धीरे हिल रही थीं।`,
    ],
    middles: [
      (c) => `“पूर्वी हवा चलने पर हर माप दो बार देखना चाहिए, देविका,” रघुनाथ जी ने ${c.motif} की जाँच करते हुए शांत स्वर में कहा।`,
      (c) => `कबीर ने नया नक्शा लकड़ी की मेज पर फैलाया और दक्षिणी बांध के स्वच्छ पत्थरों के पास पेंसिल से निशान बनाया।`,
      (c) => `देविका ने आवर्धक लेंस लगाकर पीतल के दाँते की हल्की खुरदराहट को तीन सधे हुए स्पर्शों से बिल्कुल चिकना कर दिया।`,
      (c) => `“कस्बा अफवाहें बरसों याद रखता है, पर सच्ची बात साफ स्याही में लिखी हो तो सबके मन हल्के हो जाते हैं,” दादी ने चाय परोसते हुए कहा।`,
      (c) => `दोनों ने ${c.dateline} की बही मिलाई और जलस्तर के साथ लोलक की सटीक चाल का हिसाब पूरा किया।`,
      (c) => `रोहन ने उत्सुकता से देखा कि रघुनाथ जी किस धैर्य के साथ पीतल की अंगूठी को खराद पर बिल्कुल सीधा बैठाते हैं।`,
    ],
    closings: [
      (c) => `नीचे घाट पर जाल सँवारते मल्लाहों ने ऊपर चमकते डायल को देखकर स्नेह से हाथ उठाकर अभिवादन किया।`,
      (c) => `कुछ पल कमरे में कोई नहीं बोला, क्योंकि लोलक की सधी हुई टिक-टिक ही पूरे नीलघाट का सबसे शांत उत्तर थी।`,
      (c) => `${c.weatherPhase}, और देविका ने पुरानी बही बंद करते हुए अनुभव किया कि अतीत का बोझ आखिरकार उतर गया है।`,
      (c) => `${c.dateline} के हाशिये पर उसने आने वाली पीढ़ी के लिए स्पष्ट और ईमानदार विवरण दर्ज कर दिया।`,
      (c) => `${c.motif} के अपनी जगह लौटते ही यह कार्यशाला केवल काम का कमरा नहीं, बल्कि अपना सच्चा घर बन गई थी।`,
      (c) => `रघुनाथ जी ने सूती कपड़े से हाथ पोंछे और उनके चेहरे पर एक संतुष्ट कारीगर की शांत मुस्कान फैल गई।`,
    ],
    paragraphs: [
      (c) =>
        `${c.location} के पास ${c.timePhase}, जब ${c.weatherPhase}, देविका कुछ पल ठहरकर नदी की धीमी धारा को देखती रही। उसके मन में बार-बार ${c.motif} का शांत चित्र उभरता रहा और हर छोटा विवरण अतीत की उलझनों को सुलझाता चला गया।`,
      (c) =>
        `कार्यशाला की मेज पर रघुनाथ जी ने चिमटी नीचे रखी और पीतल के पेंच पर तेल की एक बूँद टपकाई। “देविका, जल्दबाजी में कसा गया पेंच पहली ही बरसात में ढीला पड़ जाता है,” उन्होंने शांत स्वर में कहा। “असली कारीगरी वही है जो बिना शोर किए वर्षों तक सही समय दे।”`,
      (c) =>
        `कबीर ${c.timePhase} हाथ में नया नक्शा और नोटबुक लिए सीढ़ियाँ चढ़कर आया। दोनों ने लकड़ी की मेज पर पुराने और नए माप मिलाए, जबकि पास की अँगीठी पर अदरक वाली चाय की भाप उठती रही।`,
      (c) =>
        `दादी आँगन की चारपाई पर बैठकर शांत भाव से बोलीं, “कस्बा गलती को दशकों तक याद रखता है, पर सच्चाई जब साफ शब्दों में सामने आ जाए तो पुराने घाव भी भरने लगते हैं।” उस पल ${c.weatherPhase}, और उनकी आवाज में गहरी शांति थी।`,
    ],
  },

  fr: {
    part2Chapters: [
      {
        title: 'La Sonnerie de Novembre',
        location: 'L’Atelier du Quai',
        dateline: '2 novembre',
        scenes: [
          [
            'Novembre arriva avec un vent sec du nord-est qui faisait vibrer les ardoises au-dessus de l’établi. Élise avait aligné sur un linge huilé tous les pignons de la sonnerie, chacun accompagné d’une fiche notée au crayon fin. Henri Moreau l’observait en silence, sa tasse de café noir entre les mains.',
            '« Ce pignon porte encore une marque de l’hiver soixante-et-onze, » murmura-t-il en rajustant ses lunettes. « On l’avait limé à la lanterne pendant la grande gelée. »',
            '« Nous allons le polir avec soin avant décembre, » répondit Élise avec douceur, « et inscrire chaque cote dans le nouveau registre du port. »',
          ],
        ],
      },
      {
        title: 'Les Sondages du Chenal Sud',
        location: 'La Vedette Hydrographique',
        dateline: '11 novembre',
        scenes: [
          [
            'À l’étale du matin, Julien guida la vedette bleue le long du seuil de granit. Élise notait chaque profondeur sur la carte officielle pendant que l’eau verte découvrait les pierres propres de l’ancienne écluse.',
            '« Six mètres vingt au coin est, » lança Julien en remontant la ligne de sonde. « Les chalutiers peuvent de nouveau emprunter la passe sud dès l’aube. »',
          ],
        ],
      },
      {
        title: 'Une Lettre de Genève',
        location: 'Rue des Salines',
        dateline: '19 novembre',
        scenes: [
          [
            'Une enveloppe crème timbrée de Suisse attendait sur la table de Marguerite. L’atelier de Genève gardait la place d’Élise ouverte jusqu’au printemps si elle souhaitait revenir auprès du lac.',
            '« Une belle marque d’estime, » dit Marguerite en versant le thé. « Et surtout, elle te laisse le temps d’écouter ton propre cœur. »',
          ],
        ],
      },
      {
        title: 'La Brume du Solstice',
        location: 'Le Beffroi du Port',
        dateline: '21 décembre',
        scenes: [
          [
            'Au jour le plus court de l’année, un brouillard blanc enveloppa la jetée dès trois heures. Dans la chambre haute, Élise et Henri vérifièrent la tension des poids pendant que Julien écoutait le timbre de la cloche depuis le quai.',
            'À quatre heures précises, quatre notes claires traversèrent la brume, et un chalutier au large répondit de deux coups de corne reconnaissants.',
          ],
        ],
      },
      {
        title: 'L’Établi de l’Apprentie',
        location: 'Port-Saint-Malo',
        dateline: '16 janvier',
        scenes: [
          [
            'Au cœur de janvier, une jeune fille du port nommée Camille commença à venir chaque soir après ses cours pour apprendre à tailler une bague de bronze au tour. Henri grogna deux jours avant de déposer sans un mot sa meilleure loupe devant son tabouret.',
          ],
        ],
      },
      {
        title: 'Grande Marée de Printemps',
        location: 'La Jetée Sud',
        dateline: '22 mars',
        scenes: [
          [
            'Lorsque la grande marée de mars monta sans encombre contre les vannes restaurées, Élise avait déjà envoyé sa réponse courtoise à Genève. À midi juste, douze coups limpides roulèrent sur les vagues vertes de Port-Saint-Malo, libres enfin des ombres du passé.',
          ],
        ],
      },
    ],
    sceneSubheadings: [
      'Matin sur la Jetée',
      'Autour de l’Établi',
      'Pages du Registre Ancien',
      'Paroles au Bord de l’Eau',
      'Thé Rue des Salines',
      'Sous la Voûte du Beffroi',
      'Le Retour du Jusant',
      'Veillée d’Hiver',
    ],
    timePhases: [
      'aux premières lueurs de l’aube',
      'dans la clarté fraîche du matin',
      'à l’heure calme de la basse mer',
      'quand le crépuscule teintait les ardoises',
      'sous la lampe ambrée de l’atelier',
      'lorsque le port s’apaisait après neuf heures',
    ],
    weatherPhases: [
      'une brume salée glissant contre les pierres du môle',
      'un vent vif soulevant des crêtes blanches au large',
      'un pâle soleil réchauffant les toits humides',
      'une pluie fine battant doucement contre la lucarne',
      'un air clair portant le cri des mouettes sur tout le bassin',
      'de grands nuages gris dérivant vers le cap',
    ],
    motifs: [
      'le cliquet de laiton poli',
      'le carnet de marées de 1954',
      'la tour octogonale du port',
      'la lettre bleue jamais postée',
      'la grande cloche de bronze',
      'le coffret d’outils de Genève',
    ],
    openings: [
      (c) => `Près de ${c.location}, ${c.timePhase}, Élise observa ${c.weatherPhase} tandis que l’eau verte battait lentement les marches de granit.`,
      (c) => `Dans l’atelier de ${c.location}, ${c.timePhase}, l’odeur du cèdre et de l’huile fine accueillit Henri Moreau dès qu’il alluma la lampe.`,
      (c) => `Au pied du môle, Julien lova sa ligne de sonde humide ${c.timePhase} en guettant le retour du calme sur la passe sud.`,
      (c) => `Depuis sa fenêtre de la rue des Salines, Marguerite écoutait ${c.timePhase} le grincement lointain des drisses dans le bassin.`,
      (c) => `En gravissant les marches usées vers ${c.location}, Élise serrait dans un linge propre ${c.motif}.`,
      (c) => `En ce ${c.dateline}, les barques amarrées le long du quai se balançaient doucement ${c.timePhase}.`,
    ],
    middles: [
      (c) => `« On mesure toujours deux fois quand le vent tourne à l’est, » rappela Henri en contrôlant le jeu de ${c.motif} avec sa jauge de laiton.`,
      (c) => `Julien déplia la carte hydrographique sur la table de pin et suivit du pouce le seuil nettoyé par le courant d’automne.`,
      (c) => `Élise ajusta sa loupe, adoucit l’épaulement du pignon en trois gestes précis de pierre fine, puis vérifia l’engrènement du bout des doigts.`,
      (c) => `« Un port retient longtemps les rumeurs, mais l’encre honnête finit toujours par apaiser les esprits, » murmura Marguerite en servant le thé.`,
      (c) => `Ils comparèrent les relevés du ${c.dateline}, rapprochant la baisse du baromètre de la marche impeccable du balancier.`,
      (c) => `Camille se pencha depuis son tabouret pour observer comment Henri centrait une bague de bronze sans la moindre vibration.`,
    ],
    closings: [
      (c) => `Sur la jetée, les pêcheurs levant les yeux vers le cadran éclairé adressèrent un salut discret à la fenêtre de l’atelier.`,
      (c) => `Personne ne rompit le silence, car le battement régulier de l’échappement disait tout ce qu’il fallait entendre.`,
      (c) => `Tandis que passait ${c.weatherPhase}, Élise referma le cahier avec le sentiment que le passé reposait enfin à sa juste place.`,
      (c) => `Dans la marge du ${c.dateline}, elle laissa une note claire destinée à celui qui monterait ici trente hivers plus tard.`,
      (c) => `Avec ${c.motif} de nouveau bien ajusté, l’atelier ressemblait moins à un refuge qu’à une maison véritable.`,
      (c) => `Henri essuya ses mains sur un chiffon de lin et esquissa le sourire paisible d’un artisan qui ne travaillait plus seul.`,
    ],
    paragraphs: [
      (c) =>
        `Près de ${c.location}, ${c.timePhase}, Élise s’arrêta devant ${c.weatherPhase} pour écouter le ressac régulier contre les marches de granit. Chaque détail lié à ${c.motif} lui rappelait que la précision d’un mécanisme ressemble souvent à la patience d’une famille qui réapprend à se parler.`,
      (c) =>
        `Dans l’atelier qui sentait le cèdre et l’huile fine, Henri Moreau ajusta sa loupe et examina le bord d’une roue dentée. « On ne triche jamais avec le sel marin, Élise, » dit-il d’une voix posée où perçait une tendresse retenue. « Ce qui est ajusté honnêtement traverse les hivers sans faiblir. »`,
      (c) =>
        `Julien arriva ${c.timePhase}, son ciré plié sur le bras et un rouleau de cartes hydrographiques sous le coude. Ils étalèrent les relevés sur la table de pin, comparant la cote du vieux seuil avec la bouée rouge du chenal tandis que la bouilloire chantait doucement.`,
      (c) =>
        `Dans sa maison de la rue des Salines, Marguerite posa sa tasse de porcelaine avec une assurance calme. « Un port retient longtemps les rumeurs, mais une vérité écrite à l’encre franche finit toujours par alléger les cœurs, » confia-t-elle tandis que passait ${c.weatherPhase}.`,
    ],
  },

  de: {
    part2Chapters: [
      {
        title: 'Das Schlagwerk im November',
        location: 'Die Werkstatt am Slip',
        dateline: '2. November',
        scenes: [
          [
            'Der November brachte einen trockenen Nordostwind, der über die Schieferdächer von Nebelkai strich. Hannah hatte sämtliche Zahnräder des Schlagwerks sauber geordnet auf geöltem Leinen ausgebreitet und jedes Maß mit Bleistift vermerkt. Friedrich Becker stand mit einer Tasse Kaffee neben ihr und betrachtete ruhig ihre präzise Arbeit.',
            '„Dieses Triebrad trägt noch eine Kerbe aus dem strengen Winter einundsiebzig,“ murmelte er nachdenklich. „Damals feilte ich im Laternenlicht bei zwölf Grad Minus.“',
            '„Diesmal läppen wir jede Flanke sauber nach,“ entgegnete Hannah lächelnd, „und tragen alle Maße ins neue Hafenbuch ein.“',
          ],
        ],
      },
      {
        title: 'Lotungen an der Südschwelle',
        location: 'Das Vermessungsboot',
        dateline: '11. November',
        scenes: [
          [
            'Bei Stauwasser steuerte Lukas das blaue Holzboot dicht an die alten Granitsteine der Südschleuse. Hannah trug jede gemessene Tiefe sorgfältig in die Seekarte des Gemeinderats ein, während unter dem klaren Wasser die gereinigte Schwelle lag.',
            '„Sechs Meter zwanzig am Ostpfeiler,“ rief Lukas und holte die Hanfleine ein. „Die Kutter können im Morgengrauen wieder sicher einlaufen.“',
          ],
        ],
      },
      {
        title: 'Post aus Genf',
        location: 'Salzwiesenweg',
        dateline: '19. November',
        scenes: [
          [
            'Ein cremefarbener Brief aus der Schweiz lag neben der Teekanne, als Hannah ihre Tante Martha besuchte. Ihr Genfer Meister hielt ihr die Werkbank am See noch bis zum Frühjahr offen.',
            'Martha lauschte ruhig dem Rascheln des Papiers. „Ein großzügiges Angebot,“ sagte sie leise. „Und es drängt dich nicht, eine übereilte Antwort zu geben.“',
          ],
        ],
      },
      {
        title: 'Der Nebel zur Sonnenwende',
        location: 'Der Uhrturm',
        dateline: '21. Dezember',
        scenes: [
          [
            'Am kürzesten Tag des Jahres kroch dichter Seenebel schon am Nachmittag über die Mole. Oben im Turm prüften Hannah und Friedrich die Gewichtsseile, während Lukas unten am Kai auf den Klang der Glocke wartete.',
            'Um vier Uhr trugen vier klare Bronzeschläge weit hinaus aufs Wasser, und ein einlaufender Kutter antwortete mit zwei dankbaren Tönen seines Nebelhorns.',
          ],
        ],
      },
      {
        title: 'Der Platz am zweiten Schraubstock',
        location: 'Nebelkai',
        dateline: '16. Januar',
        scenes: [
          [
            'Mitte Januar begann die sechzehnjährige Fischerstochter Clara nach der Schule in der Werkstatt vorbeizuschauen, um das Drehen feiner Messingbuchsen zu lernen. Friedrich brummte zwei Tage lang, legte ihr aber am dritten schweigend seine eigene Uhrmacherlupe bereit.',
          ],
        ],
      },
      {
        title: 'Frühlingsflut und klares Wasser',
        location: 'Die Südmole',
        dateline: '22. März',
        scenes: [
          [
            'Als die Märzflut ruhig an den frisch geschmierten Schleusentoren stand, hatte Hannah ihre freundliche Absage längst nach Genf geschickt. Punkt zwölf Uhr hallten zwölf helle Glockenschläge über das grüne Wasser von Nebelkai—ruhig, verlässlich und endlich frei von alten Schatten.',
          ],
        ],
      },
    ],
    sceneSubheadings: [
      'Morgenlicht an der Mole',
      'An der Uhrmacherbank',
      'Notizen aus dem Gezeitenbuch',
      'Gespräche am Wasser',
      'Tee am Salzwiesenweg',
      'Oben in der Glockenstube',
      'Wenn die Tide kippt',
      'Stille Abendstunden',
    ],
    timePhases: [
      'im ersten Morgenlicht',
      'in der klaren Vormittagsluft',
      'zur stillen Stunde des Stauwassers',
      'als die Dämmerung über den Kai sank',
      'im warmen Schein der Werkstattlampe',
      'nachdem der Hafen am Abend zur Ruhe kam',
    ],
    weatherPhases: [
      'während salziger Nebel an der äußeren Mole entlangzog',
      'während ein frischer Ostwind weiße Schaumkronen über die Untiefen trieb',
      'während blasse Sonne auf den nassen Schieferdächern glänzte',
      'während feiner Regen leise gegen das Dachfenster klopfte',
      'während klare Winterluft jeden Möwenruf weit über das Becken trug',
      'während graue Wolken langsam Richtung Landspitze zogen',
    ],
    motifs: [
      'die polierte Sperrklinke aus Messing',
      'das ledergebundene Gezeitenbuch von 1954',
      'der achteckige Kalksteinturm',
      'der nie abgeschickte blaue Brief',
      'die schwere Bronzeglocke im Gebälk',
      'der Werkzeugkasten aus Genf',
    ],
    openings: [
      (c) => `Unten bei ${c.location}, ${c.timePhase}, stand Hannah ruhig am Granitrand, ${c.weatherPhase}, und beobachtete den ruhigen Wechsel der Strömung.`,
      (c) => `In der Holzwerkstatt nahe ${c.location} roch es ${c.timePhase} nach Zedernspänen, warmem Leinöl und frischem Kaffee.`,
      (c) => `Auf den feuchten Stufen der Mole rollte Lukas ${c.timePhase} seine Lotleine zusammen und prüfte den Stand der roten Fahrwassertonne.`,
      (c) => `Am schmalen Fenster im Salzwiesenweg lauschte Tante Martha ${c.timePhase} dem leisen Klirren der Fallen im Hafenbecken.`,
      (c) => `Auf den abgetretenen Steinstufen hinauf zu ${c.location} trug Hannah ein geöltes Leinentuch mit ${c.motif}.`,
      (c) => `An diesem ${c.dateline} lagen die Kutter entlang des Kais ${c.timePhase} still an ihren Hanfleinen.`,
    ],
    middles: [
      (c) => `„Bei Ostwind misst man zweimal,“ erinnerte Friedrich Becker sie leise und prüfte ${c.motif} sorgfältig mit der Fühlerlehre.`,
      (c) => `Lukas breitete die aktuelle Seekarte auf dem Kieferntisch aus und zeigte auf die freigespülte Steinschwelle der alten Schleuse.`,
      (c) => `Hannah setzte ihre Uhrmacherlupe an, zog den feinen Grat am Triebrad mit drei ruhigen Strichen ab und prüfte das Spiel zwischen den Fingern.`,
      (c) => `„Ein Hafen merkt sich Gerüchte jahrzehntelang, doch eine redliche Aufzeichnung schafft Frieden,“ sagte Martha, während sie Tee einschenkte.`,
      (c) => `Gemeinsam verglichen sie die Werte vom ${c.dateline} und glichen den Luftdruck mit dem gleichmäßigen Gang des Pendels ab.`,
      (c) => `Clara beugte sich auf ihrem Hocker vor und beobachtete genau, wie Friedrich eine Bronzebuchse ohne jedes Rattern zentrierte.`,
    ],
    closings: [
      (c) => `Unten am Kai hoben die Fischer beim Netzflicken still die Hand zum beleuchteten Zifferblatt und zum Fenster der Werkstatt.`,
      (c) => `Keiner beeilte sich, das Schweigen zu brechen, denn das ruhige Ticken der Hemmung sagte bereits alles Nötige.`,
      (c) => `Noch ${c.weatherPhase}, schloss Hannah das Lederbuch mit dem Gefühl, dass die Vergangenheit endlich an ihrem rechten Platz ruhte.`,
      (c) => `Am Rand neben dem ${c.dateline} hinterließ sie eine klare Notiz für jeden, der Jahrzehnte später diese Stufen hinaufsteigen würde.`,
      (c) => `Mit ${c.motif} wieder fest an seinem Ort fühlte sich die Werkstatt nicht länger wie ein Rückzugsort an, sondern wie ein Zuhause.`,
      (c) => `Friedrich wischte sich die Hände an einem Leinentuch ab und lächelte still—ein Handwerker, der nicht mehr allein arbeitete.`,
    ],
    paragraphs: [
      (c) =>
        `Unten bei ${c.location}, ${c.timePhase}, blieb Hannah kurz stehen, ${c.weatherPhase}, und lauschte dem gleichmäßigen Plätschern an den Granitstufen. Immer wieder kreisten ihre Gedanken um ${c.motif}, bis sich jedes kleine Zahnrad und jede alte Erinnerung zu einem ruhigen Ganzen fügten.`,
      (c) =>
        `In der Werkstatt richtete Friedrich Becker seine Arbeitslampe aus und legte zwei frisch abgezogene Feilen neben das Messingtablett. „Bei Ostwind misst man zweimal, Hannah,“ sagte er mit jenem trockenen Ernst, hinter dem dreißig Jahre stille Zuneigung lagen. „Salzluft verzeiht keine halbe Arbeit.“`,
      (c) =>
        `Lukas kam ${c.timePhase} mit zusammengerolltem Ölzeug und frischen Lotungsblättern unter dem Arm herein. Gemeinsam breiteten sie die Seekarte auf dem gescheuerten Kieferntisch aus und verglichen die Tiefenwerte am Schleusensill, während auf dem Herd der Wasserkessel summte.`,
      (c) =>
        `Im Salzwiesenweg hielt Tante Martha ihre Porzellantasse sicher zwischen beiden Händen. „Ein kleiner Hafen vergisst einen Verdacht nur langsam, aber eine ehrliche Niederschrift trägt über Jahrzehnte,“ sagte sie sanft, ${c.weatherPhase}.`,
    ],
  },

  es: {
    part2Chapters: [
      {
        title: 'La Sonería de Noviembre',
        location: 'El Taller del Muelle',
        dateline: '2 de noviembre',
        scenes: [
          [
            'Noviembre llegó con un viento seco del nordeste que hacía crujir las tejas sobre el banco de trabajo. Sofía había dispuesto los piñones de la sonería sobre un paño aceitado, cada uno acompañado de su medida escrita a lápiz. Esteban Navarro la observaba en silencio con una taza de café negro en la mano.',
            '«Ese diente aún guarda una pequeña muesca del invierno del setenta y uno,» comentó por fin sin perder la calma. «Lo limé a la luz de un farol mientras helaba en el espigón.»',
            '«Hoy lo dejaremos pulido antes de que lleguen las lluvias,» respondió Sofía sonriendo, «y anotaremos cada ajuste en el nuevo libro del puerto.»',
          ],
        ],
      },
      {
        title: 'Sondeos en el Canal Sur',
        location: 'La Lancha de Sondeo',
        dateline: '11 de noviembre',
        scenes: [
          [
            'En la calma de la pleamar, Diego gobernó la lancha azul junto a las piedras antiguas de la esclusa. Sofía iba anotando las sondas sobre la carta oficial mientras el agua verde dejaba ver el umbral limpio de fango.',
            '«Seis metros veinte en la esquina este,» anunció Diego recogiendo el cabo. «Las barcas ya vuelven a salir por el paso sur antes del alba.»',
          ],
        ],
      },
      {
        title: 'Una Carta desde Ginebra',
        location: 'Calle de las Salinas',
        dateline: '19 de noviembre',
        scenes: [
          [
            'Un sobre de papel crema con sellos suizos aguardaba junto a la tetera cuando Sofía visitó a doña Carmen. El maestro relojero de Ginebra mantenía abierto su puesto hasta el final de marzo.',
            '«Es una carta noble,» murmuró doña Carmen mientras servía el té. «No te obliga a decidir con prisa, sino con claridad.»',
          ],
        ],
      },
      {
        title: 'La Niebla del Solsticio',
        location: 'La Torre del Reloj',
        dateline: '21 de diciembre',
        scenes: [
          [
            'En la tarde más corta del año una niebla espesa cubrió el espigón antes de las tres. Arriba en el campanario, Sofía y Esteban revisaron los cables de las pesas mientras Diego comprobaba el alcance del bronce desde los escalones de piedra.',
            'Al dar las cuatro, cuatro campanadas limpias cruzaron la niebla y una embarcación respondió mar adentro con dos breves toques de bocina.',
          ],
        ],
      },
      {
        title: 'El Segundo Banco del Taller',
        location: 'Puerto de la Bruma',
        dateline: '16 de enero',
        scenes: [
          [
            'A mediados de enero, una joven del puerto llamada Lucía empezó a acercarse cada tarde para aprender a tornear casquillos de bronce. Esteban refunfuñó dos días, pero al tercero dejó en silencio su lupa de repuesto junto al taburete de la muchacha.',
          ],
        ],
      },
      {
        title: 'Marea Viva de Primavera',
        location: 'El Espigón Sur',
        dateline: '22 de marzo',
        scenes: [
          [
            'Cuando la marea equinoccial subió con fuerza en marzo, las compuertas restauradas resistieron sin un solo crujido. Sofía ya había enviado su respuesta agradecida a Ginebra; a mediodía, doce notas claras rodaron sobre las aguas verdes de Puerto de la Bruma.',
          ],
        ],
      },
    ],
    sceneSubheadings: [
      'Amanecer en el Muelle',
      'Junto al Banco del Relojero',
      'Páginas del Cuaderno de Mareas',
      'Voces en el Espigón',
      'Té en la Calle de las Salinas',
      'Luz de Farol en el Campanario',
      'El Cambio de la Marea',
      'Horas Serenas de la Noche',
    ],
    timePhases: [
      'al despuntar el alba',
      'bajo la luz clara de media mañana',
      'en la calma de la bajamar',
      'cuando el crepúsculo caía sobre el muelle',
      'bajo la lámpara ámbar del taller',
      'mientras el puerto descansaba pasada la medianoche',
    ],
    weatherPhases: [
      'con una bruma salina rozando los bloques del espigón',
      'con un viento fresco levantando espuma sobre los bajíos',
      'con un sol pálido secando los tejados de pizarra',
      'con una llovizna fina golpeando suavemente la ventana',
      'con un aire limpio que traía el canto de las gaviotas',
      'con nubes grises deslizándose despacio hacia el cabo',
    ],
    motifs: [
      'el trinquete de latón bruñido',
      'el cuaderno de mareas de 1954',
      'la torre octogonal de piedra caliza',
      'la carta azul nunca enviada',
      'la gran campana de bronce',
      'la caja de herramientas de Ginebra',
    ],
    openings: [
      (c) => `Junto a ${c.location}, ${c.timePhase}, Sofía miró el agua cambiar de tono ${c.weatherPhase} mientras el oleaje golpeaba suavemente el granito.`,
      (c) => `En el taller cercano a ${c.location}, ${c.timePhase}, el aroma a cedro y aceite tibio envolvió la mesa al encender Esteban la lámpara.`,
      (c) => `En los peldaños húmedos del muelle, Diego adujó la línea de sondeo ${c.timePhase} observando la boya roja del canal.`,
      (c) => `Desde la ventana de la calle de las Salinas, doña Carmen escuchaba ${c.timePhase} el crujido lejano de las amarras en la dársena.`,
      (c) => `Al subir los escalones gastados hacia ${c.location}, Sofía llevaba envuelto en lino aceitado ${c.motif}.`,
      (c) => `Aquel ${c.dateline}, las barcas amarradas junto al espigón descansaban serenas ${c.timePhase}.`,
    ],
    middles: [
      (c) => `«Cuando sopla del este se mide dos veces,» recordó Esteban revisando con calma ${c.motif} antes de apoyarlo en la bandeja.`,
      (c) => `Diego extendió la carta hidrográfica sobre el pino limpio y señaló el umbral despejado por las corrientes otoñales.`,
      (c) => `Sofía ajustó la lupa, pulió la mínima rebaba del piñón con tres pasadas firmes y comprobó el encaje con la yema del pulgar.`,
      (c) => `«Un pueblo recuerda las sospechas durante décadas, pero un registro limpio devuelve la serenidad,» dijo doña Carmen sirviendo el té.`,
      (c) => `Repasaron los datos del ${c.dateline}, cotejando la presión atmosférica con la marcha constante del péndulo.`,
      (c) => `Lucía se inclinó desde su banqueta para aprender cómo Esteban centraba un casquillo de bronce sin vibración alguna.`,
    ],
    closings: [
      (c) => `En el muelle, los pescadores levantaron una mano cordial hacia la esfera encendida y la ventana iluminada del taller.`,
      (c) => `Ninguno rompió el silencio, pues el compás pausado del escape expresaba mejor que las palabras la calma recobrada.`,
      (c) => `Mientras seguía ${c.weatherPhase}, Sofía cerró el cuaderno con la certeza de que la historia quedaba por fin en paz.`,
      (c) => `En el margen del ${c.dateline} dejó escrita una nota clara para quien subiera a la torre treinta inviernos después.`,
      (c) => `Con ${c.motif} nuevamente en su sitio, el taller dejó de parecer un refugio y volvió a sentirse como un verdadero hogar.`,
      (c) => `Esteban se limpió las manos en un paño de lino y sonrió con la quietud de un maestro que ya no trabajaba solo.`,
    ],
    paragraphs: [
      (c) =>
        `Cerca de ${c.location}, ${c.timePhase}, Sofía se detuvo ${c.weatherPhase} y escuchó el vaivén pausado del agua contra los peldaños de granito. Cada pensamiento sobre ${c.motif} le recordaba que reparar un reloj antiguo exige la misma paciencia que sanar un silencio familiar.`,
      (c) =>
        `Dentro del taller que olía a cedro y aceite fino, Esteban Navarro ajustó la lámpara y colocó dos limas recién afiladas junto a las ruedas de latón. «Cuando sopla del este se mide dos veces, Sofía,» le dijo con sereno afecto. «La sal del mar descubre cualquier atajo que un artesano intente ocultar.»`,
      (c) =>
        `Diego llegó ${c.timePhase} con el chubasquero doblado al brazo y un rollo nuevo de planos hidrográficos. Extendieron el papel sobre la mesa de pino y repasaron las profundidades del canal sur mientras el agua hervía despacio en la tetera.`,
      (c) =>
        `En la calle de las Salinas, doña Carmen sostuvo su taza de porcelana con pulso firme. «Un pueblo guarda durante años el rencor, pero la verdad escrita con buena tinta acaba devolviendo la paz a todos,» dijo con voz serena, ${c.weatherPhase}.`,
    ],
  },

  ja: {
    part2Chapters: [
      {
        title: '十一月の打鐘歯車',
        location: '船着場の工房',
        dateline: '十一月二日',
        scenes: [
          [
            '十一月に入ると、乾いた北東の風が工房の屋根瓦を鳴らすようになった。美咲は油布の上に時打ち装置の歯車を順番に並べ、それぞれの摩耗寸法を鉛筆で書き留めていた。健一は熱い番茶の湯呑みを手にしたまま、静かに娘の手元を見守っていた。',
            '「その三番車は、昭和四十六年の厳冬に小さな傷がついたままだったんだ」と健一が眼鏡越しに言った。「港が凍りそうな夜に、手探りでヤスリを当てたのを覚えているよ」',
            '「冬が来る前にきれいに仕上げ直しましょう」と美咲は微笑んだ。「これからは新しい整備帳にすべて記録して、次の番人が迷わないようにしたいの」',
          ],
        ],
      },
      {
        title: '南水路の深浅測量',
        location: '測量船の上',
        dateline: '十一月十一日',
        scenes: [
          [
            '朝の凪の時間に、悠真は青い木造船を南水門の石積み沿いへ進めた。美咲は新しい海図を膝に広げ、測深鉛が引き上げられるたびに数値を丁寧な墨字で書き込んだ。澄んだ緑の海水の底に、古い石敷きがくっきりと見えていた。',
            '「東角で水深六メートル二十」と悠真が綱を巻きながら声を上げた。「もう早朝の漁船も安心して南の水路を通れるよ」',
          ],
        ],
      },
      {
        title: 'ジュネーブからの手紙',
        location: '塩浜通り',
        dateline: '十一月十九日',
        scenes: [
          [
            '木曜日の夕暮れ、千代おばあちゃんの家の食卓にスイス切手の貼られた封筒が届いていた。ジュネーブの師匠は、三月まで美咲の作業台を空けて待っていると温かく書き添えていた。',
            '千代は急須から静かにお茶を注ぎながら微笑んだ。「急がなくていいのよ、美咲。心が一番静かに呼吸できる場所が、あなたの本当の居場所だから」',
          ],
        ],
      },
      {
        title: '冬至の海霧',
        location: '時計台の最上階',
        dateline: '十二月二十一日',
        scenes: [
          [
            '一年で最も昼の短い午後、濃い海霧が三時前から防波堤を包み込んだ。時計台の上階で美咲と健一が錘の鎖を点検するあいだ、悠真は石段の下で鐘の響きを確かめていた。',
            '四時ちょうど、澄んだ四つの鐘の音が白い霧を貫いて港へ広がると、沖合の漁船から感謝の汽笛が二度返ってきた。',
          ],
        ],
      },
      {
        title: '二つ目の作業台',
        location: '潮見港',
        dateline: '一月十六日',
        scenes: [
          [
            '一月の半ばから、港の高校に通う葵という少女が放課後に工房を訪ね、旋盤で真鍮の軸受けを削る手ほどきを受けるようになった。健一は最初の二日こそ黙り込んでいたが、三日目には自分の予備のルーペをそっと彼女の席に置いた。',
          ],
        ],
      },
      {
        title: '春の大潮と穏やかな朝',
        location: '南防波堤',
        dateline: '三月二十二日',
        scenes: [
          [
            '春分の大潮が来た朝、新しく整備された水門は滑らかに閉じ、港の水面を穏やかに守った。美咲は二週間前にジュネーブへ丁重な返事を送っていた。正午ちょうど、十二の澄んだ鐘の音が青い海原へ静かに響き渡った。',
          ],
        ],
      },
    ],
    sceneSubheadings: [
      '桟橋の夜明け',
      '時計職人の作業台',
      '古い潮汐帳の余白',
      '防波堤の語らい',
      '塩浜通りの茶の間',
      '時計台の螺旋階段',
      '潮の満ち引き',
      '静かな夜の灯り',
    ],
    timePhases: [
      '夜明け前の淡い光の中で',
      '澄んだ朝の海風を受けながら',
      '午後の潮止まりのころ',
      '夕暮れが石畳を染めるころ',
      '工房の琥珀色の電灯の下で',
      '港が静まり返った夜の九時過ぎに',
    ],
    weatherPhases: [
      '塩気を含んだ薄い霧が防波堤をかすめるなか',
      '東からの風が沖に白い波頭を立てるなか',
      '柔らかな日差しが濡れた瓦を照らすなか',
      '細い雨が屋根裏のガラスを静かに叩くなか',
      '澄み切った冬の空気がかもめの声を遠くまで運ぶなか',
      '低い灰色の雲が岬の向こうへ流れていくなか',
    ],
    motifs: [
      '磨き上げた真鍮の爪車',
      '昭和二十九年の潮汐帳',
      '八角形の石造り時計台',
      '投函されなかった青い手紙',
      '重厚な青銅の鐘',
      'ジュネーブから持ち帰った工具箱',
    ],
    openings: [
      (c) => `${c.location}のほとりで、${c.timePhase}、美咲は${c.weatherPhase}、潮の色が移ろう水面を見つめていた。`,
      (c) => `${c.location}に近い木造の工房では、${c.timePhase}、杉の削り屑と温かな油の匂いが静かに満ちていた。`,
      (c) => `濡れた石段の上で、悠真は${c.timePhase}、測深用の麻綱を丁寧に巻き取りながら赤い浮標の位置を確かめた。`,
      (c) => `塩浜通りの細い窓辺で、千代おばあちゃんは${c.timePhase}、港の帆綱がかすかに鳴る音に耳を澄ませていた。`,
      (c) => `${c.location}へ続く磨り減った石段を上りながら、美咲は油布に包んだ${c.motif}を大事に抱えていた。`,
      (c) => `${c.dateline}の港では、桟橋に舫われた漁船が${c.timePhase}、穏やかな波に身を任せていた。`,
    ],
    middles: [
      (c) => `「東風が吹く日は二度測るのが決まりだ」と健一は穏やかに言い、${c.motif}の隙間を真鍮ゲージで慎重に確かめた。`,
      (c) => `悠真は新しい海図を木の机に広げ、秋の潮流で砂が洗われた古い水門の石敷きを指先でたどった。`,
      (c) => `美咲はルーペを当て、小さなバリを砥石で三度だけ丁寧に落とし、指先で歯の噛み合いを確かめた。`,
      (c) => `「港の噂は何十年も残るけれど、誠実に記された記録はいつか人の心をほどくのよ」と千代はお茶を注ぎながら微笑んだ。`,
      (c) => `二人は${c.dateline}の記録を見比べ、気圧の変化と振り子の規則正しい歩度を丹念に照合した。`,
      (c) => `葵は丸椅子から身を乗り出し、健一が真鍮の軸受けを寸分の狂いもなく旋盤に据える手つきに見入っていた。`,
    ],
    closings: [
      (c) => `桟橋で網を繕う漁師たちは、明かりのともった文字盤と工房の窓へ静かに手を上げて挨拶した。`,
      (c) => `誰も急いで言葉を継ごうとはしなかった。脱進機の落ち着いた刻みが、すでに十分な答えを響かせていたからだ。`,
      (c) => `${c.weatherPhase}、美咲は革表紙の帳面を閉じ、長い過去がようやく本来の場所へ収まったのを感じた。`,
      (c) => `${c.dateline}の欄の余白に、三十年後にこの階段を上る誰かのための確かな覚え書きを残した。`,
      (c) => `${c.motif}が正しい位置に戻った工房は、もはや逃れる場所ではなく、守り続けたい自分の家になっていた。`,
      (c) => `健一は麻布で手を拭き、もう一人ではない職人の静かで満ち足りた微笑みを浮かべた。`,
    ],
    paragraphs: [
      (c) =>
        `${c.location}のほとりで、${c.timePhase}、美咲は${c.weatherPhase}、石段を打つ穏やかな波音に耳を澄ませた。${c.motif}にまつわる小さな記憶のひとつひとつが、長い歳月を越えて静かに結び直されていくように感じられた。`,
      (c) =>
        `杉の削り屑と油の匂いが漂う工房で、健一は手元のヤスリを置き、真鍮の歯先を光にかざした。「東風が吹く日は二度測るのが決まりだ、美咲」と父は穏やかに言った。「潮風は、職人が急いだ箇所を必ず見つけ出すからな」`,
      (c) =>
        `悠真が${c.timePhase}、濡れた合羽を腕に抱え、新しい測量図を携えて工房の戸を叩いた。二人は木の机に海図を広げ、鉄瓶の湯気が立つそばで南水路の底石と赤い浮標の位置を丁寧に照らし合わせた。`,
      (c) =>
        `塩浜通りの居間で、千代おばあちゃんは湯呑みを両手で包みながら静かに語った。「港の噂は何十年も残るけれど、誠実に記された記録と真鍮の音は、いつか必ず人の心をほどいてくれるものよ」。${c.weatherPhase}、その言葉には深い重みがあった。`,
    ],
  },

  ar: {
    part2Chapters: [
      {
        title: 'تروس الجرس في نوفمبر',
        location: 'ورشة إبراهيم',
        dateline: '٢ نوفمبر',
        scenes: [
          [
            'حلّ شهر نوفمبر بنسيم شمالي شرقي جاف يحرك ألواح الخشب فوق طاولة الورشة. رتّبت ليلى تروس الجرس على قطعة قماش مدهونة بالزيت، ووضعت بجانب كل ترس بطاقة صغيرة سجّلت عليها قياسه الدقيق. وقف إبراهيم ممسكاً بكوب الشاي الساخن يراقب هدوء يديها بإعجاب صامت.',
            'قال وهو يعدّل نظارته: «هذا الترس ما زال يحمل أثراً خفيفاً من شتاء واحد وسبعين، حين بردته على ضوء الفانوس والريح تضرب النوافذ.»',
            'ابتسمت ليلى وقالت: «سنصقله جيداً قبل البرد، وسنكتب كل قياس في الدفتر الجديد كي لا يضطر من يأتي بعدنا إلى التخمين.»',
          ],
        ],
      },
      {
        title: 'قياسات الممر الجنوبي',
        location: 'قارب المسح البحري',
        dateline: '١١ نوفمبر',
        scenes: [
          [
            'عند سكون المدّ الصباحي، قاد طارق القارب الخشبي الأزرق بمحاذاة حجارة البوابة القديمة. كانت ليلى تسجّل الأعماق على الخريطة الجديدة بينما يكشف الماء الصافي عن العتبة الحجرية النظيفة.',
            'نادى طارق وهو يسحب الحبل: «ستة أمتار وعشرون عند الزاوية الشرقية. عادت قوارب الصيد تعبر الممر الجنوبي بأمان منذ الفجر.»',
          ],
        ],
      },
      {
        title: 'رسالة من جنيف',
        location: 'حارة الملح',
        dateline: '١٩ نوفمبر',
        scenes: [
          [
            'كان مظروف كريمي يحمل طوابع سويسرية ينتظر على طاولة الجدة نورة. كتب الأستاذ في جنيف بأدب أن طاولة ليلى ستبقى محفوظة لها حتى نهاية مارس إذا اختارت العودة.',
            'ابتسمت الجدة وهي تسكب الشاي وقالت بهدوء: «عرض كريم، وأجمل ما فيه أنه يترك لقلبك وقتاً كافياً ليعرف أين يسكن.»',
          ],
        ],
      },
      {
        title: 'ضباب الانقلاب الشتوي',
        location: 'البرج المثمّن',
        dateline: '٢١ ديسمبر',
        scenes: [
          [
            'في أقصر نهار من السنة زحف ضباب بحري كثيف على الرصيف قبل الثالثة عصراً. في أعلى البرج تفحّصت ليلى وإبراهيم سلاسل الأوزان بينما وقف طارق عند الدرج الحجري يستمع إلى صدى الجرس.',
            'وعند الرابعة تماماً شقّت أربع دقات صافية ستار الضباب، فأجاب قارب صيد في عرض البحر بصافرتين ممتنتين.',
          ],
        ],
      },
      {
        title: 'طاولة المتدرّبة الجديدة',
        location: 'ميناء الساحل القديم',
        dateline: '١٦ يناير',
        scenes: [
          [
            'في منتصف يناير بدأت فتاة شابة من أبناء الصيادين تُدعى مريم تحضر كل مساء إلى الورشة لتتعلّم خراطة حلقات النحاس وضبط الميزان. تذمّر إبراهيم يومين ثم وضع في اليوم الثالث عدسته الاحتياطية بهدوء أمام مقعدها.',
          ],
        ],
      },
      {
        title: 'مدّ الربيع والمياه المفتوحة',
        location: 'كاسر الأمواج الجنوبي',
        dateline: '٢٢ مارس',
        scenes: [
          [
            'حين ارتفع مدّ الربيع في أواخر مارس ثبتت البوابات المجدّدة بسلاسة وهدوء. كانت ليلى قد أرسلت اعتذارها اللطيف إلى جنيف قبل أسبوعين؛ وعند الظهيرة تماماً تدحرجت اثنتا عشرة دقة نحاسية صافية فوق أمواج الميناء الهادئة.',
          ],
        ],
      },
    ],
    sceneSubheadings: [
      'فجر على الرصيف',
      'عند طاولة الساعاتي',
      'صفحات من دفتر المدّ',
      'حديث قرب كاسر الأمواج',
      'شاي المساء في حارة الملح',
      'ضوء الفانوس في البرج',
      'تحوّل المدّ والجزر',
      'ساعات السكينة الليلية',
    ],
    timePhases: [
      'مع أول خيوط الفجر',
      'في ضوء الصباح الصافي',
      'عند سكون المدّ بعد الظهر',
      'حين حلّ الغسق فوق الرصيف',
      'تحت ضوء المصباح الدافئ في الورشة',
      'بعد أن هدأ الميناء في المساء',
    ],
    weatherPhases: [
      'بينما ينساب ضباب البحر المالح فوق الحجارة',
      'بينما تهب ريح شرقية لطيفة فوق الموج',
      'بينما تشرق شمس شاحبة على السقوف المبللة',
      'بينما ينقر رذاذ خفيف زجاج النافذة',
      'بينما يحمل الهواء النقي أصوات النوارس فوق الحوض',
      'بينما تعبر غيوم رمادية ببطء نحو الرأس البحري',
    ],
    motifs: [
      'سقاطة النحاس المصقولة',
      'دفتر المدّ الجلدي لعام ١٩٥٤',
      'البرج الحجري المثمّن',
      'الرسالة الزرقاء المحفوظة',
      'جرس البرونز الكبير',
      'صندوق الأدوات القادم من جنيف',
    ],
    openings: [
      (c) => `عند ${c.location}، ${c.timePhase}، وقفت ليلى تتأمل تغيّر لون الماء ${c.weatherPhase}.`,
      (c) => `في الورشة القريبة من ${c.location}، ${c.timePhase}، فاحت رائحة خشب الأرز والزيت الدافئ فور إشعال إبراهيم للمصباح.`,
      (c) => `على الدرج المبلل للرصيف لفّ طارق حبل القياس ${c.timePhase} وهو يراقب العوامة الحمراء في الممر.`,
      (c) => `من نافذتها في حارة الملح أصغت الجدة نورة ${c.timePhase} إلى صرير الحبال الهادئ في الحوض البحري.`,
      (c) => `أثناء صعودها الدرج الحجري نحو ${c.location}، كانت ليلى تحمل في قطعة قماش نظيفة ${c.motif}.`,
      (c) => `في يوم ${c.dateline} بدت قوارب الصيد الراسية على طول الرصيف ساكنة ${c.timePhase}.`,
    ],
    middles: [
      (c) => `قال إبراهيم بهدوء وهو يفحص ${c.motif} بمقياسه الدقيق: «حين تهب الريح الشرقية نقيس مرتين يا ليلى.»`,
      (c) => `بسط طارق الخريطة البحرية الجديدة على الطاولة الخشبية وأشار بإبهامه إلى العتبة الحجرية النظيفة.`,
      (c) => `ثبّتت ليلى عدستها وصقلت الحافة الدقيقة للترس بثلاث لمسات متزنة قبل أن تختبر انسيابيته بأصابعها.`,
      (c) => `همست الجدة نورة وهي تصب الشاي: «الشائعات تبقى طويلاً، لكن السجل الصادق يعيد السكينة لكل بيت.»`,
      (c) => `راجعا معاً قراءات ${c.dateline} وقارنا انخفاض الضغط الجوي بانتظام حركة البندول.`,
      (c) => `انحنت مريم بانتباه لتتعلم كيف يثبت إبراهيم حلقة النحاس على المخرطة دون أدنى اهتزاز.`,
    ],
    closings: [
      (c) => `وعلى الرصيف رفع الصيادون أيديهم بتحية هادئة نحو الميناء المضاء ونافذة الورشة الدافئة.`,
      (c) => `لم يتعجل أحد كسر الصمت، فقد كان إيقاع الساعة المنتظم أبلغ من كل كلام.`,
      (c) => `ومع استمرار المشهد ${c.weatherPhase}، أغلقت ليلى الدفتر وهي تشعر أن الماضي استقر أخيراً في مكانه الصحيح.`,
      (c) => `في هامش ${c.dateline} كتبت ملاحظة واضحة لمن سيصعد هذا البرج بعد ثلاثين شتاءً.`,
      (c) => `بعد عودة ${c.motif} إلى موضعه، لم تعد الورشة مجرد ملاذ، بل صارت بيتاً حقيقياً يستحق البقاء.`,
      (c) => `مسح إبراهيم يديه بمنديل من الكتان وابتسم ابتسامة هادئة لحرفي لم يعد يعمل وحده.`,
    ],
    paragraphs: [
      (c) =>
        `عند ${c.location}، ${c.timePhase}، توقفت ليلى لحظة ${c.weatherPhase} وأصغت إلى إيقاع الماء المنتظم على الدرج الحجري. كان كل تفصيل يتصل بـ${c.motif} يذكّرها بأن إتقان الآلة يشبه صبر القلوب حين تعيد بناء الثقة بينها.`,
      (c) =>
        `داخل الورشة التي تفوح منها رائحة خشب الأرز والزيت النقي، عدّل إبراهيم مصباح الطاولة ووضع مبردين دقيقين إلى جانب التروس. قال بصوت هادئ يحمل مودة قديمة: «حين تهب الريح الشرقية نقيس مرتين يا ليلى؛ فالملح يكشف كل عمل لم يُصنع بأمانة.»`,
      (c) =>
        `وصل طارق ${c.timePhase} ومعطفه البحري مطوي على ذراعه ومعه لفافة جديدة من خرائط الأعماق. بسطا الأوراق على الطاولة الخشبية وتتبّعا خط القاع من البوابة القديمة حتى العوامة الحمراء بينما يغلي إبريق الشاي بهدوء.`,
      (c) =>
        `في حارة الملح رفعت الجدة نورة فنجانها بثبات وابتسمت قائلة: «قد يحتفظ الميناء بالظنون سنوات طويلة، لكن كلمة صدق مكتوبة بحبر أمين تعيد الطمأنينة إلى النفوس كلها.» وكان ذلك ${c.weatherPhase}.`,
    ],
  },

  bn: {
    part2Chapters: [
      {
        title: 'নভেম্বরের বাতাস ও ঘণ্টার চাকা',
        location: 'ঘাটের কর্মশালা',
        dateline: '২ নভেম্বর',
        scenes: [
          [
            'নভেম্বরের শুরুতে নদীর দিক থেকে শুকনো উত্তুরে হাওয়া বইতে শুরু করল। অনন্যা তেল মাখানো কাপড়ের ওপর ঘড়িঘরের প্রতিটি পিতলের চাকা গুছিয়ে রেখে পাশে পেনসিলে মাপ লিখে রাখছিল। হরিনাথবাবু চায়ের কাপ হাতে শান্ত চোখে মেয়ের নিখুঁত কাজ দেখছিলেন।',
            '“একাত্তরের শীতের দাগটা এখনো এই চাকায় রয়ে গেছে,” তিনি মৃদু হেসে বললেন। “তখন কুয়াশার মধ্যে লণ্ঠন জ্বেলে ঘষতে হয়েছিল।”',
            '“শীত নামার আগেই সব দাঁত মসৃণ করে দেব, বাবা,” অনন্যা বলল। “আর নতুন খাতায় প্রতিটি মাপ লিখে রাখব।”',
          ],
        ],
      },
      {
        title: 'দক্ষিণ ঘাটের গভীরতা মাপা',
        location: 'জরিপের নৌকা',
        dateline: '১১ নভেম্বর',
        scenes: [
          [
            'সকালের শান্ত জোয়ারে সৌম্য নীল কাঠের নৌকা নিয়ে দক্ষিণ বাঁধের কাছে এল। অনন্যা নতুন মানচিত্রে প্রতিটি মাপ লিখে রাখল; স্বচ্ছ জলের নিচে পুরোনো পাথরের ভিত পরিষ্কার দেখা যাচ্ছিল।',
            '“পূর্ব কোণে ছয় মিটার কুড়ি,” সৌম্য দড়ি টেনে বলল। “ভোরের মাছধরা নৌকাগুলো এখন নিশ্চিন্তে এই পথ ধরে ফিরছে।”',
          ],
        ],
      },
      {
        title: 'কলকাতা থেকে আসা চিঠি',
        location: 'নদীপাড়ের বারান্দা',
        dateline: '১৯ নভেম্বর',
        scenes: [
          [
            'বৃহস্পতিবার বিকেলে কলকাতার বড় কর্মশালা থেকে একটি চিঠি এল। মার্চ মাস পর্যন্ত অনন্যার জায়গা খালি রাখা থাকবে বলে তাঁরা বিনীতভাবে জানিয়েছেন।',
            'সুমিত্রা ঠাকুমা চায়ের কাপ এগিয়ে দিয়ে বললেন, “তাড়াহুড়ো কোরো না দিদিভাই। যেখানে তোমার মন শান্ত থাকে আর হাতের কাজে প্রাণ পায়, সেটাই তোমার আসল জায়গা।”',
          ],
        ],
      },
      {
        title: 'ডিসেম্বরের কুয়াশায় ঘণ্টাধ্বনি',
        location: 'ঘড়িঘর',
        dateline: '২১ ডিসেম্বর',
        scenes: [
          [
            'বছরের সবচেয়ে ছোট দিনে বিকেল তিনটেতেই ঘন সাদা কুয়াশা নদী ঢেকে দিল। ওপরে অনন্যা আর হরিনাথবাবু শিকল পরীক্ষা করলেন, আর নিচে দাঁড়িয়ে সৌম্য ঘণ্টার আওয়াজ শুনল।',
            'চারটে বাজতেই চারটি পরিষ্কার কাঁসার ধ্বনি কুয়াশা ভেদ করে ছড়িয়ে পড়ল, আর মাঝনদী থেকে একটি লঞ্চ দুবার হুইসেল বাজিয়ে সাড়া দিল।',
          ],
        ],
      },
      {
        title: 'নতুন শিক্ষার্থী',
        location: 'নীলগঞ্জ ঘাট',
        dateline: '১৬ জানুয়ারি',
        scenes: [
          [
            'জানুয়ারির মাঝামাঝি গ্রামের কলেজছাত্রী তৃষা রোজ বিকেলে কর্মশালায় এসে পিতলের সূক্ষ্ম কাজ শিখতে শুরু করল। দুদিন চুপ থাকার পর তৃতীয় দিন হরিনাথবাবু নিজেই নিজের বাড়তি আতশি কাচটা তৃষার টেবিলে রেখে দিলেন।',
          ],
        ],
      },
      {
        title: 'বসন্তের জোয়ার ও মুক্ত আকাশ',
        location: 'দক্ষিণ ঘাট',
        dateline: '২২ মার্চ',
        scenes: [
          [
            'মার্চের শেষে বসন্তের বড় জোয়ার এলে নতুন করে সাজানো স্লুইস গেট শান্তভাবে জল ধরে রাখল। অনন্যা দুসপ্তাহ আগেই কলকাতায় বিনীত চিঠি পাঠিয়ে নীলগঞ্জে থেকে যাওয়ার কথা জানিয়েছিল। ঠিক দুপুর বারোটায় বারোটি স্পষ্ট ঘণ্টাধ্বনি নদীর বুক জুড়ে ভেসে গেল।',
          ],
        ],
      },
    ],
    sceneSubheadings: [
      'ঘাটের ভোরবেলা',
      'কর্মশালার টেবিলে',
      'পুরোনো জোয়ার-খাতার পাতা',
      'নদীপাড়ের কথাবার্তা',
      'বারান্দায় সন্ধ্যার চা',
      'ঘড়িঘরের সিঁড়িতে',
      'জোয়ার-ভাটার ছন্দ',
      'শান্ত রাতের আলো',
    ],
    timePhases: [
      'ভোরের নরম আলোয়',
      'সকালের মিষ্টি রোদে',
      'দুপুরের শান্ত ভাটার সময়',
      'সন্ধ্যার রাঙা আকাশের নিচে',
      'কর্মশালার হলুদ বাতির নিচে',
      'রাতে ঘাট নিস্তব্ধ হয়ে আসার পর',
    ],
    weatherPhases: [
      'নদীর বুক থেকে হালকা কুয়াশা ভেসে আসার সময়',
      'ঠান্ডা পুবের হাওয়ায় ঢেউ কাঁপতে থাকার সময়',
      'পরিষ্কার রোদ ভেজা ঘাটে ঝিলমিল করার সময়',
      'গুঁড়ি গুঁড়ি বৃষ্টি জানালার কাচে পড়ার সময়',
      'শীতের স্বচ্ছ আকাশে পাখিরা উড়ে যাওয়ার সময়',
      'ধূসর মেঘ ধীরে ধীরে দূরের চরের দিকে সরে যাওয়ার সময়',
    ],
    motifs: [
      'পিতলের সূক্ষ্ম দাঁতওয়ালা চাকা',
      '১৯৭৪ সালের জোয়ার-খাতা',
      'নীলগঞ্জের পুরোনো ঘড়িঘর',
      'বাবার না-পাঠানো নীল চিঠি',
      'কাঁসার বড় ঘণ্টা',
      'যন্ত্রপাতির কাঠের বাক্স',
    ],
    openings: [
      (c) => `${c.location}-এর পাশে ${c.timePhase}, ${c.weatherPhase}, অনন্যা চুপচাপ দাঁড়িয়ে নদীর জলের রং বদলাতে দেখছিল।`,
      (c) => `${c.location}-এর কাছের কাঠের কর্মশালায় ${c.timePhase} তেল আর কাঠের চেনা গন্ধ ভেসে আসছিল।`,
      (c) => `ঘাটের ভেজা সিঁড়িতে সৌম্য ${c.timePhase} মাপার দড়ি গুটিয়ে রেখে দূরের লাল বয়টার দিকে তাকাল।`,
      (c) => `নদীপাড়ের বারান্দা থেকে সুমিত্রা ঠাকুমা ${c.timePhase} নৌকার বৈঠার মৃদু শব্দ শুনছিলেন।`,
      (c) => `${c.location}-এর সরু সিঁড়ি বেয়ে ওঠার সময় অনন্যার হাতে পরিষ্কার কাপড়ে মোড়া ${c.motif} ছিল।`,
      (c) => `${c.dateline} তারিখে ঘাটে বাঁধা নৌকাগুলো ${c.timePhase} শান্ত জলে আলতো দুলছিল।`,
    ],
    middles: [
      (c) => `“পুবের হাওয়া বইলে মাপ দুবার দেখতে হয়, অনন্যা,” হরিনাথবাবু ${c.motif} পরীক্ষা করতে করতে মৃদু স্বরে বললেন।`,
      (c) => `সৌম্য নতুন মানচিত্র টেবিলে বিছিয়ে পরিষ্কার হয়ে যাওয়া পাথরের ভিতের ওপর পেনসিলে দাগ দিল।`,
      (c) => `অনন্যা আতশি কাচ চোখে লাগিয়ে পিতলের দাঁতের সামান্য অমসৃণ অংশ তিনটি স্থির টানে মসৃণ করে তুলল।`,
      (c) => `“মানুষ গুজব বহু বছর মনে রাখে, কিন্তু সৎ খাতার লেখা একদিন সব ভুল ভাঙিয়ে দেয়,” ঠাকুমা চা ঢালতে ঢালতে বললেন।`,
      (c) => `দুজনে মিলে ${c.dateline}-এর হিসাব মিলিয়ে জোয়ারের সময়ের সঙ্গে দোলকের ছন্দ যাচাই করল।`,
      (c) => `তৃষা মনোযোগ দিয়ে দেখল হরিনাথবাবু কীভাবে পিতলের বলয় একটুও না কাঁপিয়ে নিখুঁত বসান।`,
    ],
    closings: [
      (c) => `নিচে ঘাটে জাল মেরামত করা মাঝিরা আলোকিত ঘড়ির দিকে তাকিয়ে হাসিমুখে হাত তুলল।`,
      (c) => `কেউ নীরবতা ভাঙতে তাড়া করল না, কারণ ঘড়ির শান্ত টিকটিক শব্দেই সব উত্তর ছিল।`,
      (c) => `${c.weatherPhase}, অনন্যা চামড়ার খাতা বন্ধ করে বুঝল পুরোনো অভিমান অবশেষে শান্ত হয়েছে।`,
      (c) => `${c.dateline}-এর পাশে সে ভবিষ্যতের কারিগরের জন্য পরিষ্কার ও বিশ্বস্ত একটি টীকা রেখে দিল।`,
      (c) => `${c.motif} আবার নিজের জায়গায় ফিরে আসায় কর্মশালাটা সত্যিই নিজের ঘর হয়ে উঠেছিল।`,
      (c) => `হরিনাথবাবু কাপড়ে হাত মুছে শান্ত হাসলেন—একজন শিল্পী, যিনি আর একা নন।`,
    ],
    paragraphs: [
      (c) =>
        `${c.location}-এর পাশে ${c.timePhase}, ${c.weatherPhase}, অনন্যা চুপচাপ দাঁড়িয়ে নদীর ঢেউয়ের শব্দ শুনছিল। ${c.motif}-কে ঘিরে থাকা প্রতিটি ছোট স্মৃতি যেন পুরোনো অভিমান সরিয়ে আবার নতুন করে অর্থ খুঁজে পাচ্ছিল।`,
      (c) =>
        `কর্মশালার কাঠের টেবিলে হরিনাথবাবু চিমটে নামিয়ে রেখে পিতলের অক্ষে এক ফোঁটা তেল দিলেন। “নদীর আর্দ্র বাতাসে তাড়াহুড়ো করে কিছু বসালে তা টেকে না, অনন্যা,” তিনি মৃদু স্বরে বললেন। “ধৈর্য ধরে করা কাজই দশকের পর দশক সত্যি সময় দেয়।”`,
      (c) =>
        `সৌম্য ${c.timePhase} হাতে নতুন মানচিত্র আর নোটবই নিয়ে কর্মশালায় ঢুকল। দুজনে মিলে পুরোনো ঘাটের গভীরতার হিসাব মেলাতে বসল, আর পাশের উনুনে আদা দেওয়া চায়ের গন্ধ ছড়িয়ে পড়ল।`,
      (c) =>
        `বারান্দায় বসে সুমিত্রা ঠাকুমা শান্ত গলায় বললেন, “মানুষ ভুল ধারণা বহু বছর বয়ে বেড়ায়, কিন্তু সত্যি কথা পরিষ্কার কালিতে লেখা থাকলে একদিন সব ধোঁয়াশা কেটে যায়।” তখন ${c.weatherPhase}, আর তাঁর কণ্ঠে ছিল গভীর প্রশান্তি।`,
    ],
  },

  ta: {
    part2Chapters: [
      {
        title: 'நவம்பர் காற்றும் மணிக்கூட்டுப் பற்களும்',
        location: 'துறைமுகப் பட்டறை',
        dateline: 'நவம்பர் 2',
        scenes: [
          [
            'நவம்பர் தொடக்கத்தில் கடற்கரையில் குளிர்ந்த வடகிழக்குக் காற்று வீசத் தொடங்கியது. காவியா எண்ணெய் தடவிய துணியின் மீது மணிக்கூட்டின் பித்தளைப் பற்சக்கரங்களை வரிசையாக அடுக்கி, ஒவ்வொன்றின் அளவையும் பென்சிலால் குறித்தாள். சுந்தரம் சூடான தேநீர் கோப்பையுடன் மகளின் துல்லியமான வேலையை அமைதியாகக் கவனித்தார்.',
            '“எழுபத்தொன்றாம் ஆண்டு குளிர்காலத்தில் இந்தப் பல்லில் சிறிய கீறல் விழுந்தது,” என்று அவர் புன்னகைத்தார். “அன்று விளக்கு வெளிச்சத்தில் கையால் சரிசெய்தேன்.”',
            '“இந்த முறை மழைக்கு முன்பே முழுமையாகச் சீராக்கி, புதிய பதிவேட்டில் எல்லா அளவுகளையும் எழுதி வைப்போம் அப்பா,” என்றாள் காவியா.',
          ],
        ],
      },
      {
        title: 'தெற்குக் கால்வாயின் ஆழம்',
        location: 'அளவீட்டுப் படகு',
        dateline: 'நவம்பர் 11',
        scenes: [
          [
            'காலை அமைதியான கடலில் அருண் நீல மரப்படகைத் தெற்குப் பாலத்தின் அருகே செலுத்தினான். காவியா புதிய வரைபடத்தில் ஆழ அளவுகளைத் தெளிவாகக் குறித்துக்கொண்டாள்; தெளிவான நீருக்கடியில் பழைய கற்கட்டு சுத்தமாகத் தெரிந்தது.',
            '“கிழக்கு மூலையில் ஆறு மீட்டர் இருபது,” என்று அருண் கயிற்றை இழுத்தபடி கூறினான். “மீனவப் படகுகள் மீண்டும் பாதுகாப்பாக இந்த வழியில் செல்கின்றன.”',
          ],
        ],
      },
      {
        title: 'சென்னையிலிருந்து வந்த கடிதம்',
        location: 'உப்புச்சாலை வீடு',
        dateline: 'நவம்பர் 19',
        scenes: [
          [
            'வியாழக்கிழமை மாலை சென்னையில் உள்ள பெரிய ஆய்வுக்கூடத்திலிருந்து ஒரு கடிதம் வந்தது. மார்ச் மாதம் வரை காவியாவின் பணி இடம் காத்திருக்கும் என்று அதில் அன்புடன் எழுதப்பட்டிருந்தது.',
            'மீனாட்சி பாட்டி தேநீர் ஊற்றியபடி மென்மையாகச் சொன்னார்: “அவசரப்படாதே கண்ணே. உன் மனம் அமைதி பெறும் இடமும் உன் திறமை பயன்படும் இடமுமே உன் உண்மையான வீடு.”',
          ],
        ],
      },
      {
        title: 'டிசம்பர் மூடுபனியில் மணியோசை',
        location: 'கடிகாரக் கோபுரம்',
        dateline: 'டிசம்பர் 21',
        scenes: [
          [
            'ஆண்டின் மிகக் குறுகிய நாளில் மாலை மூன்று மணிக்கே அடர்ந்த கடல் பனி துறைமுகத்தை மூடியது. மேலே காவியாவும் சுந்தரமும் எடைச் சங்கிலியைச் சரிபார்த்தனர்; கீழே அருண் மணியோசை தூரத்திற்குக் கேட்கிறதா என்று கவனித்தான்.',
            'நான்கு மணி அடித்ததும் நான்கு தெளிவான வெண்கல ஒலிகள் பனியைக் கிழித்துச் சென்றன; கடலில் இருந்த படகு இரண்டு முறை ஒலி எழுப்பி நன்றி தெரிவித்தது.',
          ],
        ],
      },
      {
        title: 'புதிய மாணவி',
        location: 'நெய்தல் துறைமுகம்',
        dateline: 'ஜனவரி 16',
        scenes: [
          [
            'ஜனவரி நடுப்பகுதியில் மீனவர் மகளான நித்யா மாலை நேரங்களில் பட்டறைக்கு வந்து பித்தளை நுணுக்கங்களைக் கற்கத் தொடங்கினாள். இரண்டு நாட்கள் அமைதியாக இருந்த சுந்தரம் மூன்றாம் நாள் தன் கூடுதல் பூதக்கண்ணாடியை அவள் மேசையில் வைத்தார்.',
          ],
        ],
      },
      {
        title: 'வசந்த அலையும் தெளிந்த கடலும்',
        location: 'தெற்குத் துறைமுகம்',
        dateline: 'மார்ச் 22',
        scenes: [
          [
            'மார்ச் இறுதியில் பெரிய அலை எழுந்தபோது சீரமைக்கப்பட்ட மதகுகள் அசையாமல் துறைமுகத்தைக் காத்தன. காவியா இரு வாரங்களுக்கு முன்பே சென்னைக்கு நன்றியுடன் பதில் அனுப்பி இங்கேயே தங்க முடிவு செய்திருந்தாள். நண்பகல் பன்னிரண்டு மணிக்கு பன்னிரண்டு தெளிவான மணியோசைகள் கடல் காற்றில் மிதந்து சென்றன.',
          ],
        ],
      },
    ],
    sceneSubheadings: [
      'துறைமுகத்தின் விடியல்',
      'கடிகாரப் பட்டறையில்',
      'பழைய அலைப் பதிவேடு',
      'கடற்கரை உரையாடல்',
      'பாட்டி வீட்டு மாலைத் தேநீர்',
      'கோபுரப் படிகளில்',
      'அலைகளின் அமைதியான கணக்கு',
      'இரவு விளக்கின் ஒளியில்',
    ],
    timePhases: [
      'விடியற்காலை மெல்லிய வெளிச்சத்தில்',
      'காலை இளவெயிலில்',
      'மதிய அமைதியான வேளையில்',
      'மாலைச் செவ்வானத்தின் கீழ்',
      'பட்டறையின் மஞ்சள் விளக்கொளியில்',
      'இரவு துறைமுகம் அமைதியான பிறகு',
    ],
    weatherPhases: [
      'உப்புக் காற்றும் மெல்லிய பனியும் கற்களைத் தழுவும்போது',
      'கிழக்குக் காற்று அலைகளில் வெண்நுரை எழுப்பும்போது',
      'மென்மையான வெயில் ஈரமான கூரைகளில் மின்னும்போது',
      'சிறு தூறல் சாளரக் கண்ணாடியில் தட்டும்போது',
      'தெளிவான காற்றில் கடற்பறவைகளின் குரல் ஒலிக்கும்போது',
      'சாம்பல் மேகங்கள் மெதுவாகக் கடலை நோக்கி நகரும்போது',
    ],
    motifs: [
      'மெருகூட்டப்பட்ட பித்தளைப் பற்சக்கரம்',
      '1978 ஆம் ஆண்டின் அலைப் பதிவேடு',
      'எண்கோணக் கடிகாரக் கோபுரம்',
      'தந்தையின் நீலக் கடிதம்',
      'வெண்கலப் பெருமணி',
      'நுண்ணிய கருவிப் பெட்டி',
    ],
    openings: [
      (c) => `${c.location} அருகே ${c.timePhase}, ${c.weatherPhase}, காவியா கடல் நீரின் நிறம் மாறுவதை அமைதியாகக் கவனித்தாள்.`,
      (c) => `${c.location} பட்டறையில் ${c.timePhase} மரத்தூள் மற்றும் சுத்தமான எண்ணெயின் மணம் மெல்லப் பரவியிருந்தது.`,
      (c) => `ஈரமான கற்படிகளில் அருண் ${c.timePhase} ஆழம் அளக்கும் கயிற்றைச் சுருட்டி வைத்துக் கால்வாயைப் பார்த்தான்.`,
      (c) => `உப்புச்சாலை வீட்டின் சாளரத்திலிருந்து மீனாட்சி பாட்டி ${c.timePhase} படகுகளின் மெல்லிய ஓசையைக் கேட்டார்.`,
      (c) => `${c.location} நோக்கி ஏறும்போது காவியா சுத்தமான துணியில் சுற்றிய ${c.motif} வைத்திருந்தாள்.`,
      (c) => `${c.dateline} அன்று துறைமுகப் படகுகள் ${c.timePhase} அமைதியான அலையில் மென்மையாக ஆடிக்கொண்டிருந்தன.`,
    ],
    middles: [
      (c) => `“கிழக்குக் காற்று வீசும்போது அளவை இருமுறை சரிபார்க்க வேண்டும் காவியா,” என்று சுந்தரம் ${c.motif} சோதித்தபடி கூறினார்.`,
      (c) => `அருண் புதிய கடல் வரைபடத்தை மர மேசையில் விரித்துச் சுத்தமான கற்கட்டைப் பென்சிலால் குறித்தான்.`,
      (c) => `காவியா பூதக்கண்ணாடியால் பார்த்துப் பல்லின் நுட்பமான முனையை மென்மையாகச் சீராக்கி விரலால் சோதித்தாள்.`,
      (c) => `“ஊர் வதந்தியை நீண்ட காலம் நினைவில் வைத்திருக்கும்; ஆனால் நேர்மையான பதிவு மனங்களைத் தெளிவாக்கும்,” என்றார் பாட்டி.`,
      (c) => `இருவரும் ${c.dateline} அன்றைய அளவுகளை ஒப்பிட்டு ஊசலின் துல்லிய வேகத்தை உறுதி செய்தனர்.`,
      (c) => `நித்யா ஆர்வத்துடன் சுந்தரம் பித்தளை வளையத்தைத் துல்லியமாக அமைப்பதைப் பார்த்துக்கொண்டிருந்தாள்.`,
    ],
    closings: [
      (c) => `கீழே வலைகளைச் சரிசெய்த மீனவர்கள் ஒளிரும் கடிகாரத்தைப் பார்த்து அன்புடன் கை அசைத்தனர்.`,
      (c) => `அந்த அமைதியை யாரும் கலைக்கவில்லை; ஊசலின் சீரான ஒலியே போதுமான பதிலாக இருந்தது.`,
      (c) => `${c.weatherPhase}, காவியா தோல் அட்டைப் பதிவேட்டை மூடிப் பழைய சுமை நீங்கியதை உணர்ந்தாள்.`,
      (c) => `${c.dateline} பக்கத்தின் ஓரத்தில் வருங்காலப் பராமரிப்பாளருக்காகத் தெளிவான குறிப்பை எழுதினாள்.`,
      (c) => `${c.motif} தன் இடத்தில் நிலைத்ததும் பட்டறை உண்மையான இல்லமாக மாறியிருந்தது.`,
      (c) => `சுந்தரம் துணியில் கைகளைத் துடைத்துவிட்டு இனித் தனிமையில்லை என்ற அமைதியான புன்னகை புரிந்தார்.`,
    ],
    paragraphs: [
      (c) =>
        `${c.location} அருகே ${c.timePhase}, ${c.weatherPhase}, காவியா சிறிது நேரம் நின்று கருங்கல் படிகளில் மோதும் அலைகளின் சீரான ஓசையைக் கேட்டாள். ${c.motif} தொடர்பான ஒவ்வொரு நுணுக்கமும் பழைய நினைவுகளை அமைதியாக இணைத்தது.`,
      (c) =>
        `மரத்தூளும் எண்ணெயும் மணக்கும் பட்டறையில் சுந்தரம் தன் கருவியைக் கீழே வைத்துப் பித்தளை அச்சில் ஒரு துளி எண்ணெய் விட்டார். “கடல் காற்றில் அவசரமாகச் செய்யும் வேலை ஒருபோதும் நிலைக்காது காவியா,” என்று அவர் அன்புடன் கூறினார். “பொறுமையுடன் அமைக்கும் ஒவ்வொரு பல்லும் பல ஆண்டுகள் துல்லியமாக ஓடும்.”`,
      (c) =>
        `அருண் ${c.timePhase} புதிய அளவீட்டு வரைபடங்களுடன் பட்டறைக்கு வந்தான். இருவரும் மர மேசையில் பழைய மற்றும் புதிய அளவுகளை ஒப்பிட்டுப் பார்த்தனர்; அருகே இஞ்சித் தேநீரின் மணம் மெல்லப் பரவியது.`,
      (c) =>
        `உப்புச்சாலை வீட்டில் மீனாட்சி பாட்டி அமைதியாகச் சொன்னார்: “ஊர் தவறான எண்ணத்தை நீண்ட காலம் சுமக்கும்; ஆனால் நேர்மையான பதிவும் உண்மையான உழைப்பும் ஒருநாள் எல்லா மனங்களையும் தெளிவாக்கும்.” அப்போது ${c.weatherPhase}.`,
    ],
  },

  gu: {
    part2Chapters: [
      {
        title: 'નવેમ્બરનો પવન અને પિત્તળનાં ચક્ર',
        location: 'હરિલાલનું કારખાનું',
        dateline: '૨ નવેમ્બર',
        scenes: [
          [
            'નવેમ્બરની શરૂઆતમાં દરિયા તરફથી ઠંડો ઉત્તર-પૂર્વ પવન વાવા લાગ્યો. કાવ્યાએ તેલવાળા કપડા પર ઘંટના બધા પિત્તળનાં ચક્ર ક્રમમાં ગોઠવીને દરેકનું માપ પેન્સિલથી લખ્યું હતું. હરિલાલ ગરમ ચાનો કપ હાથમાં રાખી શાંતિથી દીકરીનું ચોકસાઈભર્યું કામ જોઈ રહ્યા હતા.',
            '“એકોતેરના શિયાળામાં આ દાંતા પર નાનો ઘસરકો પડ્યો હતો,” તેઓ હસીને બોલ્યા. “ત્યારે ફાનસના અજવાળે હાથેથી ઘસીને સરખું કર્યું હતું.”',
            '“આ વખતે શિયાળો બેસે તે પહેલાં બધું ચમકાવી દઈશું, પપ્પા,” કાવ્યાએ કહ્યું, “અને નવા ચોપડામાં દરેક માપ લખી રાખીશું.”',
          ],
        ],
      },
      {
        title: 'દક્ષિણ ધક્કાની ઊંડાઈ',
        location: 'માપણીની હોડી',
        dateline: '૧૧ નવેમ્બર',
        scenes: [
          [
            'સવારના શાંત પાણીમાં દેવે વાદળી લાકડાની હોડી દક્ષિણ દરવાજાના જૂના પથ્થરો પાસે રોકી. કાવ્યાએ નવા નકશા પર ઊંડાઈનાં આંકડા લખ્યા; ચોખ્ખા પાણી નીચે જૂનો પાયો સ્પષ્ટ દેખાતો હતો.',
            '“પૂર્વ ખૂણે છ મીટર વીસ,” દેવે દોરી ખેંચતાં કહ્યું. “માછીમારોની હોડીઓ હવે સવારે નિશ્ચિંતપણે આ રસ્તે જાય છે.”',
          ],
        ],
      },
      {
        title: 'અમદાવાદથી આવેલો પત્ર',
        location: 'જૂનું ફળિયું',
        dateline: '૧૯ નવેમ્બર',
        scenes: [
          [
            'ગુરુવારે સાંજે અમદાવાદની મોટી વર્કશોપમાંથી એક પત્ર આવ્યો, જેમાં માર્ચ સુધી કાવ્યાની જગ્યા ખાલી રાખવાની વિનમ્ર ખાતરી આપી હતી.',
            'શાંતાબાએ ચા આપતાં શાંતિથી કહ્યું, “ઉતાવળ ન કરીશ બેટા. જ્યાં તારું મન હળવું રહે અને તારી આવડત ગામને કામ આવે, એ જ સાચું ઘર.”',
          ],
        ],
      },
      {
        title: 'ડિસેમ્બરનું ધુમ્મસ અને ઘંટનો નાદ',
        location: 'બંદરનો મિનારો',
        dateline: '૨૧ ડિસેમ્બર',
        scenes: [
          [
            'વર્ષના સૌથી ટૂંકા દિવસે બપોરે ત્રણ વાગ્યે જ ગાઢ દરિયાઈ ધુમ્મસ ધક્કા પર છવાઈ ગયું. ઉપર કાવ્યા અને હરિલાલે વજનની સાંકળ તપાસી, જ્યારે દેવ નીચે ઊભા રહી ઘંટનો અવાજ સાંભળતો હતો.',
            'ચાર વાગતાં જ કાંસાના ચાર સ્પષ્ટ નાદ ધુમ્મસ ચીરીને દૂર સુધી ગયા અને દરિયામાં રહેલી હોડીએ બે વાર ભોંપુ વગાડીને જવાબ આપ્યો.',
          ],
        ],
      },
      {
        title: 'નવી શિષ્યા',
        location: 'સોરઠ બંદર',
        dateline: '૧૬ જાન્યુઆરી',
        scenes: [
          [
            'જાન્યુઆરીના મધ્યમાં ગામની કોલેજમાં ભણતી મીરા રોજ સાંજે કારખાનામાં પિત્તળનું બારીક કામ શીખવા આવવા લાગી. બે દિવસ મૌન રહ્યા પછી ત્રીજા દિવસે હરિલાલે પોતાનો વધારાનો બિલોરી કાચ મીરાની સામે મૂકી દીધો.',
          ],
        ],
      },
      {
        title: 'વસંત ભરતી અને ઉજળો કિનારો',
        location: 'દક્ષિણ ધક્કો',
        dateline: '૨૨ માર્ચ',
        scenes: [
          [
            'માર્ચના અંતે વસંતની મોટી ભરતી આવી ત્યારે નવેસરથી તૈયાર થયેલા દરવાજા સરળતાથી બંધ રહ્યા. કાવ્યાએ બે અઠવાડિયાં પહેલાં જ અમદાવાદ વિનમ્ર જવાબ મોકલી સોરઠ બંદરે રહેવાનો નિર્ણય લીધો હતો. બપોરે બરાબર બાર વાગ્યે બાર મીઠા ઘંટનાદ દરિયાની લહેરો પર ગુંજી ઊઠ્યા.',
          ],
        ],
      },
    ],
    sceneSubheadings: [
      'ધક્કા પરની સવાર',
      'કારખાનાના ટેબલ પર',
      'જૂના ચોપડાનાં પાનાં',
      'દરિયાકિનારાની વાતચીત',
      'ફળિયામાં સાંજની ચા',
      'મિનારાનાં પગથિયે',
      'ભરતી-ઓટનો હિસાબ',
      'રાતના શાંત અજવાળે',
    ],
    timePhases: [
      'વહેલી પરોઢના અજવાળે',
      'સવારના મીઠા તડકામાં',
      'બપોરના શાંત સમયે',
      'સાંજના કેસરી આકાશ નીચે',
      'કારખાનાના પીળા દીવાના અજવાળે',
      'રાત્રે બંદર શાંત થયા પછી',
    ],
    weatherPhases: [
      'ખારું દરિયાઈ ધુમ્મસ પથ્થરો પર સરકતું હતું ત્યારે',
      'તાજો પૂર્વ પવન લહેરો પર સફેદ ફીણ ઉડાડતો હતો ત્યારે',
      'કોમળ તડકો ભીનાં છાપરાં પર ચમકતો હતો ત્યારે',
      'ઝીણો વરસાદ બારીના કાચ પર ટપકતો હતો ત્યારે',
      'સ્વચ્છ હવામાં દરિયાઈ પંખીઓનો અવાજ ગુંજતો હતો ત્યારે',
      'રાખોડી વાદળાં ધીમે ધીમે દરિયા તરફ ખસતાં હતાં ત્યારે',
    ],
    motifs: [
      'ચમકાવેલું પિત્તળનું ચક્ર',
      '૧૯૭૮નો ભરતી ચોપડો',
      'સોરઠ બંદરનો પથ્થરનો મિનારો',
      'પિતાનો વાદળી પત્ર',
      'કાંસાનો મોટો ઘંટ',
      'બારીક ઓજારોની લાકડાની પેટી',
    ],
    openings: [
      (c) => `${c.location} પાસે ${c.timePhase}, ${c.weatherPhase}, કાવ્યા દરિયાના બદલાતા રંગને શાંતિથી નિહાળી રહી હતી.`,
      (c) => `${c.location} પાસેના કારખાનામાં ${c.timePhase} લાકડા અને શુદ્ધ તેલની પરિચિત સુગંધ ફેલાયેલી હતી.`,
      (c) => `ધક્કાનાં ભીનાં પગથિયાં પર દેવે ${c.timePhase} માપની દોરી વીંટાળીને લાલ નિશાન તરફ જોયું.`,
      (c) => `જૂના ફળિયાની બારીમાંથી શાંતાબાએ ${c.timePhase} બંદરની હોડીઓનો ધીમો અવાજ સાંભળ્યો.`,
      (c) => `${c.location} તરફ ચડતાં કાવ્યાના હાથમાં સ્વચ્છ કપડામાં વીંટાળેલું ${c.motif} હતું.`,
      (c) => `${c.dateline}ના રોજ ધક્કે બાંધેલી હોડીઓ ${c.timePhase} શાંત પાણીમાં હળવેથી ડોલતી હતી.`,
    ],
    middles: [
      (c) => `“પૂર્વનો પવન વાય ત્યારે માપ બે વાર તપાસવું, કાવ્યા,” હરિલાલે ${c.motif} ચકાસતાં શાંત સ્નેહથી કહ્યું.`,
      (c) => `દેવે નવો નકશો લાકડાના ટેબલ પર પાથરીને સાફ થયેલા પથ્થરના પાયા પર નિશાન કર્યું.`,
      (c) => `કાવ્યાએ બિલોરી કાચથી જોઈને પિત્તળના દાંતાની ઝીણી ધાર ત્રણ હળવા ઘસારે એકદમ લીસી કરી દીધી.`,
      (c) => `“ગામ અફવા વર્ષો સુધી યાદ રાખે, પણ સાચી નોંધ સૌનાં મન હળવાં કરી દે છે,” શાંતાબાએ ચા આપતાં કહ્યું.`,
      (c) => `બંનેએ ${c.dateline}ની નોંધ મેળવીને ભરતીના સમય સાથે લોલકની ચાલ ચકાસી.`,
      (c) => `મીરાએ ધ્યાનથી જોયું કે હરિલાલ કેવી ચોકસાઈથી પિત્તળની કડી વચ્ચે ગોઠવે છે.`,
    ],
    closings: [
      (c) => `નીચે જાળ સમારતા માછીમારોએ મિનારાના અજવાળા તરફ જોઈને સ્નેહથી હાથ ઊંચો કર્યો.`,
      (c) => `કોઈએ મૌન તોડવાની ઉતાવળ ન કરી, કારણ કે ઘડિયાળનો નિયમિત અવાજ જ પૂરતો જવાબ હતો.`,
      (c) => `${c.weatherPhase}, કાવ્યાએ ચોપડો બંધ કરીને અનુભવ્યું કે જૂનો ભાર હવે સાવ ઊતરી ગયો છે.`,
      (c) => `${c.dateline}ની બાજુમાં તેણે આવનારી પેઢી માટે સ્પષ્ટ અને ઈમાનદાર નોંધ લખી રાખી.`,
      (c) => `${c.motif} પોતાની જગ્યાએ પાછું આવતાં જ કારખાનું સાચા અર્થમાં ઘર બની ગયું હતું.`,
      (c) => `હરિલાલે કપડાથી હાથ લૂછીને એકલા ન હોવાનું શાંત સ્મિત વેર્યું.`,
    ],
    paragraphs: [
      (c) =>
        `${c.location} પાસે ${c.timePhase}, ${c.weatherPhase}, કાવ્યા થોડી વાર ઊભી રહીને પથ્થરનાં પગથિયાં સાથે અથડાતાં મોજાંનો લય સાંભળતી રહી. ${c.motif} સાથે જોડાયેલી દરેક નાની વિગત તેને ગામના જૂના સંબંધોની હૂંફ યાદ અપાવતી હતી.`,
      (c) =>
        `લાકડાની સુગંધ અને શુદ્ધ તેલથી ભરેલા કારખાનામાં હરિલાલે ચીપિયો નીચે મૂક્યો અને પિત્તળની ધરી પર તેલનું ટીપું મૂક્યું. “દરિયાના ખારા પવનમાં ઉતાવળે કરેલું કામ ક્યારેય ટકતું નથી, કાવ્યા,” તેઓ શાંત સ્નેહથી બોલ્યા. “ધીરજથી ગોઠવેલો એક-એક ભાગ વર્ષો સુધી સાચો સમય આપે છે.”`,
      (c) =>
        `દેવ ${c.timePhase} નવા નકશા અને માપની નોંધપોથી લઈને કારખાનામાં આવ્યો. બંનેએ લાકડાના ટેબલ પર જૂના અને નવા માપ સરખાવ્યા, જ્યારે બાજુમાં ઉકળતી આદુવાળી ચાની સુગંધ ફેલાઈ રહી હતી.`,
      (c) =>
        `જૂના ફળિયામાં બેસીને શાંતાબાએ શાંત અવાજે કહ્યું, “ગામ ગેરસમજ વર્ષો સુધી યાદ રાખે, પણ સાચી નોંધ અને સાફ દિલ એક દિવસ બધાં મનને ફરી જોડી દે છે.” તે પળે ${c.weatherPhase}.`,
    ],
  },

  zh: {
    part2Chapters: [
      {
        title: '十一月的报时齿轮',
        location: '码头作坊',
        dateline: '十一月二日',
        scenes: [
          [
            '十一月初，干爽的东北风吹得作坊屋顶的木瓦轻轻作响。林微把报时机构的黄铜齿轮按磨损程度排在油布上，每个齿轮旁都用铅笔标好了精确尺寸。林海生端着热茶站在炉边，安静地看着女儿稳健的手法。',
            '“三号小轮上还留着七一年冬天的一道浅痕，”他隔着老花镜缓缓说道，“那年港湾快结冰了，我提着马灯在风里修的。”',
            '“入冬前我们把它重新研磨平整，”林微笑着答道，“再把每一项数据记进新台账，好让以后守塔的人不必凭耳力摸索。”',
          ],
        ],
      },
      {
        title: '南水道的冬前测深',
        location: '测量木艇',
        dateline: '十一月十一日',
        scenes: [
          [
            '清晨平潮时，周远驾驶蓝色木艇贴近南侧旧闸门的石槛。林微坐在船头，将测深锤报出的每一个数字工整写进新海图。清澈的绿水之下，老闸门的石基已经被秋潮冲刷得干干净净。',
            '“东角水深六米二，”周远收起麻绳喊道，“这几天清晨，渔船已经重新安心走南航道出海了。”',
          ],
        ],
      },
      {
        title: '来自日内瓦的信',
        location: '盐巷老宅',
        dateline: '十一月十九日',
        scenes: [
          [
            '周四傍晚，一封贴着瑞士邮票的米色信封放在阿婆的茶桌旁。日内瓦的老师傅在信里温和地写道，她的工作台将一直保留到三月底。',
            '阿婆倒好热茶，柔声说：“这是一份难得的情义。更难得的是，它不催你匆忙作答，让你能听清自己心里的声音。”',
          ],
        ],
      },
      {
        title: '冬至海雾中的钟声',
        location: '八角钟楼',
        dateline: '十二月二十一日',
        scenes: [
          [
            '一年中白昼最短的午后，浓白的海雾三点不到就淹没了防波堤。钟楼上层，林微与父亲仔细检查重锤链条，周远则站在石阶下听辨钟声的穿透力。',
            '四点整，四声清越的铜钟穿透浓雾传向港外，很快，一艘雾中返航的渔船以两声短促的汽笛回礼。',
          ],
        ],
      },
      {
        title: '第二盏台灯',
        location: '青屿港',
        dateline: '一月十六日',
        scenes: [
          [
            '一月中旬，渔家女孩小禾开始每天放学后来作坊学车铜套、修齿肩。林海生嘴上念叨了两天，第三天却默默把自己的备用放大镜放到了小禾的凳子旁。',
          ],
        ],
      },
      {
        title: '春潮与晴空',
        location: '南防波堤',
        dateline: '三月二十二日',
        scenes: [
          [
            '春分大潮涌来时，修缮一新的闸门在涂油铜轴上平稳转动，守住了整座港池的安宁。林微两周前已礼貌婉拒了日内瓦的邀约；正午十二点整，十二声清亮稳重的钟鸣越过碧绿海面，把青屿港带入全新的春天。',
          ],
        ],
      },
    ],
    sceneSubheadings: [
      '码头晨光',
      '修表台前',
      '潮汐簿的页边',
      '防波堤上的交谈',
      '盐巷茶香',
      '钟楼石阶',
      '潮起潮落之时',
      '静夜灯影',
    ],
    timePhases: [
      '黎明微光初现时',
      '上午清朗的海风里',
      '午后平潮的静谧时刻',
      '暮色落满青石码头时',
      '作坊暖黄的台灯下',
      '九点过后港湾沉静下来时',
    ],
    weatherPhases: [
      '带着咸味的海雾正轻拂外堤',
      '清冽的东风把浅滩吹起细碎白浪',
      '柔和的阳光洒在湿润的石板屋顶上',
      '细密的雨丝轻轻敲打着天窗玻璃',
      '通透的冬日空气把海鸥的鸣叫送得很远',
      '低垂的灰云正缓缓移向岬角',
    ],
    motifs: [
      '抛光后的黄铜棘爪',
      '一九五四年的潮汐簿',
      '八角石造钟楼',
      '未曾寄出的蓝纸信',
      '高悬楼顶的青铜大钟',
      '从日内瓦带回的胡桃木工具箱',
    ],
    openings: [
      (c) => `在${c.location}一带，${c.timePhase}，${c.weatherPhase}，林微静静看着海水由青灰转为深绿。`,
      (c) => `${c.location}旁的木屋作坊里，${c.timePhase}，雪松木屑与机油的熟悉气息在暖灯下弥漫开来。`,
      (c) => `湿润的石阶边，周远${c.timePhase}收起测深麻绳，抬头望向航道口的红浮标。`,
      (c) => `盐巷老宅的窗前，阿婆${c.timePhase}静听着港池里缆绳轻轻摩擦的回响。`,
      (c) => `登上通往${c.location}的磨圆石阶时，林微手里捧着油布包好的${c.motif}。`,
      (c) => `${c.dateline}这一天，泊在岸边的渔船${c.timePhase}随着缓潮轻轻起伏。`,
    ],
    middles: [
      (c) => `“起东风的时候，尺寸要量两遍，”林海生边用铜规检查${c.motif}边温和提醒。`,
      (c) => `周远把新绘海图摊在松木桌上，用拇指指着秋潮冲刷干净的旧石槛。`,
      (c) => `林微戴上放大镜，用细油石沉稳地修去齿肩微小的毛刺，再用指尖轻试咬合。`,
      (c) => `“港口记住误会要几十年，但诚实的记录终究会让所有人安心，”阿婆斟着热茶说。`,
      (c) => `两人核对了${c.dateline}的记录，将气压变化与摆锤整日的走时逐项比对。`,
      (c) => `小禾俯身看着林海生在车床上稳稳找正铜套，连一丝颤纹也没有。`,
    ],
    closings: [
      (c) => `码头上补网的渔民望见亮起的表盘与作坊灯光，远远抬手致意。`,
      (c) => `谁也没有急着开口，因为擒纵机构均匀的节拍已经给出了最安稳的回答。`,
      (c) => `窗外仍是${c.weatherPhase}，林微合上皮面本子，只觉尘封多年的往事终于各归其位。`,
      (c) => `在${c.dateline}旁边的空白处，她为三十年后登塔的人留下了明澈的工匠手记。`,
      (c) => `${c.motif}回到原位后，这间作坊不再只是避风港，而是值得长守的家。`,
      (c) => `林海生用麻布擦净双手，露出了不再孤身守灯的匠人独有的平和微笑。`,
    ],
    paragraphs: [
      (c) =>
        `在${c.location}一带，${c.timePhase}，${c.weatherPhase}。林微停下脚步，倾听海水一下一下拍打花岗岩石阶的节拍。每当想起${c.motif}，她都觉得修复精密机芯与解开两代人的心结一样，靠的从来不是急切，而是日复一日的诚意。`,
      (c) =>
        `飘着雪松木屑与机油气息的作坊里，林海生调正铜台灯，把两把磨好的细锉排在零件盘旁。“起东风的时候，尺寸要量两遍，林微，”父亲声音平和，却藏着三十年来难得的温柔，“海盐最会挑剔工匠偷懒的地方。”`,
      (c) =>
        `周远${c.timePhase}拎着折好的雨衣和一卷新海图走进门来。两人在松木桌上摊开测绘图纸，对着煤炉上轻响的水壶，细细核对旧闸门石槛与红浮标之间的水深变化。`,
      (c) =>
        `盐巷老宅里，阿婆双手稳稳捧着青瓷茶杯，缓声说道：“一座港口记住误会要几十年，可只要有人把真凭实据写清楚、把钟修准，人心终究会敞亮起来。”窗外正值${c.weatherPhase}，屋里却格外安稳。`,
    ],
  },
};
