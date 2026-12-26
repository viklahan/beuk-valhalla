import type { ManuscriptLanguage, TextDirection } from '../types/manuscript';

export interface SaneStoryLetter {
  dateline: string;
  salutation: string;
  paragraphs: string[];
  signoff: string;
  signature: string;
}

export interface SaneStoryChapter {
  title: string;
  location: string;
  dateline: string;
  /** Scene groups; a tasteful scene break (* * *) is placed between consecutive scenes. */
  scenes: string[][];
  /** Optional in-story epistolary letter woven naturally at the end of the first scene. */
  letter?: SaneStoryLetter;
}

export interface SaneStoryDefinition {
  language: ManuscriptLanguage;
  bcp47: string;
  direction: TextDirection;
  title: string;
  subtitle: string;
  author: string;
  imprint: string;
  edition: string;
  chapterWord: string;
  chapters: SaneStoryChapter[];
  /** Additional companion chapters appended when size === 'full' for a 12-chapter edition. */
  fullExtensionChapters?: SaneStoryChapter[];
}

/**
 * Hand-crafted original literary stories in native, idiomatic prose across flagship languages.
 * Each story features named characters, emotional stakes, dialogue, sensory detail, a turning
 * point, and a complete resolution — with zero seeded mistakes, bugs, or stress-test artifacts.
 */
export const SANE_STORIES: Partial<Record<ManuscriptLanguage, SaneStoryDefinition>> = {
  en: {
    language: 'en',
    bcp47: 'en-US',
    direction: 'ltr',
    title: 'The Salt Clock of Vermeer Quay',
    subtitle: 'A Novel of Tide, Memory, and Returning Home',
    author: 'Eleanor Vance',
    imprint: 'Harbourlight Literary Press',
    edition: 'First Edition',
    chapterWord: 'Chapter',
    chapters: [
      {
        title: 'The Brass Key in the Coat Lining',
        location: 'Vermeer Quay',
        dateline: 'October 14',
        scenes: [
          [
            'The morning ferry slowed past the outer breakwater just as the harbour clock should have struck seven. Amina Lind stood at the wet iron rail with her collar turned up against the salt spray and counted the seconds under her breath. One. Two. Ten. The bronze bell in the octagonal limestone tower remained silent, its gilded hands frozen at twenty minutes past four.',
            'For seven years she had told herself that she had outgrown Vermeer Quay—its narrow fish-smoke alleys, its relentless east wind, and the stubborn silences of the man who had taught her how to file an escapement tooth by hand. In Geneva she had apprenticed under masters who worked behind double-glazed glass where humidity never crept above forty percent. Here, salt ate brass the way winter ate firewood, and every gear required daily forgiveness.',
            'When the gangplank thudded onto the granite pier, only two figures waited beneath the green customs awning: Clara Vester, leaning lightly on her ashwood cane, and a taller man in a weathered navy oilskin whom Amina did not immediately recognise until he stepped forward to take her leather valise.',
            '“You still pack like a travelling watchmaker,” Mateo Solis said, smiling with the quiet restraint she remembered from their teenage summers along the seawall. “Tools on the bottom, sweaters wrapped around the calipers.”',
            '“And you still weigh other people’s luggage before saying hello,” Amina replied, though the tightness in her shoulders eased as she shook his hand. Turning to the older woman, she took Clara’s gloved fingers in both of hers. “Aunt Clara. How long has the tower been stopped?”',
            '“Three weeks this Thursday,” Clara said softly. “Your father climbed to the belfry the night the equinox tide came over the south steps. By morning he had locked the stair door, hung the oil lamp dry, and told the harbour council that the clock had said all it meant to say.”',
          ],
          [
            'The cottage behind the slipway smelled exactly as Amina remembered: cedar shavings, linseed oil, bitter black tea, and the faint metallic tang of heated tallow. Tomas Lind did not rise from his bench when the latch clicked. Sunlight from the high dormer caught the silver stubble along his jaw and the brass loupe resting beside an unfinished pocket watch.',
            '“The ferry was early,” Tomas said without looking up.',
            '“The clock is stopped,” Amina answered, setting her valise by the threshold. “You know the fishing boats still check the north face when the fog rolls off the shoals.”',
            'Tomas set his tweezers down with deliberate care. Only then did he lift his eyes—pale, steady, and far more tired than Amina had braced herself to see. “The boats have radio beacons now, Amina. What they do not have is a reason to remember a storm thirty years ago.”',
            '“Clara wrote that you broke the main arbor,” she said gently. “Let me look at it. I brought the lathe collets you lent me when I left.”',
            'For a long moment he stared at the small walnut box in her hands. “Nothing in that tower is broken,” he said quietly. “I took the ratchet pawls out myself. And if you came all the way from Geneva just to put them back, you should read what I hid behind the dial first.”',
          ],
        ],
      },
      {
        title: 'The Tide Ledger of 1954',
        location: 'The Harbourmaster’s Loft',
        dateline: 'October 15',
        scenes: [
          [
            'Before noon the wind shifted southwest and drove ribbons of mist across the harbour basin. Amina climbed the narrow stone spiral inside the tower alone, the brass key from her father’s drawer cool in her palm. Every third tread bore a crescent worn smooth by decades of leather boots—her grandfather’s, her father’s, and her own when she was small enough to sit beside the weight chute with a sketchbook.',
            'In the mechanism room, dust hung motionless in the grey light from the louvred shutters. The great iron frame stood taller than her shoulder, its spoked wheels coated in a dull film of dried mutton grease. Exactly as Tomas had said, the ratchet pawls lay wrapped in oiled linen on the wooden shelf beside the oilcan. Beneath them rested a slim leather-bound notebook whose spine had split cleanly down the middle.',
            'Amina opened the front cover. The handwriting was neat, slanted, and unmistakable: her grandfather’s harbour tide log for November 1954. Yet tucked between the pages for November seventeenth and eighteenth was a folded sheet of blue foolscap written in a firmer, younger version of her father’s hand—a letter he had never posted.',
          ],
          [
            'Downstairs, the heavy oak door creaked open and boots sounded on the lower steps. Amina tucked the ledger under her arm as Mateo emerged onto the landing, carrying two enamel mugs of coffee and a rolled hydrographic chart.',
            '“Clara guessed you would be up here,” Mateo said, handing her a mug. He glanced past her shoulder at the motionless pendulum. “I brought the soundings from the south channel. The council wants to dredge before December, and they asked me to measure the old stone sill at low water.”',
            '“Mateo,” Amina said, holding out the open ledger. “On the night of the 1954 surge, the town plaque says the sea wall gave way at five o’clock because the tide crest arrived an hour ahead of forecast. Look at the tower log.”',
            'Mateo set his coffee on the sill and leaned closer. Beside the date November 18, three lines had been underlined in faded red pencil: Main bell struck four-twenty. Sluice gates still chained. Harbourmaster’s key not at the quay.',
            'The colour drained slightly from Mateo’s face. “My uncle was harbourmaster in fifty-four,” he murmured. “Everyone in Vermeer Quay grew up hearing that the clock ran slow that night—that your grandfather’s mechanism failed to warn the sluice crew in time.”',
            '“It did not run slow,” Amina whispered. “And my father spent thirty years letting the harbour blame our brass instead of naming the man who locked the gatehouse and went home early.”',
          ],
        ],
        letter: {
          dateline: 'Vermeer Quay, 24 November 1954',
          salutation: 'To whoever tends this tower after me,',
          paragraphs: [
            'The committee closed its inquiry today and entered in the parish minutes that the quay clock lagged forty minutes behind Greenwich on the night the breakwater fell. My father signed the paper without arguing, because three families on the lower wharf would have lost their pensions had the truth about the sluice chains reached the ministry.',
            'I am leaving the true transit bearings inside this dial case so that neither the ironwork nor my father’s craft goes down in silence. A clock can bear a false accusation better than a frightened town can, until someone comes along who knows how to mend both.',
          ],
          signoff: 'In quiet faith,',
          signature: 'Tomas Lind',
        },
      },
      {
        title: 'Clara’s Memory of Water',
        location: 'Saltmarsh Lane',
        dateline: 'October 16',
        scenes: [
          [
            'Clara Vester lived in a whitewashed cottage where the garden wall smelled of rosemary and wet slate. Though glaucoma had taken most of her sight ten winters back, she still poured tea without spilling a drop, listening to the pitch of the rising liquid in the porcelain cup.',
            '“So you found the blue sheet,” Clara said before Amina had finished unfolding her coat. “Tomas always swore he would burn it when the council retired the old bell, yet he never could bring a match to anything written on good rag paper.”',
            '“Why did he stop the clock three weeks ago?” Amina asked, sitting opposite her at the scrubbed pine table. “If he kept that secret for thirty years, what changed on the equinox?”',
            '“The dredging contract,” Clara answered calmly. “Mateo’s survey showed that the original sluice foundation is still buried under six feet of silt on the south apron—with the iron padlock still fast around the chain. Once the dredger brings that gate up into daylight, every old fisherman on the quay will recognise whose mark is stamped into the lock.”',
            'Amina stared into her teacup. “Mateo didn’t know. When I showed him the logbook, he looked as if the floor had tilted beneath him.”',
            '“Of course he didn’t know,” Clara said gently. “His uncle paid for Mateo’s schooling in Rotterdam and left him the survey launch. Loyalty is a heavy anchor, Amina. Your father stopped the clock because he thought if the tower fell quiet, the town would finally stop asking about the past. He forgot that silence only makes people listen harder.”',
          ],
          [
            'That afternoon Amina walked the full curve of the breakwater until the wind stung her cheeks. Halfway along the granite parapet she found Mateo crouched beside a brass tripod, sighting across the grey chop toward the red channel buoy. Neither spoke until he closed the notebook and slipped his pencil behind his ear.',
            '“I checked the municipal vault this morning,” Mateo said without looking away from the water. “The original sluice receipt is still there. My uncle signed for the spare chain keys at noon on the eighteenth and never logged them back in.”',
            '“What are you going to put in the council report?” Amina asked.',
            'Mateo turned to face her, the collar of his coat snapping in the gust. “The truth about the sill depth, the submerged masonry, and the locked chain. If I bury it now, I turn your father’s thirty years of silence into my own.” He hesitated, his gaze dropping to the harbour tower rising against the clouds. “Will Tomas forgive either of us for waking the town up?”',
            '“He doesn’t need us to protect him from the truth,” Amina said, surprised by the certainty in her own voice. “He needs someone to stand beside him while the clock runs again.”',
          ],
        ],
      },
      {
        title: 'Oil, Brass, and Cold Iron',
        location: 'The Workshop Behind the Slipway',
        dateline: 'October 17',
        scenes: [
          [
            'Tomas did not turn Amina away when she carried the oiled linen bundle down from the tower and laid the ratchet pawls beside his bench lamp. Instead he poured two small cups of chicory coffee, pushed one across the scarred oak, and examined the worn edge of the primary pawl through his loupe.',
            '“The tip is burnished down by a quarter millimetre,” he observed. “In another winter it would have slipped under heavy sleet.”',
            '“We can re-face it on the lapping plate tonight,” Amina said. “And the escape wheel teeth only need cleaning and fresh bone oil. The frame is sound, Papa. Grandfather built it to outlast every committee in the province.”',
            'Tomas lowered the loupe. For the first time since her arrival, the stubborn line between his eyebrows softened. “You sound like him when you talk about brass. When you took the train to Geneva, I thought you were leaving all of this behind for salon watches that never see rain.”',
            '“I went to Geneva because I thought nothing I fixed here would ever be good enough for you,” Amina said quietly. The words had sat unsaid between them for seven winters, and hearing them aloud in the warm workshop felt less like a wound than an opened window. “Every time I asked about the tower, you changed the subject. I thought you didn’t trust my hands.”',
            'Tomas was silent for a full minute while the coal stove ticked in the corner. “I didn’t trust myself not to pass my bitterness to you,” he admitted at last. “I watched my father carry a slur he never earned, and I didn’t want you standing in that belfry listening to men whisper that Lind clocks always lose time.”',
          ],
          [
            'By nine o’clock the lamp burned bright over two bent heads. Tomas guided the steel lapping block while Amina checked the bevel angle against a brass gauge she had machined in Switzerland. They worked with the effortless rhythm of people who share a trade deeper than conversation—a tap of a file, a nod, the soft hiss of cloth dipped in paraffin.',
            'Near midnight someone knocked lightly at the cottage door. Mateo stood on the wet cobbles with his hat in his hand and a folded council draft inside his coat.',
            '“Mr. Lind,” Mateo said steadily, meeting Tomas’s gaze without flinching. “I finished the channel survey. Tomorrow morning I am entering the locked sluice chain into the harbour record, along with your grandfather’s tide entries from November fifty-four. I wanted you to hear it from me first.”',
            'Tomas studied the younger man for a long, measured breath. Then he stepped aside and gestured toward the stove. “Come in out of the damp, Solis. There is hot water on the kettle, and if we are putting the tower back in order before the storm hits tomorrow night, we will need a second pair of shoulders on the counterweight winch.”',
          ],
        ],
      },
      {
        title: 'The Gale Off the North Shoals',
        location: 'The Octagonal Tower',
        dateline: 'October 18',
        scenes: [
          [
            'By dusk the barometer in the harbour office had dropped eleven millibars in four hours. Whitecaps tore across the outer mole, and the ferry horn sounded twice in the growing darkness as the evening crossing cancelled its final run. Inside the belfry, lanterns swung gently from iron hooks while rain hammered the cedar louvres.',
            'Amina lay flat on the oak catwalk with grease across her knuckles, easing the re-faced ratchet pawl onto its steel stud. Above her, the great cast-iron barrel waited under the tension of three hundred kilograms of lead weights suspended down the central stone shaft.',
            '“Hold the winding drum steady,” she called over the howl of the wind. Mateo braced both hands against the spoked iron crank, his boots planted firmly against the floor cleat, while Tomas watched the escape wheel through the lantern beam.',
            '“Pawl seated,” Amina shouted. “Ease the tension—slowly!”',
            'The iron teeth met with a clean, resonant click. Amina reached up, nudged the long oak pendulum rod four inches to the left, and released it. Tick. Tock. The steady heartbeat of the mechanism returned to the stone room, calm and unhurried against the roaring gale outside.',
          ],
          [
            'Down on the quay, the first fishing trawler coming in ahead of the squall rounded the red headland light. Its skipper, peering through salt-streaked glass toward the dark town, saw the warm amber lamps glow behind the clock’s frosted glass dial for the first time in three weeks.',
            'At precisely eight o’clock, the heavy bronze hammer lifted on its cam and fell against the bell rim. Eight clear notes rolled out over the harbour water, audible even above the surf breaking on the south stones. In Saltmarsh Lane, Clara Vester paused by her window with her hand resting on the sill, counted all eight strokes, and smiled in the dark.',
            'Up in the belfry, Tomas did not speak right away. He listened to the escapement settle into its even cadence, checked the oil film on the pallet jewels, and then placed one weathered hand lightly on Amina’s shoulder.',
            '“Dead true,” he murmured. “Not a fraction of a second lost.”',
          ],
        ],
      },
      {
        title: 'Low Water at Vermeer Quay',
        location: 'The South Breakwater',
        dateline: 'October 19',
        scenes: [
          [
            'Morning broke clear and cold, washing the harbour in pale silver light. The gale had swept the mist cleanly out to sea, leaving gulls wheeling above the calm green water and bright puddles mirroring the limestone tower. At nine o’clock, the harbour council gathered in the timber hall above the fish market, where Mateo laid his hydrographic chart beside the open leather ledger of 1954.',
            'There was no shouting, and no theatrical accusation—only the quiet weight of ink, brass, and long-overdue honesty. The council chairman read Tomas’s father’s tide entries aloud, compared them against Mateo’s underwater bearings of the rusted sluice chain, and entered an addendum into the municipal register clearing the tower clock and its maker of every fault from that night.',
            'Outside on the granite steps afterward, old fishermen who had avoided Tomas’s eyes for years paused to shake his hand. One asked whether the clock would keep its winter chime through December; Tomas looked sideways at his daughter and said that depended entirely on whether the best horologist in Vermeer Quay intended to stay past Sunday.',
          ],
          [
            'At low tide Amina walked down to the slipway where Mateo was coiling his sounding line into a cedar chest. The air smelled of wet kelp and fresh bread drifting up from the bakery on Market Street.',
            '“My workshop in Geneva offered me a partnership next spring,” Amina told him, watching the harbour ripples catch the sun. “But they already have six master watchmakers behind double glass. Vermeer Quay only has one clock tower, and its keeper refuses to oil the upper bearings without complaining about his knees.”',
            'Mateo grinned, looping the final fathom over the brass cleat. “So you are staying?”',
            '“For the winter, at least,” Amina said. “Long enough to rebuild the strike train, teach my father how to accept help without grumbling, and see what the south channel looks like when the spring tides come in.”',
            'Above them, the gilded hands slid calmly onto the half-hour, and a single crisp chime drifted across the open water—steady, true, and finally free of the past.',
          ],
        ],
      },
    ],
  },

  mr: {
    language: 'mr',
    bcp47: 'mr-IN',
    direction: 'ltr',
    title: 'कोकण किनाऱ्यावरचे दीपगृह',
    subtitle: 'भरती, आठवणी आणि नात्यांची एक कादंबरी',
    author: 'विभावरी देशमुख',
    imprint: 'सागरतीर साहित्य प्रकाशन, पुणे',
    edition: 'प्रथम आवृत्ती',
    chapterWord: 'प्रकरण',
    chapters: [
      {
        title: 'खाडीतला थांबलेला दिवा',
        location: 'जयगड खाडी, रत्नागिरी',
        dateline: '१४ ऑक्टोबर',
        scenes: [
          [
            'सकाळची कोकण रेल्वे रत्नागिरी स्थानकावर थांबली तेव्हा बाहेर पाऊस नुकताच ओसरला होता. मृणाल कुलकर्णीने आपली चामड्याची बॅग खांद्यावर घेतली आणि ओल्या फलाटावरून बाहेर पडली. सात वर्षांनंतर ती पुन्हा कोकणात परतली होती. मुंबईच्या गजबजलेल्या अभियांत्रिकी कार्यालयात तिला कधीच शांतता जाणवली नव्हती, पण इथल्या ओल्या मातीचा आणि समुद्राच्या खाऱ्या वाऱ्याचा गंध नाकात जाताच तिचे मन क्षणभर थबकले.',
            'जयगड खाडीकडे जाणारी बस वळणावळणाच्या रस्त्यावरून धावू लागली. दोन्ही बाजूंना हिरवेगार आंबे, फणस आणि कातळावरून झिरपणारे छोटे झरे दिसत होते. खाडीच्या टोकाशी असलेले दगडी दीपगृह दुरून दिसताच मृणालच्या डोळ्यांत जुन्या आठवणी तरळल्या. पण आज त्या दीपगृहाचा मोठा फिरता दिवा शांत होता.',
            'धक्क्यावर उतरल्यावर तिला घ्यायला सारंग देसाई उभा होता. खांद्यावर जुनी कापडी पिशवी आणि हातात काळी छत्री घेऊन तो मंद हसला. “सात वर्षांनी आलीस, पण बॅगेत अजूनही पुस्तके आणि मोजमापाची साधनेच जास्त असतील ना?” सारंगने मिश्कीलपणे विचारले.',
            '“आणि तू अजूनही खाडीतल्या प्रत्येक होडीचा हिशेब तोंडपाठ ठेवतोस का?” मृणालने हसून प्रत्युत्तर दिले. मग ती गंभीर झाली. “सारंग, दीपगृहाचा दिवा किती दिवसांपासून बंद आहे?”',
            '“गेल्या तीन आठवड्यांपासून,” सारंग हळू आवाजात म्हणाला. “आश्विन महिन्याच्या मोठ्या भरतीच्या रात्री माधवराव वर मनोऱ्यात गेले होते. सकाळी खाली आले तेव्हा त्यांनी जिन्याचे कुलूप लावले आणि बंदर अधिकाऱ्यांना सांगितले की आता हा दिवा पुन्हा पेटणार नाही.”',
          ],
          [
            'वाड्याच्या ओसरीवर पाय ठेवताच जुन्या सागवानी लाकडाचा आणि तुळशीच्या पानांचा परिचित वास आला. आजी सुमित्रा झोपाळ्यावर बसून सुपारी कातरत होत्या. मृणालचा आवाज ऐकताच त्यांनी चष्मा नाकावर सरकवला आणि प्रेमाने तिला जवळ घेतले.',
            'आतल्या खोलीत माधवराव कुलकर्णी जुन्या पितळी दिव्याचे चाक स्वच्छ करत बसले होते. मृणाल दारात उभी राहिली तरी ते काही क्षण बोलले नाहीत. त्यांच्या चेहऱ्यावर वयाच्या सुरकुत्यांपेक्षा जास्त काहीतरी न बोललेल्या दुःखाची सावली होती.',
            '“बाबा, मी आले आहे,” मृणाल हळू म्हणाली. “दीपगृहाचे मुख्य चक्र बिघडले आहे असे आजीने पत्रात लिहिले होते. मला एकदा ते पाहू द्या. मी मुंबईहून नवीन गिअर आणि साधने आणली आहेत.”',
            'माधवरावांनी हातातील फडके टेबलावर ठेवले आणि तिच्याकडे पाहिले. “दीपगृहात काहीही बिघडलेले नाही, मृणाल. मी स्वतःच मुख्य कळ काढून ठेवली आहे. आणि ते पुन्हा सुरू करण्यापूर्वी तुला त्या जुन्या नोंदवहीत काय लिहिले आहे ते वाचावे लागेल.”',
          ],
        ],
      },
      {
        title: '१९७८ ची जुनी नोंदवही',
        location: 'दीपगृहाचा मनोरा',
        dateline: '१५ ऑक्टोबर',
        scenes: [
          [
            'दुसऱ्या दिवशी सकाळी मृणाल एकटीच दीपगृहाच्या गोल दगडी पायऱ्या चढून वर गेली. प्रत्येक पायरीवर तिच्या आजोबांच्या आणि वडिलांच्या पावलांच्या खुणा जणू दगडात कोरल्या गेल्या होत्या. वरच्या काचेच्या खोलीत वाऱ्याची शांत शीळ ऐकू येत होती. मधोमध असलेला भव्य पितळी दिवा धूळ खात शांत उभा होता.',
            'बाजूच्या लाकडी कपाटात तेल लावलेल्या फडक्यात गुंडाळलेली मुख्य कळ ठेवली होती. आणि तिच्या खालीच कापडी बांधणीची एक जुनी नोंदवही होती. मृणालने हळुवारपणे पाने उलटली. तिच्या आजोबांच्या सुवाच्य अक्षरात प्रत्येक रात्रीच्या भरती-ओहोटीच्या वेळा आणि वाऱ्याचा वेग नोंदवलेला होता.',
            'नोव्हेंबर १९७८ च्या पानामध्ये एक दुमडलेले निळे पत्र सापडले. त्यावर तिच्या वडिलांचे तरुणपणीचे ठसठशीत अक्षर होते. त्या पत्राच्या वरच्या कोपऱ्यात लाल पेन्सिलीने एक ओळ अधोरेखित केली होती: “रात्री दोन वाजता दिवा पूर्ण प्रकाशात होता. धोक्याची घंटा तीन वेळा वाजली. पण खाडीचे दार बंद राहिले.”',
          ],
          [
            'पायऱ्यांवरून पावलांचा आवाज आला. सारंग हातात दोन पितळी पेल्यांत गरम चहा आणि बंदराचा नवीन नकाशा घेऊन वर आला. “आजीने सांगितले तू इथेच असशील,” तो म्हणाला.',
            'मृणालने ते निळे पत्र आणि नोंदवही त्याच्यासमोर धरली. “सारंग, गावात सगळेजण आजही म्हणतात की १९७८ च्या वादळात दीपगृहाचा दिवा वेळेत पेटला नाही म्हणून तीन मच्छीमार होड्या खडकावर आदळल्या. पण आजोबांची नोंदवही वेगळेच सत्य सांगते.”',
            'सारंगने काळजीपूर्वक ती ओळ वाचली. त्याच्या चेहऱ्यावरचा रंग क्षणभर उतरला. “त्या रात्री धक्क्यावरची पाळी माझ्या काकांची होती,” तो मंद आवाजात म्हणाला. “माझ्या लहानपणापासून घरात कधीच त्या रात्रीचा विषय निघाला नाही. सगळेजण या जुन्या दीपगृहालाच दोष देत राहिले.”',
            '“आणि माझ्या बाबांनी तीस वर्षे गप्प राहून गावाचे टोमणे सहन केले,” मृणालचे डोळे पाणावले. “कारण त्यांना कोणाच्याही कुटुंबाची बदनामी करायची नव्हती.”',
          ],
        ],
        letter: {
          dateline: 'जयगड खाडी, २८ नोव्हेंबर १९७८',
          salutation: 'माझ्यानंतर या दीपगृहाची काळजी घेणाऱ्याला,',
          paragraphs: [
            'चौकशी समितीने आज अंतिम अहवाल नोंदवला आणि त्यात असे लिहिले की वादळाच्या रात्री दीपगृहाचा दिवा अर्धा तास बंद पडला होता. माझ्या वडिलांनी त्या कागदावर शांतपणे सही केली, कारण जर सत्य बाहेर आले असते तर किनाऱ्यावरच्या दोन गरीब कुटुंबांचा आधार तुटला असता.',
            'पण या पितळी यंत्रावर आणि माझ्या वडिलांच्या प्रामाणिकपणावर खोटा डाग कायमचा राहू नये म्हणून मी खरी नोंद या कपाटात जपून ठेवली आहे. कधीतरी योग्य वेळ येईल तेव्हा सत्य स्वतःच प्रकाश दाखवेल.',
          ],
          signoff: 'शांत विश्वासाने,',
          signature: 'माधवराव कुलकर्णी',
        },
      },
      {
        title: 'आजीच्या आठवणींचा किनारा',
        location: 'कुलकर्णी वाडा, जयगड',
        dateline: '१६ ऑक्टोबर',
        scenes: [
          [
            'संध्याकाळी अंगणात पारिजातकाचा मंद सुगंध पसरला होता. आजी सुमित्रा आणि मृणाल ओसरीवर बसल्या होत्या. समुद्राच्या लाटांचा आवाज दूरवरून संथपणे येत होता.',
            '“आजी, जर बाबांनी तीस वर्षे हे गुपित जपले, तर तीन आठवड्यांपूर्वी अचानक दिवा बंद का केला?” मृणालने विचारले.',
            'आजींनी दीर्घ श्वास घेतला. “नव्या बंदरासाठी खाडीतला गाळ उपसण्याचे काम सुरू झाले आहे, बाळा. गेल्या महिन्यात पाण्याखालून जुन्या साखळीचे गंजलेले कुलूप आणि खाडीच्या दाराचा लोखंडी कडी-कोयंडा वर आला. त्यावर कोणाची खूण आहे हे गावातल्या जुन्या खलाशांना लगेच कळणार होते. माधवला वाटले की दीपगृह शांत केले तर जुने दिवस कोणी उकरून काढणार नाही.”',
            '“पण गप्प राहून सत्य लपत नाही, आजी,” मृणाल म्हणाली. “त्यामुळे फक्त माणसे एकमेकांपासून दूर जातात. मी सात वर्षे मुंबईत राहूनही बाबांशी नीट बोलू शकले नाही, कारण मला वाटायचे त्यांना माझ्या कामावर विश्वास नाही.”',
            'आजींनी तिच्या डोक्यावरून मायेने हात फिरवला. “त्यांना तुझ्यावर पूर्ण विश्वास आहे, मृणाल. त्यांना फक्त भीती होती की तुलाही या गावाच्या जुन्या रागाचा त्रास सहन करावा लागेल.”',
          ],
          [
            'संध्याकाळी सारंग पुन्हा वाड्यावर आला. त्याच्या हातात बंदराच्या जुन्या दप्तराची नक्कल होती. “मृणाल, मी आज तहसील कार्यालयात जुन्या नोंदी तपासल्या,” तो ठामपणे म्हणाला. “माझ्या काकांनी त्या रात्री किल्ल्या नेल्या होत्या याची नोंद अजूनही तिथे आहे. उद्या ग्रामसभेत आणि बंदर बैठकीत मी हा खरा अहवाल मांडणार आहे.”',
            '“सारंग, तुझ्या घरच्यांना वाईट वाटेल,” मृणाल म्हणाली.',
            '“खोट्या गोष्टीवर उभे राहिलेले नाव कधीच टिकत नाही,” सारंग शांतपणे म्हणाला. “माधवरावांनी तीस वर्षे दुसऱ्यांसाठी मान खाली घातली. आता सत्य स्वीकारण्याची वेळ माझी आहे.”',
          ],
        ],
      },
      {
        title: 'तेल, पितळ आणि संवादाचा पूल',
        location: 'वाड्याची कार्यशाळा',
        dateline: '१७ ऑक्टोबर',
        scenes: [
          [
            'रात्रीच्या शांततेत मृणालने कपाटातून आणलेली मुख्य कळ वडिलांच्या टेबलावर ठेवली. माधवरावांनी काही न बोलता दिवा जवळ ओढला आणि भिंगातून त्या कळीच्या दातांची तपासणी केली.',
            '“एका बाजूची धार किंचित झिजली आहे,” ते म्हणाले. “समुद्राच्या खारेपणाने थोडी कसर सोडली आहे.”',
            '“आपण आत्ताच ती घासून नीट करू शकतो, बाबा,” मृणालने आपली पाना-पक्कड बाहेर काढत म्हटले. “या दीपगृहाची रचना आजोबांनी इतकी मजबूत केली आहे की अजून पन्नास वर्षे हे चक्र अखंड फिरू शकेल.”',
            'माधवरावांनी भिंग खाली ठेवले आणि पहिल्यांदाच त्यांच्या ओठांवर हलकेसे स्मित आले. “तू अगदी तुझ्या आजोबांसारखी बोलतेस. मला वाटले होते मोठ्या शहरात गेल्यावर तुला या जुन्या पितळी यंत्राचा विसर पडला असेल.”',
            '“मी कधीच विसरले नाही, बाबा,” मृणालचा आवाज किंचित गहिवरला. “फक्त तुम्ही कधी मन मोकळे करून बोलला नाहीत म्हणून मी दूर गेले.”',
            'माधवरावांनी तिचा हात हातात घेतला. “चूक माझीच होती, बाळा. जुन्या जखमा लपवताना मी तुलाच दुखावले. चल, आज आपण दोघे मिळून ही कळ पुन्हा सज्ज करूया.”',
          ],
          [
            'रात्री उशिरापर्यंत दोघांनी मिळून पितळी चाके स्वच्छ केली, नवीन वंगण लावले आणि कळीची धार अचूक बसवली. तेवढ्यात दारावर हलकी थाप पडली. सारंग पावसात भिजलेला होता, पण त्याच्या चेहऱ्यावर शांत निर्धार होता.',
            '“काका,” सारंगने हात जोडून म्हटले, “उद्या मी बंदराच्या बैठकीत १९७८ ची खरी नोंद सादर करणार आहे. तुमच्या वडिलांचा सन्मान परत मिळालाच पाहिजे.”',
            'माधवरावांनी क्षणभर त्याच्याकडे पाहिले आणि मग खांद्यावर प्रेमाने थाप मारली. “आत ये, सारंग. बाहेर वादळ उठणार आहे. उद्या रात्री दीपगृह पुन्हा पेटवायचे आहे, तेव्हा तुझीही मदत लागणार आहे.”',
          ],
        ],
      },
      {
        title: 'आश्विन वादळाची रात्र',
        location: 'जयगड दीपगृह',
        dateline: '१८ ऑक्टोबर',
        scenes: [
          [
            'संध्याकाळ होताच समुद्रावरून काळे ढग दाटून आले. सोसाट्याचा वारा सुटला आणि लाटा खडकांवर जोरजोरात आदळू लागल्या. दूर समुद्रात दोन मच्छीमार नौका किनाऱ्याकडे परतण्यासाठी धडपडत होत्या. दीपगृहाच्या वरच्या खोलीत कंदिलाच्या उजेडात मृणाल, माधवराव आणि सारंग कामाला लागले होते.',
            '“चाक घट्ट धरून ठेव, सारंग!” मृणालने वाऱ्याच्या आवाजात ओरडून सांगितले. तिने अत्यंत कौशल्याने दुरुस्त केलेली मुख्य कळ आत सरकवली आणि स्क्रू घट्ट केला.',
            '“आता हळूहळू वजन सोडा, बाबा!”',
            'पितळी दाते अचूक जागेवर बसले. एक स्पष्ट, मधुर आवाज घुमला आणि भव्य काचेचा प्रिज्म संथपणे फिरू लागला. माधवरावांनी मुख्य दिवा पेटवताच सोन्यासारखा तेजस्वी प्रकाशकिरण काळ्याकुट्ट समुद्रावर दूरवर पसरला.',
          ],
          [
            'खाडीच्या तोंडाशी अडकलेल्या मच्छीमार नौकेच्या तांडेलने तो परिचित फिरता प्रकाश पाहिला आणि त्याच्या जीवात जीव आला. त्या प्रकाशाच्या दिशेने नौकेने सुरक्षितपणे खाडीत प्रवेश केला.',
            'घरात ओसरीवर उभ्या असलेल्या आजी सुमित्रा यांनी डोंगरावरचा तो तेजस्वी प्रकाश पाहिला आणि समाधानाने हात जोडले. वर मनोऱ्यात माधवरावांनी मृणालच्या खांद्यावर हात ठेवला. “अचूक गती, अचूक प्रकाश,” ते हळू आवाजात म्हणाले. “तुझ्या आजोबांना आज खूप अभिमान वाटला असता.”',
          ],
        ],
      },
      {
        title: 'नवी सकाळ, शांत किनारा',
        location: 'जयगड धक्का',
        dateline: '१९ ऑक्टोबर',
        scenes: [
          [
            'दुसऱ्या दिवशी सकाळी आकाश स्वच्छ निळे झाले होते. वादळ निवळून गेले होते आणि समुद्राचे पाणी हिरवट निळ्या रंगात चमकत होते. सकाळी नऊ वाजता बंदर कार्यालयात गावातील ज्येष्ठ नागरिक आणि अधिकारी जमले. सारंगने १९७८ ची खरी नोंदवही आणि पाण्याखालून सापडलेल्या साखळीचा अहवाल सर्वांसमोर ठेवला.',
            'कोणताही राग किंवा वाद न होता गावाने सत्य स्वीकारले. बंदर अधिकाऱ्यांनी सरकारी दप्तरात सुधारणा करून माधवरावांच्या वडिलांचा सन्मान अधिकृतपणे नोंदवला. बैठकीनंतर अनेक जुन्या खलाशांनी पुढे येऊन माधवरावांना नमस्कार केला.',
          ],
          [
            'धक्क्यावर परतताना मृणाल आणि सारंग संथ चालत होते. समोरच्या टेकडीवर पांढरे दीपगृह सकाळच्या उन्हात अभिमानाने उभे होते.',
            '“मुंबईला कधी परत जाणार आहेस?” सारंगने हळू विचारले.',
            'मृणालने खाडीच्या लाटांकडे पाहत स्मित केले. “मी मुंबईच्या कंपनीला पत्र पाठवले आहे. कोकणातील जुन्या दीपगृहांचे आणि बंदरांचे आधुनिकीकरण करण्यासाठी इथेच सल्लागार म्हणून काम करण्याचा निर्णय घेतला आहे. बाबा आणि आजी इथे असताना मला दूर जाऊन काय करायचे आहे?”',
            'सारंगच्या चेहऱ्यावर आनंद पसरला. संध्याकाळी पुन्हा दीपगृह पेटण्याची वेळ झाली तेव्हा किनाऱ्यावर फक्त लाटांचा शांत नाद आणि पुन्हा जुळलेल्या नात्यांची उब होती.',
          ],
        ],
      },
    ],
  },

  hi: {
    language: 'hi',
    bcp47: 'hi-IN',
    direction: 'ltr',
    title: 'नीलघाट की घड़ी',
    subtitle: 'नदी, स्मृति और घर लौटने का एक उपन्यास',
    author: 'अरुणिमा मिश्रा',
    imprint: 'नवधारा साहित्य प्रकाशन, प्रयागराज',
    edition: 'प्रथम संस्करण',
    chapterWord: 'अध्याय',
    chapters: [
      {
        title: 'ठहरी हुई सुइयाँ',
        location: 'नीलघाट',
        dateline: '१४ अक्टूबर',
        scenes: [
          [
            'सुबह की पहली रेलगाड़ी जब नीलघाट के छोटे स्टेशन पर रुकी, तब नदी की ओर से हल्का कोहरा उठ रहा था। देविका शर्मा ने अपना चमड़े का बक्सा उतारा और पत्थर के पुराने मंच पर कदम रखा। सात वर्षों बाद वह इस कस्बे में लौटी थी। ऊपर पुराने घंटाघर की पीतल की घड़ी ठीक सवा चार बजे पर रुकी हुई थी और उसकी बड़ी घंटियाँ आज शांत थीं।',
            'बाहर नीम के पेड़ के नीचे कबीर वर्मा खड़ा था। उसके हाथ में पुराने नक्शों का एक बंडल और चेहरे पर वही पुरानी सहज मुस्कान थी। “सात साल दिल्ली में रहकर भी तुम अपने औज़ारों का बक्सा साथ लेकर चलती हो?” कबीर ने पूछा।',
            '“और तुम आज भी नदी के पानी का स्तर बिना नापे चाय नहीं पीते?” देविका ने हँसकर कहा, फिर अचानक गंभीर हो गई। “कबीर, घंटाघर की घड़ी कब से बंद है?”',
            '“तीन सप्ताह से,” कबीर धीरे से बोला। “पिछली बाढ़ की चेतावनी के बाद पंडित रघुनाथ जी मीनार पर चढ़े थे। सुबह उतरे तो ताला लगा दिया और नगर समिति को कह दिया कि अब यह घड़ी दोबारा नहीं चलेगी।”',
          ],
          [
            'आँगन में कदम रखते ही तुलसी और धूप की जानी-पहचानी गंध मिली। दादी कमला ने देविका को देखते ही गले लगा लिया। भीतर बरामदे में रघुनाथ शर्मा एक पुरानी जेबघड़ी के छोटे पुर्जे सँवार रहे थे। देविका को देखकर उन्होंने चश्मा उतारा और शांत स्वर में कहा, “आ गईं बेटी? अगर तुम सिर्फ घंटाघर की मरम्मत करने आई हो, तो पहले ऊपर रखी पुरानी बही पढ़ लेना।”',
          ],
        ],
      },
      {
        title: '१९८२ की बाढ़ बही',
        location: 'घंटाघर की ऊपरी कोठरी',
        dateline: '१५ अक्टूबर',
        scenes: [
          [
            'दोपहर से पहले देविका अकेली घंटाघर की संकरी सीढ़ियाँ चढ़कर ऊपर पहुँची। पीतल के विशाल पहिये शांत खड़े थे और मुख्य पेंच एक तेल लगे कपड़े में लिपटा रखा था। उसके नीचे चमड़े की जिल्द वाली एक पुरानी बही थी, जिसमें उसके दादाजी ने वर्षों तक नदी के जलस्तर और घंटाघर के समय का लेखा-जोखा लिखा था।',
            'अक्टूबर १९८२ के पन्ने के बीच एक नीला कागज़ मुड़ा हुआ रखा था। उस पर लाल स्याही से लिखा था: “भोर के चार बजकर बीस मिनट पर घंटाघर ने चेतावनी का घंटा बजाया। बाँध का फाटक बंद रहा क्योंकि चाबी चौकी पर नहीं थी।”',
            'तभी सीढ़ियों पर कबीर के कदमों की आहट सुनाई दी। देविका ने बही उसकी ओर बढ़ा दी। पढ़ते ही कबीर का चेहरा शांत और गंभीर हो गया। “उस रात फाटक की जिम्मेदारी मेरे ताऊजी की थी,” वह धीमे स्वर में बोला। “सारा कस्बा आज तक यही मानता रहा कि तुम्हारे दादाजी की घड़ी पीछे चल रही थी, इसलिए समय पर खबर नहीं मिली।”',
          ],
        ],
        letter: {
          dateline: 'नीलघाट, २५ अक्टूबर १९८२',
          salutation: 'जो भी मेरे बाद इस घड़ी की देखभाल करे,',
          paragraphs: [
            'जाँच समिति ने आज लिख दिया कि बाढ़ की रात घंटाघर की घड़ी आधे घंटे पीछे थी। मेरे पिताजी ने बिना विरोध किए कागज़ पर हस्ताक्षर कर दिए, ताकि घाट पर काम करने वाले दो परिवारों की रोज़ी न छिने।',
            'मैंने सही समय और जलस्तर का प्रमाण इस पीतल के बक्से में सुरक्षित रख दिया है। समय आने पर सच अपने आप सामने आ जाएगा।',
          ],
          signoff: 'विश्वास सहित,',
          signature: 'रघुनाथ शर्मा',
        },
      },
      {
        title: 'दादी की चुप्पी का अर्थ',
        location: 'पुराना आँगन, नीलघाट',
        dateline: '१६ अक्टूबर',
        scenes: [
          [
            'शाम को आँगन में चाय के साथ दादी कमला ने देविका को पूरी बात बताई। “नदी के नए पुल की खुदाई में पिछले महीने पुराना लोहे का फाटक और जंजीर मिली है, बिटिया। उस ताले पर पुरानी मुहर साफ दिखती है। रघुनाथ को लगा कि अगर घंटाघर शांत हो जाए तो लोग पुराना किस्सा भूल जाएँगे।”',
            '“चुप रहने से घाव नहीं भरते, दादी,” देविका ने कहा। “मैं सात साल यही सोचती रही कि पिताजी को मेरे काम पर भरोसा नहीं है।”',
            'उसी शाम कबीर नगर अभिलेखागार से पुरानी रसीद की प्रति लेकर आया। “देविका, कल सुबह मैं समिति के सामने सच्ची रिपोर्ट रखूँगा। तीस साल का झूठा बोझ अब और नहीं ढोया जा सकता।”',
          ],
        ],
      },
      {
        title: 'लैंप की रोशनी में दो हाथ',
        location: 'रघुनाथ जी की कार्यशाला',
        dateline: '१७ अक्टूबर',
        scenes: [
          [
            'रात के सन्नाटे में देविका ने मुख्य पेंच पिताजी की मेज़ पर रखा। रघुनाथ जी ने उसे ध्यान से देखा और बोले, “किनारा थोड़ा घिस गया है। इसे बारीक रेती से ठीक करना होगा।”',
            '“मैं कर देती हूँ, पिताजी,” देविका ने शांत स्वर में कहा। दोनों ने कई घंटों तक साथ मिलकर पीतल के पहिये साफ किए और नया तेल लगाया। सात वर्षों की दूरी धीरे-धीरे उस शांत काम के बीच घुलती चली गई।',
            '“मैंने तुम्हें कभी कमतर नहीं समझा, देविका,” रघुनाथ जी ने पहली बार मन की बात कही। “बस मैं नहीं चाहता था कि तुम भी इस कस्बे के तानों का बोझ उठाओ।”',
          ],
        ],
      },
      {
        title: 'तूफानी रात का घंटा',
        location: 'नीलघाट घंटाघर',
        dateline: '१८ अक्टूबर',
        scenes: [
          [
            'शाम होते-होते नदी पर तेज हवा और मूसलाधार बारिश शुरू हो गई। मीनार के भीतर लालटेन की रोशनी में देविका, रघुनाथ जी और कबीर ने मिलकर मुख्य पेंच बैठाया। जैसे ही देविका ने भारी पेंडुलम को हल्का धक्का दिया, टिक-टॉक की जानी-पहचानी ध्वनि पूरे पत्थर के कमरे में गूँज उठी।',
            'रात आठ बजते ही काँसे के बड़े घंटे ने आठ स्पष्ट स्वर पूरे कस्बे और नदी के घाट तक फैला दिए। नाव खींचते मल्लाहों ने मीनार की रोशनी देखकर राहत की साँस ली। रघुनाथ जी ने बेटी के कंधे पर हाथ रखा और बोले, “एकदम सटीक। एक पल भी इधर-उधर नहीं।”',
          ],
        ],
      },
      {
        title: 'निर्मल प्रभात',
        location: 'नीलघाट का पत्थर का घाट',
        dateline: '१९ अक्टूबर',
        scenes: [
          [
            'अगली सुबह धूप निकल आई थी और नदी का पानी शांत बह रहा था। नगर समिति की बैठक में कबीर ने १९८२ की सही बही और नई सर्वेक्षण रिपोर्ट प्रस्तुत की। समिति ने सर्वसम्मति से पुराने अभिलेख में सुधार किया और रघुनाथ जी के परिवार का सम्मान लौटाया।',
            'घाट की सीढ़ियों पर टहलते हुए कबीर ने पूछा, “क्या तुम अगले सप्ताह दिल्ली लौट जाओगी?”',
            'देविका ने घंटाघर की चमकती सुइयों को देखा और मुस्कुराई। “नहीं। मैंने तय किया है कि इस सर्दी यहीं रहूँगी—पिताजी के साथ नई कार्यशाला शुरू करने और इस कस्बे की पुरानी घड़ियों को फिर से जीवित करने के लिए।”',
          ],
        ],
      },
    ],
  },

  fr: {
    language: 'fr',
    bcp47: 'fr-FR',
    direction: 'ltr',
    title: 'L’Horloge de Brume',
    subtitle: 'Un roman de marée, de mémoire et de retour',
    author: 'Claire Delacroix',
    imprint: 'Éditions du Phare Blanc, Nantes',
    edition: 'Première édition',
    chapterWord: 'Chapitre',
    chapters: [
      {
        title: 'La Clé de Laiton',
        location: 'Port-Saint-Malo',
        dateline: '14 octobre',
        scenes: [
          [
            'Le vapeur du matin ralentit devant la jetée juste au moment où le beffroi aurait dû sonner sept heures. Élise Moreau s’appuya contre le bastingage humide et compta les secondes en silence. Les aiguilles dorées demeuraient figées à quatre heures vingt, muettes face à la brume salée.',
            'Sur le quai de granit l’attendaient Marguerite, appuyée sur sa canne de frêne, et Julien Garnier, un rouleau de cartes hydrographiques sous le bras. « Trois semaines que ton père a verrouillé l’escalier du clocher », murmura Marguerite en serrant la main d’Élise. « Il dit que l’horloge a déjà tout dit. »',
            'Dans l’atelier qui sentait le cèdre et l’huile de lin, Henri Moreau ne leva pas tout de suite les yeux de son établi. « Rien n’est cassé là-haut, Élise », dit-il d’une voix calme. « J’ai retiré les cliquets moi-même. Avant de les remettre, lis ce que j’ai caché derrière le cadran. »',
          ],
        ],
      },
      {
        title: 'Le Registre de 1954',
        location: 'Le Beffroi du Port',
        dateline: '15 octobre',
        scenes: [
          [
            'Dans la chambre du mécanisme, Élise découvrit sous le linge huilé un carnet de marées tenu par son grand-père en novembre 1954, ainsi qu’une lettre bleue écrite de la main de son père. Une phrase soulignée au crayon rouge disait simplement : « La cloche a sonné quatre heures vingt. Les vannes étaient cadenassées. »',
            'Lorsque Julien monta la rejoindre avec deux tasses de café fumant et parcourut ces lignes, son visage se figea. « Mon oncle était capitaine du port cet automne-là », souffla-t-il. « Tout le village a cru pendant trente ans que l’horloge de ton grand-père avait pris du retard. »',
          ],
        ],
        letter: {
          dateline: 'Port-Saint-Malo, 24 novembre 1954',
          salutation: 'À celle ou celui qui veillera sur cette tour,',
          paragraphs: [
            'La commission a inscrit aujourd’hui que l’horloge du quai retardait de quarante minutes la nuit de la grande marée. Mon père a signé sans se défendre afin d’épargner la ruine à trois familles de la digue basse.',
            'Je laisse ici le véritable relevé pour que l’honneur de son métier ne disparaisse pas dans le silence.',
          ],
          signoff: 'Avec patience,',
          signature: 'Henri Moreau',
        },
      },
      {
        title: 'La Mémoire de Marguerite',
        location: 'Rue des Salines',
        dateline: '16 octobre',
        scenes: [
          [
            'Autour d’une théière fumante, Marguerite expliqua pourquoi Henri avait arrêté le balancier : les travaux de dragage venaient de mettre au jour l’ancienne chaîne cadenassée au fond du chenal. « Ton père a cru que le silence apaiserait le port », dit-elle doucement. « Il a oublié que le silence rend les soupçons plus bruyants. »',
            'Sur la jetée, Julien promit à Élise d’inscrire le véritable relevé dans son rapport au conseil maritime. « Je ne peux pas transformer le silence de ton père en mon propre mensonge. »',
          ],
        ],
      },
      {
        title: 'L’Huile et le Cuivre',
        location: 'L’Atelier du Quai',
        dateline: '17 octobre',
        scenes: [
          [
            'Ce soir-là, Élise et son père travaillèrent côte à côte sous la lampe verte de l’établi. Ils repolirent ensemble le bec du cliquet, réglèrent le jeu des roues et laissèrent enfin tomber sept années de malentendus.',
            '« Je ne doutais pas de tes mains », avoua Henri à voix basse. « Je voulais seulement t’éviter l’ombre de ce vieux reproche. » Quand Julien frappa à la porte pour annoncer son rapport du lendemain, Henri lui ouvrit sans rancune et lui tendit une tasse chaude.',
          ],
        ],
      },
      {
        title: 'Le Coup de Vent du Nord',
        location: 'La Tour Octogonale',
        dateline: '18 octobre',
        scenes: [
          [
            'Tandis que la tempête d’automne fouettait les volets du clocher, Élise replaça le cliquet pendant que Julien retenait le tambour de contrepoids. Au moment où le balancier reprit son battement régulier, la lumière ambrée du cadran s’alluma au-dessus des flots noirs.',
            'À huit heures précises, huit coups de bronze traversèrent la pluie jusqu’aux chalutiers qui rentraient au port. Henri posa une main fière sur l’épaule de sa fille : « Juste à la seconde près. »',
          ],
        ],
      },
      {
        title: 'Marée Basse au Soleil',
        location: 'La Jetée Sud',
        dateline: '19 octobre',
        scenes: [
          [
            'Le lendemain matin, devant le conseil réuni au-dessus de la halle, Julien déposa sa carte et le vieux registre de 1954. Le procès-verbal fut corrigé sans colère, rendant enfin justice au nom des Moreau.',
            'Sur la cale ensoleillée, Élise confia à Julien qu’elle resterait à Port-Saint-Malo tout l’hiver pour restaurer la sonnerie avec son père. Au-dessus d’eux, la demie sonna clairement sur la mer apaisée.',
          ],
        ],
      },
    ],
  },

  de: {
    language: 'de',
    bcp47: 'de-DE',
    direction: 'ltr',
    title: 'Die Uhr am Nebelkai',
    subtitle: 'Ein Roman von Gezeiten, Erinnerung und Rückkehr',
    author: 'Katrin Lindner',
    imprint: 'Nordlicht Verlag, Hamburg',
    edition: 'Erste Auflage',
    chapterWord: 'Kapitel',
    chapters: [
      {
        title: 'Der Messingschlüssel',
        location: 'Nebelkai',
        dateline: '14. Oktober',
        scenes: [
          [
            'Die Morgenfähre glitt langsam an der äußeren Mole vorbei, genau zu der Stunde, da die Hafenuhr sieben schlagen sollte. Hannah Becker stand an der feuchten Reling und zählte still die Sekunden. Doch der achteckige Turm blieb stumm, seine vergoldeten Zeiger standen bei zwanzig nach vier.',
            'Am Kai warteten Martha und Lukas Brandt, der Wasserbauingenieur. „Seit drei Wochen schweigt das Werk“, sagte Martha leise. „Dein Vater hat die Turmtür nach der Herbstflut abgeschlossen.“',
            'In der Werkstatt hinter der Werft blickte Friedrich Becker nur kurz von seiner Werkbank auf. „Nichts ist zerbrochen, Hannah. Ich habe die Sperrklinken selbst herausgenommen. Lies erst, was hinter dem Zifferblatt liegt.“',
          ],
        ],
      },
      {
        title: 'Das Gezeitenbuch von 1954',
        location: 'Der Uhrturm',
        dateline: '15. Oktober',
        scenes: [
          [
            'Im Uhrwerkraum fand Hannah unter ölgetränktem Leinen das alte Gezeitenbuch ihres Großvaters und einen blauen Brief ihres Vaters. In verblasstem Rot stand dort: „Glocke schlug vier Uhr zwanzig. Schleusentor noch angekettet.“',
            'Als Lukas die Treppe heraufkam und den Eintrag sah, erblasste er. „Mein Onkel war damals Hafenmeister“, murmelte er. „Dreißig Jahre lang gab die ganze Stadt der Uhr deines Großvaters die Schuld.“',
          ],
        ],
        letter: {
          dateline: 'Nebelkai, 24. November 1954',
          salutation: 'An den, der nach mir diesen Turm hütet,',
          paragraphs: [
            'Der Ausschuss hat heute vermerkt, die Hafenuhr sei in der Sturmnacht vierzig Minuten nachgegangen. Mein Vater schwieg, um drei Familien am unteren Kai vor dem Verlust ihrer Rente zu bewahren.',
            'Ich bewahre die wahren Zeiten hier im Gehäuse auf, damit sein Handwerk nicht im Dunkeln bleibt.',
          ],
          signoff: 'In stiller Hoffnung,',
          signature: 'Friedrich Becker',
        },
      },
      {
        title: 'Marthas Erinnerung',
        location: 'Salzwiesenweg',
        dateline: '16. Oktober',
        scenes: [
          [
            'Bei heißem Tee erklärte Martha, dass die neuen Baggerarbeiten das alte angekettete Schleusentor wieder ans Licht bringen würden. „Dein Vater dachte, wenn die Uhr schweigt, schweigt auch die Vergangenheit.“',
            'Später am Nachmittag versprach Lukas auf der Mole, den wahren Befund ungekürzt in seinen Bericht für den Hafenrat aufzunehmen.',
          ],
        ],
      },
      {
        title: 'Öl, Messing und Vertrauen',
        location: 'Die Werkstatt',
        dateline: '17. Oktober',
        scenes: [
          [
            'Bis tief in die Nacht schliffen Hannah und Friedrich gemeinsam die abgenutzte Sperrklinke nach und ölten das Steigrad. Zwischen dem feinen Klang der Feile löste sich die jahrelange Kälte zwischen Vater und Tochter.',
            '„Ich habe nie an deinem Können gezweifelt“, gestand Friedrich leise. „Ich wollte nur nicht, dass du das alte Misstrauen der Stadt tragen musst.“',
          ],
        ],
      },
      {
        title: 'Der Herbststurm',
        location: 'Die Glockenstube',
        dateline: '18. Oktober',
        scenes: [
          [
            'Während der Nordweststurm gegen die Holzläden schlug, setzten Hannah, Friedrich und Lukas das Werk wieder zusammen. Mit einem ruhigen Klicken griff die Klinke, das Pendel schwang an, und das beleuchtete Zifferblatt leuchtete hinaus auf die dunkle See.',
            'Um acht Uhr trug der Wind acht klare Bronzeschläge bis zu den heimkehrenden Kuttern. „Auf die Sekunde genau“, flüsterte Friedrich.',
          ],
        ],
      },
      {
        title: 'Niedrigwasser im Morgenglanz',
        location: 'Südmole',
        dateline: '19. Oktober',
        scenes: [
          [
            'Am nächsten Morgen berichtigte der Hafenrat anhand von Lukas’ Vermessung und dem Buch von 1954 das alte Protokoll. Alte Fischer drückten Friedrich wortlos die Hand.',
            'Am klaren Wasser sagte Hannah zu Lukas, sie werde den Winter über am Nebelkai bleiben. Über ihnen schlug die Turmuhr hell und frei die halbe Stunde.',
          ],
        ],
      },
    ],
  },

  es: {
    language: 'es',
    bcp47: 'es-ES',
    direction: 'ltr',
    title: 'El Reloj de la Marea',
    subtitle: 'Una novela sobre el mar, la memoria y el regreso',
    author: 'Isabel Mendoza',
    imprint: 'Ediciones Faro del Norte, Vigo',
    edition: 'Primera edición',
    chapterWord: 'Capítulo',
    chapters: [
      {
        title: 'La Llave de Latón',
        location: 'Puerto de la Bruma',
        dateline: '14 de octubre',
        scenes: [
          [
            'El transbordador de la mañana redujo la marcha junto al espigón justo cuando la torre del puerto debía dar las siete. Sofía Navarro observó desde la barandilla húmeda cómo las agujas doradas permanecían detenidas en las cuatro y veinte.',
            'En el muelle la esperaban Doña Carmen y Mateo Ríos, el hidrógrafo del puerto. «Tu padre cerró la torre hace tres semanas», dijo Doña Carmen en voz baja. En el taller, Esteban Navarro apenas levantó la vista de su banco: «Nada está roto, Sofía. Lee primero lo que escondí detrás de la esfera.»',
          ],
        ],
      },
      {
        title: 'El Cuaderno de 1954',
        location: 'La Torre del Reloj',
        dateline: '15 de octubre',
        scenes: [
          [
            'En la cámara del mecanismo, Sofía encontró el cuaderno de mareas de su abuelo junto a una carta azul nunca enviada. En el margen rojo se leía: «La campana dio las cuatro y veinte. La compuerta seguía encadenada.»',
            'Cuando Mateo leyó aquellas palabras, bajó la vista hacia el puerto. «Mi tío era el capitán del puerto aquella noche», confesó. «Todos creímos durante treinta años que el reloj se había atrasado.»',
          ],
        ],
        letter: {
          dateline: 'Puerto de la Bruma, 24 de noviembre de 1954',
          salutation: 'A quien cuide esta torre después de mí,',
          paragraphs: [
            'La junta escribió hoy que el reloj se retrasó cuarenta minutos la noche de la tormenta. Mi padre calló para que tres familias del muelle bajo no perdieran su sustento.',
            'Dejo aquí la hora verdadera para que la honradez de su oficio no se pierda para siempre.',
          ],
          signoff: 'Con serena esperanza,',
          signature: 'Esteban Navarro',
        },
      },
      {
        title: 'La Memoria de Doña Carmen',
        location: 'Calle de las Salinas',
        dateline: '16 de octubre',
        scenes: [
          [
            'Mientras servía té caliente, Doña Carmen explicó que el nuevo dragado del canal sacaría a la luz el viejo candado de la compuerta. En el malecón, Mateo prometió a Sofía incluir la verdad completa en su informe oficial.',
          ],
        ],
      },
      {
        title: 'Aceite, Bronce y Palabras',
        location: 'El Taller del Muelle',
        dateline: '17 de octubre',
        scenes: [
          [
            'Aquella noche, Sofía y su padre pulieron juntos el trinquete bajo la lámpara del taller. Entre el suave roce de la lima se deshizo por fin la distancia de siete inviernos. «Nunca dudé de tu talento», dijo Esteban. «Solo temía dejarte en herencia un rencor ajeno.»',
          ],
        ],
      },
      {
        title: 'La Galerna del Norte',
        location: 'El Campanario',
        dateline: '18 de octubre',
        scenes: [
          [
            'Mientras el temporal azotaba los postigos, Sofía ajustó el trinquete con ayuda de Mateo y Esteban. El péndulo retomó su latido sereno y la esfera iluminada guio a los pesqueros hacia el abrigo del muelle. A las ocho en punto, ocho campanadas claras resonaron sobre las olas.',
          ],
        ],
      },
      {
        title: 'Marea Baja en el Puerto',
        location: 'El Espigón Sur',
        dateline: '19 de octubre',
        scenes: [
          [
            'A la mañana siguiente, el consejo corrigió el acta de 1954 y devolvió al nombre de los Navarro el respeto merecido. Junto al agua tranquila, Sofía le dijo a Mateo que se quedaría todo el invierno para restaurar la sonería con su padre.',
          ],
        ],
      },
    ],
  },

  ja: {
    language: 'ja',
    bcp47: 'ja-JP',
    direction: 'ltr',
    title: '潮汐の時計台',
    subtitle: '潮風と記憶、帰郷の物語',
    author: '白石 栞',
    imprint: '瀬戸内文学舎',
    edition: '初版',
    chapterWord: '章',
    chapters: [
      {
        title: '止まった針と真鍮の鍵',
        location: '潮見港',
        dateline: '十月十四日',
        scenes: [
          [
            '朝の連絡船が防波堤を回り込むころ、港の時計台は七時を打つはずだった。美咲は湿った手すりに手を添え、霧の向こうに立つ八角形の石造りの塔を見上げた。金色の針は四時二十分を指したまま、ひっそりと止まっていた。',
            '桟橋には千代おばあちゃんと、港の測量技師になった悠真が待っていた。「三週間前の大潮の夜からよ」と千代は静かに言った。「お父さん、塔の階段に鍵をかけてしまったの」',
            '工房で父の健一は、作業台から顔を上げずに言った。「壊れてはいない。俺が自分で爪を外したんだ。戻す前に、文字盤の裏に隠してある帳面を読め」',
          ],
        ],
      },
      {
        title: '昭和二十九年の潮汐記録',
        location: '時計台の機械室',
        dateline: '十月十五日',
        scenes: [
          [
            '翌朝、美咲は一人で螺旋階段を上り、油布の下から祖父の潮汐帳と父の青い手紙を見つけた。赤い鉛筆で引かれた一行には、「四時二十分、鐘は鳴った。水門は鎖で閉じられたまま」と記されていた。',
            'コーヒーを持って上がってきた悠真は、その文字を見て息をのんだ。「あの夜の水門当番は、僕の伯父だったんだ。町のみんなは三十年も、お祖父さんの時計が遅れたせいだと信じていたのに」',
          ],
        ],
        letter: {
          dateline: '潮見港・十一月二十四日',
          salutation: 'この塔を継ぐ者へ',
          paragraphs: [
            '委員会は今日、高潮の夜に時計台が四十分遅れていたと記録した。父は下の浜の三家族を守るため、何も言い返さずに署名した。',
            'しかし真鍮の歯車と父の腕前に濡れ衣を残さぬよう、本当の時刻をここに納めておく。',
          ],
          signoff: '静かな祈りを込めて',
          signature: '健一',
        },
      },
      {
        title: '千代の記憶',
        location: '塩浜通り',
        dateline: '十月十六日',
        scenes: [
          [
            '縁側でお茶を淹れながら、千代は港の浚渫工事で昔の鎖と錠前が海底から見つかったことを話してくれた。「お父さんは、時計を止めれば昔のことも静まると思ったのよ」',
            '防波堤の上で、悠真は明日の港湾会議に測量結果と本当の記録を提出すると約束した。',
          ],
        ],
      },
      {
        title: '油と真鍮の夜',
        location: '船着場の工房',
        dateline: '十月十七日',
        scenes: [
          [
            'その夜、美咲と健一はランプの下で並んで座り、すり減った歯車の爪を丁寧に磨き直した。七年間のぎこちなさは、やすりの静かな音とともに少しずつ解けていった。',
            '「お前の腕を疑ったことなど一度もない」と健一は初めて打ち明けた。「ただ、古い誤解を背負わせたくなかったんだ」',
          ],
        ],
      },
      {
        title: '秋嵐の鐘',
        location: '時計台最上階',
        dateline: '十月十八日',
        scenes: [
          [
            '夕暮れとともに強い北風が吹き始め、雨粒が鎧戸を激しく叩いた。美咲と健一、悠真の三人は力を合わせて爪を戻し、振り子をそっと揺らした。規則正しい刻音が塔に蘇り、文字盤の温かい灯りが暗い海へ広がった。',
            '八時ちょうど、八つの澄んだ鐘の音が嵐の港に響き渡った。健一は娘の肩に手を置き、「一秒の狂いもない」と微笑んだ。',
          ],
        ],
      },
      {
        title: '凪の朝',
        location: '南防波堤',
        dateline: '十月十九日',
        scenes: [
          [
            '翌朝、港湾会議で古い記録は正式に訂正され、祖父の名誉は静かに回復された。穏やかな海を眺めながら、美咲はこの冬も港に残り、父と一緒に時計台を守っていくと悠真に告げた。頭上では澄んだ半時の鐘が青い空へ溶けていった。',
          ],
        ],
      },
    ],
  },

  ar: {
    language: 'ar',
    bcp47: 'ar-SA',
    direction: 'rtl',
    title: 'ساعة الميناء القديم',
    subtitle: 'رواية عن البحر والذاكرة والعودة إلى الوطن',
    author: 'سلمى المنصور',
    imprint: 'دار المنارة للأدب',
    edition: 'الطبعة الأولى',
    chapterWord: 'الفصل',
    chapters: [
      {
        title: 'المفتاح النحاسي',
        location: 'ميناء الساحل القديم',
        dateline: '١٤ أكتوبر',
        scenes: [
          [
            'تباطأت العبّارة الصباحية عند كاسر الأمواج في اللحظة التي كان ينبغي أن تدق فيها ساعة البرج السابعة. وقفت ليلى عند السور الحديدي المبلل برذاذ البحر وعدّت الثواني بصمت، لكن العقارب الذهبية ظلت متوقفة عند الرابعة والثلث.',
            'على الرصيف الحجري كانت الخالة أمينة تنتظرها برفقة طارق، مهندس الميناء. همست أمينة: «أغلق والدك باب البرج منذ ثلاثة أسابيع بعد ليلة المدّ العالي، وقال إن الساعة قالت كل ما لديها.»',
            'في الورشة الصغيرة التي تفوح منها رائحة الأرز والزيت، لم يرفع إبراهيم رأسه فورًا. قال بهدوء: «لم ينكسر شيء في البرج يا ليلى. أنا من نزع الترس بيدي، وقبل أن تعيديه اقرئي ما خبأته خلف الميناء.»',
          ],
        ],
      },
      {
        title: 'دفتر المدّ لعام ١٩٥٤',
        location: 'غرفة الساعة',
        dateline: '١٥ أكتوبر',
        scenes: [
          [
            'صعدت ليلى الدرج الحجري اللولبي وحدها ووجدت تحت قطعة قماش مدهونة بالزيت دفتر المدّ الخاص بجدّها، وبين صفحاته رسالة زرقاء كتبها والدها ولم يرسلها قط. كانت هناك جملة مسطّرة بالأحمر: «دقّ الجرس عند الرابعة والثلث، لكن بوابة القناة بقيت مقفلة بالسلسلة.»',
            'حين صعد طارق وقرأ السطر، شحب وجهه قليلًا وقال: «كان عمي مسؤول الميناء تلك الليلة. ظنّت البلدة ثلاثين عامًا أن ساعة جدّك هي التي تأخرت.»',
          ],
        ],
        letter: {
          dateline: 'الميناء القديم، ٢٤ نوفمبر ١٩٥٤',
          salutation: 'إلى من يرعى هذا البرج من بعدي،',
          paragraphs: [
            'دوّنت اللجنة اليوم أن ساعة الرصيف تأخرت أربعين دقيقة ليلة العاصفة. وقّع أبي الورقة بصمت حتى لا تفقد ثلاث عائلات على الرصيف السفلي رزقها.',
            'أترك هنا التوقيت الحقيقي حتى لا يبقى اسم أبي وصنعته رهينَي الظن إلى الأبد.',
          ],
          signoff: 'بأمل هادئ،',
          signature: 'إبراهيم',
        },
      },
      {
        title: 'ذاكرة الماء',
        location: 'حارة الملح',
        dateline: '١٦ أكتوبر',
        scenes: [
          [
            'أخبرت الخالة أمينة ليلى أن أعمال تنظيف القناة كشفت القفل الحديدي القديم تحت الطمي، فظن إبراهيم أن إيقاف الساعة سيجعل البلدة تنسى الماضي. وعلى الرصيف، وعد طارق ليلى أن يرفع التقرير الصادق كاملًا إلى مجلس الميناء في اليوم التالي.',
          ],
        ],
      },
      {
        title: 'الزيت والنحاس والصدق',
        location: 'ورشة إبراهيم',
        dateline: '١٧ أكتوبر',
        scenes: [
          [
            'جلس إبراهيم وابنته حتى منتصف الليل تحت ضوء المصباح الدافئ يصقلان سنّ الترس النحاسي معًا. وبين صوت المبرد الهادئ تلاشت سنوات الجفاء السبع. قال إبراهيم بصوت خافت: «لم أشك يومًا في مهارتك، كنت أخشى فقط أن تحملي ثقل الماضي مكاني.»',
          ],
        ],
      },
      {
        title: 'ليلة العاصفة البحرية',
        location: 'البرج المثمّن',
        dateline: '١٨ أكتوبر',
        scenes: [
          [
            'مع حلول المساء اشتدت الرياح وتلاطمت الأمواج. تعاونت ليلى وإبراهيم وطارق على إعادة الترس إلى موضعه. ما إن حرّكت ليلى البندول حتى عادت النبضة المنتظمة تملأ الغرفة، وأضاءت واجهة الساعة الدافئة أمام قوارب الصيد العائدة.',
            'وعند الثامنة تمامًا دوّت ثماني دقات صافية فوق البحر. وضع إبراهيم يده على كتف ابنته وقال بابتسامة مطمئنة: «دقيقة إلى آخر ثانية.»',
          ],
        ],
      },
      {
        title: 'صباح صافٍ على الرصيف',
        location: 'كاسر الأمواج الجنوبي',
        dateline: '١٩ أكتوبر',
        scenes: [
          [
            'في الصباح التالي صحّح مجلس الميناء السجل القديم وأعاد لاسم الجدّ حقه أمام الجميع. وعند الماء الهادئ، أخبرت ليلى طارق أنها ستبقى هذا الشتاء في البلدة لتعمل مع والدها وتعيد للبرج بريقه القديم.',
          ],
        ],
      },
    ],
  },

  bn: {
    language: 'bn',
    bcp47: 'bn-BD',
    direction: 'ltr',
    title: 'নদীঘাটের ঘড়ি',
    subtitle: 'জোয়ার, স্মৃতি আর ঘরে ফেরার উপন্যাস',
    author: 'মৈত্রেয়ী সেন',
    imprint: 'নদীতীর সাহিত্য প্রকাশন, কলকাতা',
    edition: 'প্রথম সংস্করণ',
    chapterWord: 'অধ্যায়',
    chapters: [
      {
        title: 'থেমে থাকা কাঁটা',
        location: 'নীলগঞ্জ ঘাট',
        dateline: '১৪ অক্টোবর',
        scenes: [
          [
            'সকালের লঞ্চটা ঘাটে ভেড়ার ঠিক আগে পুরোনো ঘড়িঘরের ঘণ্টা বাজার কথা ছিল। অনন্যা ভেজা রেলিংয়ে হাত রেখে তাকিয়ে দেখল, পিতলের কাঁটা চারটে কুড়িতে থেমে আছে। ঘাটে অপেক্ষা করছিল সৌম্য আর ঠাকুমা সুমিত্রা।',
            '“তিন সপ্তাহ ধরে বাবা ঘড়িঘরের সিঁড়িতে তালা দিয়ে রেখেছেন,” সৌম্য নিচু গলায় বলল। কর্মশালায় ঢুকে অনন্যা দেখল হরিনাথ শান্তভাবে বসে আছেন। “কিছুই ভাঙেনি, অনন্যা,” বাবা বললেন, “চাকা বসানোর আগে ওপরের পুরোনো খাতাটা পড়ে এসো।”',
          ],
        ],
      },
      {
        title: '১৯৭৪ সালের জোয়ার-খাতা',
        location: 'ঘড়িঘরের ওপরতলা',
        dateline: '১৫ অক্টোবর',
        scenes: [
          [
            'তেল মাখানো কাপড়ের নিচে অনন্যা খুঁজে পেল দাদুর লেখা জোয়ারের খাতা আর বাবার না-পাঠানো একটি নীল চিঠি। লাল কালিতে দাগ দেওয়া লাইনে লেখা ছিল: “ভোর চারটে কুড়িতে ঘণ্টা বেজেছিল। বাঁধের দরজা শিকলে বাঁধা ছিল।”',
            'সৌম্য সেই পাতা পড়ে স্তব্ধ হয়ে গেল। “সেই রাতে ঘাটের দায়িত্বে ছিলেন আমার কাকা,” সে বলল। “ত্রিশ বছর সবাই ভেবেছিল তোমাদের ঘড়িটাই ভুল সময় দিয়েছিল।”',
          ],
        ],
        letter: {
          dateline: 'নীলগঞ্জ, ২৪ নভেম্বর ১৯৭৪',
          salutation: 'আমার পরে এই ঘড়িঘরের যে যত্ন নেবে,',
          paragraphs: [
            'তদন্ত কমিটি আজ লিখে দিল যে ঝড়ের রাতে ঘড়ি চল্লিশ মিনিট পিছিয়ে ছিল। তিনটি গরিব পরিবারকে বাঁচাতে আমার বাবা নীরবে সই করেছিলেন।',
            'সত্য সময়টুকু এই বাক্সে রেখে গেলাম, যেন তাঁর কাজের মর্যাদা কোনোদিন হারিয়ে না যায়।',
          ],
          signoff: 'শান্ত বিশ্বাসে,',
          signature: 'হরিনাথ',
        },
      },
      {
        title: 'ঠাকুমার কথা',
        location: 'নদীপাড়ের বারান্দা',
        dateline: '১৬ অক্টোবর',
        scenes: [
          [
            'চায়ের কাপ হাতে ঠাকুমা জানালেন, নদীর পলি কাটার সময় পুরোনো তালা-বাঁধা শিকলটা আবার ভেসে উঠেছে। ঘাটের পাড়ে দাঁড়িয়ে সৌম্য কথা দিল, কালকের সভায় সে সত্য রিপোর্ট জমা দেবে।',
          ],
        ],
      },
      {
        title: 'পিতল আর বিশ্বাসের সন্ধ্যা',
        location: 'কর্মশালা',
        dateline: '১৭ অক্টোবর',
        scenes: [
          [
            'রাত গভীর হওয়া পর্যন্ত বাবা আর মেয়ে পাশাপাশি বসে ক্ষয়ে যাওয়া চাকাটা ঘষে ঠিক করলেন। সাত বছরের নীরবতা কাজের ছন্দে মিলিয়ে গেল। “তোর হাতের ওপর আমার কোনোদিন সন্দেহ ছিল না, মা,” হরিনাথ নরম স্বরে বললেন।',
          ],
        ],
      },
      {
        title: 'ঝড়ের রাতের ঘণ্টাধ্বনি',
        location: 'ঘড়িঘর',
        dateline: '১৮ অক্টোবর',
        scenes: [
          [
            'বাইরে দমকা বাতাস আর বৃষ্টির মধ্যে তিনজনে মিলে চাকা বসাল। পেন্ডুলাম দুলতে শুরু করতেই ঘড়িঘরের আলোকিত মুখ নদীর অন্ধকার চিরে জ্বলে উঠল। রাত আটটায় আটটি স্পষ্ট ঘণ্টাধ্বনি নৌকাগুলোকে নিরাপদ ঘাটের পথ দেখাল।',
          ],
        ],
      },
      {
        title: 'শান্ত সকালের নদী',
        location: 'দক্ষিণ ঘাট',
        dateline: '১৯ অক্টোবর',
        scenes: [
          [
            'পরদিন সকালে সভায় পুরোনো নথি সংশোধন করা হলো এবং দাদুর সম্মান ফিরে এল। রোদ ঝলমলে ঘাটে দাঁড়িয়ে অনন্যা সৌম্যকে জানাল, এই শীতে সে নীলগঞ্জেই থাকছে—বাবার সঙ্গে ঘড়িঘর আর নতুন কর্মশালা গড়ে তুলতে।',
          ],
        ],
      },
    ],
  },

  ta: {
    language: 'ta',
    bcp47: 'ta-IN',
    direction: 'ltr',
    title: 'கடற்கரைக் கடிகாரம்',
    subtitle: 'அலைகள், நினைவுகள் மற்றும் வீடு திரும்புதலின் நாவல்',
    author: 'கலைவாணி சுப்பிரமணியன்',
    imprint: 'அலைகடல் இலக்கிய பதிப்பகம், சென்னை',
    edition: 'முதல் பதிப்பு',
    chapterWord: 'அத்தியாயம்',
    chapters: [
      {
        title: 'நின்றுபோன முட்கள்',
        location: 'நெய்தல் துறைமுகம்',
        dateline: 'அக்டோபர் 14',
        scenes: [
          [
            'காலைப் படகு துறைமுகத்தை நெருங்கியபோது கோபுரக் கடிகாரம் ஏழு மணி அடிக்க வேண்டிய நேரம். காவியா ஈரமான கைப்பிடியைப் பிடித்தபடி பார்த்தாள்; பொன்னிற முட்கள் நான்கு இருபதில் அசையாமல் நின்றன.',
            'கரையில் பாட்டி மீனாட்சியும் துறைமுகப் பொறியாளர் கார்த்திக்கும் காத்திருந்தனர். “மூன்று வாரமாக அப்பா கோபுரப் படிக்கட்டைப் பூட்டிவிட்டார்” என்றான் கார்த்திக். பட்டறையில் சுந்தரம் அமைதியாகச் சொன்னார்: “எதுவும் உடையவில்லை காவியா. சக்கரத்தைப் பொருத்துமுன் மேலே உள்ள பழைய பதிவேட்டைப் படி.”',
          ],
        ],
      },
      {
        title: '1978 ஆம் ஆண்டின் அலைப் பதிவேடு',
        location: 'கடிகாரக் கோபுரம்',
        dateline: 'அக்டோபர் 15',
        scenes: [
          [
            'மேல் அறையில் தாத்தாவின் பழைய அலைப் பதிவேடும் தந்தையின் அனுப்பப்படாத நீலக் கடிதமும் கிடைத்தன. சிவப்புக் கோட்டிட்ட வரியில், “நான்கு இருபதுக்கு மணி ஒலித்தது; மதகுக் கதவு சங்கிலியால் பூட்டப்பட்டிருந்தது” என்று எழுதியிருந்தது.',
            'அதைப் படித்த கார்த்திக் அதிர்ந்தான். “அன்று இரவு பொறுப்பில் இருந்தது என் பெரியப்பா. முப்பது ஆண்டுகளாக உங்கள் தாத்தாவின் கடிகாரம் தாமதமானதாக ஊர் நம்பியது.”',
          ],
        ],
        letter: {
          dateline: 'நெய்தல் துறைமுகம், நவம்பர் 24, 1978',
          salutation: 'எனக்குப் பின் இக்கோபுரத்தைக் காப்பவருக்கு,',
          paragraphs: [
            'புயல் இரவில் கடிகாரம் நாற்பது நிமிடம் பின்தங்கியிருந்ததாகக் குழு பதிவு செய்தது. மூன்று குடும்பங்களைக் காக்க என் தந்தை அமைதியாகக் கையெழுத்திட்டார்.',
            'அவரது உழைப்பின் நேர்மை மறையாமல் இருக்க உண்மை நேரத்தை இங்கே பாதுகாத்து வைக்கிறேன்.',
          ],
          signoff: 'அமைதியான நம்பிக்கையுடன்,',
          signature: 'சுந்தரம்',
        },
      },
      {
        title: 'பாட்டியின் நினைவுகள்',
        location: 'உப்புச்சாலை வீடு',
        dateline: 'அக்டோபர் 16',
        scenes: [
          [
            'துறைமுகத் தூர்வாரும் பணியில் பழைய பூட்டிய சங்கிலி வெளியே வந்ததால் அப்பா கடிகாரத்தை நிறுத்தினார் என பாட்டி கூறினார். மறுநாள் கூட்டத்தில் உண்மை அறிக்கையைச் சமர்ப்பிப்பதாக கார்த்திக் உறுதியளித்தான்.',
          ],
        ],
      },
      {
        title: 'எண்ணெய், பித்தளை மற்றும் நம்பிக்கை',
        location: 'துறைமுகப் பட்டறை',
        dateline: 'அக்டோபர் 17',
        scenes: [
          [
            'அன்றிரவு காவியாவும் தந்தையும் சேர்ந்து தேய்ந்த பற்சக்கரத்தைச் சீரமைத்தனர். ஏழு ஆண்டு இடைவெளி மெதுவாகக் கரைந்தது. “உன் திறமையில் எனக்கு எப்போதும் சந்தேகம் இருந்ததில்லை மகளே” என்று சுந்தரம் மனந்திறந்து சொன்னார்.',
          ],
        ],
      },
      {
        title: 'புயல் இரவின் மணியோசை',
        location: 'கடிகார அறை',
        dateline: 'அக்டோபர் 18',
        scenes: [
          [
            'மழையும் காற்றும் வீசிய இரவில் மூவரும் இணைந்து சக்கரத்தைப் பொருத்தினர். ஊசல் மீண்டும் அசையத் தொடங்கி, எட்டு மணிக்குத் தெளிவான எட்டு மணியோசைகள் கடலில் இருந்த படகுகளுக்கு வழிகாட்டின.',
          ],
        ],
      },
      {
        title: 'தெளிந்த காலைக் கடல்',
        location: 'தெற்குத் துறைமுகம்',
        dateline: 'அக்டோபர் 19',
        scenes: [
          [
            'மறுநாள் துறைமுகக் குழு பழைய பதிவைத் திருத்தி தாத்தாவின் பெயரைக் காத்தது. அமைதியான கடற்கரையில் காவியா, இந்தக் குளிர்காலம் முழுவதும் ஊரிலேயே தங்கி தந்தையுடன் பணியாற்றுவதாக கார்த்திக்கிடம் மகிழ்ச்சியுடன் கூறினாள்.',
          ],
        ],
      },
    ],
  },

  gu: {
    language: 'gu',
    bcp47: 'gu-IN',
    direction: 'ltr',
    title: 'બંદરની ઘડિયાળ',
    subtitle: 'ભરતી, સ્મૃતિ અને ઘરવાપસીની નવલકથા',
    author: 'મૈત્રી પટેલ',
    imprint: 'સમુદ્રતીર સાહિત્ય પ્રકાશન, અમદાવાદ',
    edition: 'પ્રથમ આવૃત્તિ',
    chapterWord: 'પ્રકરણ',
    chapters: [
      {
        title: 'અટકી ગયેલા કાંટા',
        location: 'સોરઠ બંદર',
        dateline: '૧૪ ઓક્ટોબર',
        scenes: [
          [
            'સવારની હોડી ધક્કા પાસે આવી ત્યારે ટાવરની ઘડિયાળે સાત વગાડવાના હતા, પણ પિત્તળના કાંટા સવા ચાર પર સ્થિર હતા. કાવ્યાને લેવા શાંતાબા અને દેવ ઊભા હતા. કારખાનામાં હરિલાલે શાંતિથી કહ્યું, “કંઈ તૂટ્યું નથી, દીકરી. પહેલાં ઉપરનો જૂનો ચોપડો વાંચી આવ.”',
          ],
        ],
      },
      {
        title: '૧૯૭૮નો ભરતી ચોપડો',
        location: 'ઘડિયાળનો મિનારો',
        dateline: '૧૫ ઓક્ટોબર',
        scenes: [
          [
            'ઉપરના ઓરડામાં દાદાનો જૂનો ચોપડો અને પિતાનો ન મોકલાયેલો વાદળી પત્ર મળ્યો. લાલ લીટી નીચે લખ્યું હતું: “ચારે વીસે ઘંટ વાગ્યો હતો. દરવાજાની સાંકળ બંધ હતી.” દેવે તે વાંચીને કહ્યું, “એ રાતે ફરજ પર મારા કાકા હતા. ત્રીસ વર્ષ બધાએ તમારા દાદાની ઘડિયાળને દોષ દીધો.”',
          ],
        ],
        letter: {
          dateline: 'સોરઠ બંદર, ૨૪ નવેમ્બર ૧૯૭૮',
          salutation: 'મારા પછી આ ઘડિયાળની સંભાળ રાખનારને,',
          paragraphs: [
            'સમિતિએ નોંધ્યું કે તોફાનની રાતે ઘડિયાળ ચાળીસ મિનિટ પાછળ હતી. ત્રણ ગરીબ કુટુંબોને બચાવવા મારા પિતાએ મૌન સ્વીકાર્યું.',
            'સાચો સમય અહીં સાચવી રાખ્યો છે જેથી એમની મહેનત પર ખોટો ડાઘ ન રહે.',
          ],
          signoff: 'શાંત શ્રદ્ધા સાથે,',
          signature: 'હરિલાલ',
        },
      },
      {
        title: 'બાની વાત',
        location: 'જૂનું ફળિયું',
        dateline: '૧૬ ઓક્ટોબર',
        scenes: [
          [
            'શાંતાબાએ સમજાવ્યું કે નવા ખોદકામમાં જૂની સાંકળ બહાર આવી હોવાથી હરિલાલે ઘડિયાળ બંધ કરી દીધી હતી. દેવે બીજા દિવસની સભામાં સાચો અહેવાલ રજૂ કરવાનું વચન આપ્યું.',
          ],
        ],
      },
      {
        title: 'પિત્તળ અને વિશ્વાસ',
        location: 'હરિલાલનું કારખાનું',
        dateline: '૧૭ ઓક્ટોબર',
        scenes: [
          [
            'મોડી રાત સુધી પિતા અને પુત્રીએ સાથે મળીને ઘસાયેલું ચક્ર સમાર્યું. સાત વર્ષનું અંતર ઓગળી ગયું. “તારા હાથ પર મને કદી શંકા નહોતી, બેટા,” હરિલાલે સ્નેહથી કહ્યું.',
          ],
        ],
      },
      {
        title: 'તોફાની રાતનો ઘંટ',
        location: 'બંદરનો મિનારો',
        dateline: '૧૮ ઓક્ટોબર',
        scenes: [
          [
            'ભારે પવન અને વરસાદ વચ્ચે ત્રણેયે મળીને ચક્ર ગોઠવ્યું. લોલક ફરતાં જ રાતે આઠ વાગ્યે આઠ સ્પષ્ટ ટકોરા દૂર દરિયામાં હોડીઓ સુધી પહોંચ્યા.',
          ],
        ],
      },
      {
        title: 'ઉજળું પ્રભાત',
        location: 'દક્ષિણ ધક્કો',
        dateline: '૧૯ ઓક્ટોબર',
        scenes: [
          [
            'બીજે દિવસે બંદર સમિતિએ જૂની નોંધ સુધારીને દાદાનું સન્માન પાછું અપાવ્યું. શાંત સમુદ્ર સામે ઊભી રહીને કાવ્યાએ દેવને કહ્યું કે તે આ શિયાળો પિતા સાથે અહીં જ રહેશે.',
          ],
        ],
      },
    ],
  },

  zh: {
    language: 'zh',
    bcp47: 'zh-CN',
    direction: 'ltr',
    title: '潮汐钟楼',
    subtitle: '关于海潮、记忆与归乡的长篇故事',
    author: '沈清禾',
    imprint: '海灯文学出版社',
    edition: '第一版',
    chapterWord: '章',
    chapters: [
      {
        title: '停摆的铜针',
        location: '青屿港',
        dateline: '十月十四日',
        scenes: [
          [
            '清晨的渡轮缓缓绕过防波堤时，港口的钟楼本该敲响七点。林微站在湿润的铁栏旁仰头望去，八角石塔上的镀金指针却停在四点二十分，寂静无声。',
            '码头上等她的是阿婆和港务测量员周远。“从三周前秋分大潮那晚起，你爸就锁了钟楼的楼梯门，”阿婆轻声说。回到修表作坊，林海生没有立刻抬头：“齿轮没坏，是我自己卸了棘爪。想装回去，先看看表盘后面的旧册子。”',
          ],
        ],
      },
      {
        title: '一九五四年的潮汐簿',
        location: '钟楼机房',
        dateline: '十月十五日',
        scenes: [
          [
            '第二天清晨，林微独自登上石阶，在油布下翻出祖父的潮汐簿和父亲未寄出的蓝纸信。红铅笔划出的一行字清晰如昨：“四点二十分正钟已响，闸门铁链仍锁。”',
            '周远端着热茶走上阁楼，看到那行字后神色微变。“那晚值守水闸的是我伯父，”他低声说，“整座小镇三十年来一直以为是你祖父的钟慢了。”',
          ],
        ],
        letter: {
          dateline: '青屿港，一九五四年十一月二十四日',
          salutation: '致后来守护此塔之人：',
          paragraphs: [
            '委员会今日记下，风暴之夜码头大钟慢了四十分钟。家父未曾辩白，只为保住下码头三户人家的生计。',
            '我将真实时刻留在钟箱之内，愿他一生手艺不致长久蒙尘。',
          ],
          signoff: '静候明朝，',
          signature: '林海生',
        },
      },
      {
        title: '阿婆的旧事',
        location: '盐巷老宅',
        dateline: '十月十六日',
        scenes: [
          [
            '阿婆倒着热茶告诉林微，近来航道清淤正要挖出沉在水底的旧闸门与铁锁，父亲以为让钟楼停摆便能平息往事。傍晚在防波堤上，周远向林微承诺，明日会将完整的测绘与实情写入港务报告。',
          ],
        ],
      },
      {
        title: '机油、黄铜与和解',
        location: '码头作坊',
        dateline: '十月十七日',
        scenes: [
          [
            '夜深时，父女俩并肩坐在台灯下，细细打磨磨损的棘爪。锉刀轻响之间，七年的隔阂悄然融化。“我从未怀疑过你的手艺，”林海生轻声说，“只是不想让你背负别人留下的误解。”',
          ],
        ],
      },
      {
        title: '秋夜风暴中的钟声',
        location: '八角钟楼',
        dateline: '十月十八日',
        scenes: [
          [
            '入夜后狂风骤雨袭来，林微、父亲与周远合力装回棘爪，推动沉稳的橡木钟摆。暖黄的表盘灯光再次穿透黑夜，八点整，八声清越的铜钟回荡在海面之上，为归港的渔船指引方向。',
          ],
        ],
      },
      {
        title: '晴朗的退潮清晨',
        location: '南防波堤',
        dateline: '十月十九日',
        scenes: [
          [
            '次日清晨，港务会议依据实测与旧簿更正了当年的记录，老渔民们纷纷向林海生致意。海风清澈，林微微笑着告诉周远，这个冬天她决定留在青屿港，陪父亲把钟楼和作坊一起守下去。',
          ],
        ],
      },
    ],
  },
};

export const HANDCRAFTED_SANE_LANGUAGES = Object.keys(SANE_STORIES) as ManuscriptLanguage[];
