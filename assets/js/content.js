/* English teaching text. UI chrome is translated in i18n.js. */
window.DERM = window.DERM || {};
window.DERM.LESSONS = [
  {
    id: "scope",
    title: "Using the dermoscope",
    html: "<p>Hold the ring on the lesion. Drag to move the field. Zoom until the network or the furrows fill the view. Part hair, wipe gel, kill the glare, and refocus before you name a structure. Pressure blanches red vessels; the button here is only a drawn overlay, not a second photograph.</p><p>Polarised contact needs fluid and touch. Non-contact polarised does not touch the skin. Non-polarised contact is better for milia-like cysts and comedo-like openings. This bank has two metadata-matched pairs (same patient id, site and diagnosis, no shared lesion id). Other images were published in one light only, so the polarised control stays off.</p><p>Open the dermoscope from Drills.</p>"
  },
  {
    id: "nice",
    title: "Urgent referral, ABCDE, ugly duckling",
    html: "<p>NICE NG12 uses a <b>clinical</b> weighted 7-point checklist, not the dermoscopic one. Major features score 2: change in size, irregular shape, irregular colour. Minor features score 1: diameter 7 mm or more, inflammation, oozing, change in sensation. A score of 3 or more, when melanoma is possible, goes on a suspected-cancer pathway. In this trainer that means an urgent dermatology or surgical referral for excision, not a routine slot. Follow the National Guard Hospital pathway; NG12 is the reference used here, not a local protocol pasted over Medina.</p><p>Basal cell carcinoma is referred too, but NG12 does not put every BCC on the same urgent melanoma pathway. Do not use a quiet melanoma checklist to clear arborising vessels.</p><p>ABCDE (Friedman, Rigel, Kopf, 1985): asymmetry, border, colour, diameter, evolution. The ugly-duckling sign (Grob and Bonerandi, 1998) is the mole that does not look like the patient's other moles.</p><p>The dermoscopic 7-point checklist (Argenziano and colleagues, 1998) is a different list: atypical network and blue-white veil score 2; atypical vessels, irregular streaks, irregular dots or globules, irregular blotches and regression score 1; 3 or more is suspicious. Derm7pt distributes images with those labels under CC BY-NC-SA, so those images and scores are not in this app. The 3-point checklist stays the dermoscopic screen you score on each case.</p><p>Short-term digital monitoring, when the lesion is flat, not chaotic, and the history shows no change: photograph now, clinical and dermoscopic, and repeat at 3 months. Refer if it changes.</p>"
  },
  {
    id: "light",
    title: "What you are looking through",
    html: "<p>Dermoscopy is skin-surface microscopy with fluid or polarised light, so the stratum corneum stops glaring and you can see pigment and vessels.</p><ul><li><b>Contact non-polarised</b> uses a glass plate and liquid (alcohol or oil). It is best for the superficial clues of seborrhoeic keratosis: milia-like cysts and comedo-like openings.</li><li><b>Contact polarised</b> touches the skin and uses crossed polarisers. It shows deeper pigment and white shiny structures.</li><li><b>Non-contact polarised</b> does not touch the skin. Useful on face, genitals, infection, or a child. Vessels can look more prominent because you are not compressing them.</li></ul><p>The two images below share a patient id, body site and diagnosis in ISIC, one tagged contact polarised and one non-contact polarised. No shared lesion id was published, so they are a metadata-matched pair, not a proven same-lesion pair.</p>"
  },
  {
    id: "structures",
    title: "Structures worth naming",
    html: "<p>Name the structure before you name the disease.</p><ul><li><b>Pigment network</b> — brown lines and holes. Typical: even, thinning at the edge. Atypical: thick, branched, broken, different from one side to the other.</li><li><b>Dots and globules</b> — small round pigment. Aggregated globules are a melanocytic clue. Dots scattered through a network can be either.</li><li><b>Streaks and pseudopods</b> — radial lines at the edge. A symmetric ring of them is a starburst (Spitz/Reed). An asymmetric cluster is a melanoma clue.</li><li><b>Blue-white structures</b> — blue-white veil (confluent grey-blue over raised tumour) and regression (white scar-like plus pepper-grey dots). Both score on the 3-point checklist.</li><li><b>Vessels</b> — comma (dermal naevus), dotted (Spitz, Bowen), hairpin with white halo (keratosis), arborising (BCC), glomerular, corkscrew, polymorphic (melanoma).</li><li><b>Seborrhoeic keratosis clues</b> — milia-like cysts, comedo-like openings, fissures and ridges, fingerprint, moth-eaten border.</li><li><b>BCC clues</b> — arborising vessels, leaf-like areas, spoke-wheel, large blue-grey ovoid nests, ulceration, shiny white structures.</li><li><b>Dermatofibroma</b> — central white scar-like patch and a delicate network only at the rim.</li><li><b>Haemangioma</b> — red or red-blue lacunes separated by white lines. Thrombosis makes a lacune black.</li></ul><p>Turn labels on under an example. The label is a teaching mark for this MVP, not a dataset segmentation.</p>"
  },
  {
    id: "twostep",
    title: "Two-step algorithm",
    html: "<p>Level 1 decision, then level 2. Based on the consensus approach (Argenziano and colleagues, J Am Acad Dermatol 2003) and the revised two-step algorithm used in dermoscopy teaching (Marghoob and Braun, Arch Dermatol 2010).</p><p><b>Step 1. Is it melanocytic?</b> Yes if you see any of: pigment network, aggregated globules, streaks, homogeneous blue, or a parallel pattern on acral skin. If not, look for a specific non-melanocytic diagnosis:</p><ul><li>Seborrhoeic keratosis — cysts, comedo-like openings, fissures and ridges, fingerprint, moth-eaten border.</li><li>Basal cell carcinoma — arborising vessels, leaf-like areas, spoke-wheels, blue-grey ovoid nests, ulcer.</li><li>Haemangioma or angiokeratoma — lacunes.</li><li>Dermatofibroma — central white scar-like patch plus a peripheral delicate network.</li><li>If none of these fit, do not call it benign. Treat it as melanocytic (or simply refer).</li></ul><p><b>Step 2. Only if melanocytic: benign pattern or suspicious?</b> Benign when one pattern dominates and it is symmetric: reticular, globular, homogeneous, or starburst in the right age. Suspicious when there is more than one pattern (multicomponent), asymmetry of colour or structure, or an organised benign pattern is broken. Chaos and clues (Rosendahl, Cameron, McColl, Wilkinson, Aust Fam Physician 2012) says the same thing in one line: if the lesion is chaotic and it has at least one clue, biopsy or refer.</p>"
  },
  {
    id: "threepoint",
    title: "3-point checklist",
    html: "<p>Soyer, Argenziano, Zalaudek and colleagues (Dermatology 2004; open internet study, Br J Dermatol 2006) built this for non-experts.</p><ol><li>Asymmetry of <em>colour and structure</em>, in one or two axes. Not the outer shape.</li><li>Atypical pigment network.</li><li>Blue-white structures (veil or regression).</li></ol><p>Each present scores 1. <b>Two or more: refer.</b> It is sensitive and not very specific, which is what you want in primary care.</p><p>It misses things. Nodular melanoma may have no network. Acral melanoma may have no network and no veil, only a ridge pattern. A nodular BCC may score 0 and still be a BCC. Use the checklist as well as step 1, not instead of it.</p>"
  },
  {
    id: "acral",
    title: "Acral skin, and the nail gap",
    html: "<p>Palms and soles have furrows and ridges, not a truncal network. Saida and colleagues (Arch Dermatol 2004) showed that early acral melanoma prefers the ridges.</p><ul><li><b>Parallel furrow</b> — pigment in the furrows. The usual benign acral naevus. Variants: lattice (furrows plus crossings), fibrillar (slanted lines, often from pressure).</li><li><b>Parallel ridge</b> — pigment on the ridges. Suspicious for acral melanoma until proved otherwise. Ink, blood, and some congenital lesions can stain ridges; if you are not sure, refer.</li></ul><p>The 3-point checklist was not designed for glabrous skin. A ridge-pattern melanoma can score 1 and still need excision. This bank has histopathology-confirmed acral melanomas and furrow-pattern naevi under CC-0.</p><p><b>Nails.</b> The nail module is separate. A fresh ISIC search still returned no CC-0 or CC-BY dermoscopic image tagged as fingernail or toenail. The module uses Commons clinical photographs (CC BY and CC BY-SA) and original labelled schematics. A wide irregular band, or pigment on the proximal fold, is referred urgently.</p>"
  },
  {
    id: "skin",
    title: "Darker skin",
    html: "<p>Most published dermoscopy atlases are light skin. Pigment on Fitzpatrick IV–VI skin is often more brown than black, networks are harder to see, and the acral and nail sites matter more because melanoma in darker skin is disproportionately acral.</p><p>This build does not invent Fitzpatrick labels. They are used only when ISIC recorded <span class='mono'>fitzpatrick_skin_type</span>.</p><p>The keratinocyte module adds Fitzpatrick IV and V clinical close-ups of actinic keratosis and squamous cell carcinoma under CC-BY, with histopathology. They are badged clinical, not dermoscopy. No CC-0 or CC-BY dermoscopic frame of a specified nail melanoma, or of invasive squamous cell carcinoma on Fitzpatrick V–VI, was found for this round.</p>"
  }
];

window.DERM.PATTERN_INFO = [
  ["reticular", "Reticular", "One network, even, fading at the edge. The common benign naevus on the trunk and limbs."],
  ["globular", "Globular", "Round globules packed across the lesion, often a congenital or dermal naevus. No single image in this bank was labelled globular, because that call was not secure from the files we kept."],
  ["homogeneous", "Homogeneous", "One colour, no network. Blue and uniform: think blue naevus. Pink and uniform is not a free pass."],
  ["starburst", "Starburst", "Streaks all the way round a symmetric lesion. Spitz or Reed. Acceptable to monitor only in a child, in specialist hands. Refer adults."],
  ["multicomponent", "Multicomponent", "Two or more patterns, asymmetric. The suspicious melanocytic pattern. Melanoma until proved otherwise."],
  ["parallel-furrow", "Parallel furrow", "Acral. Pigment in the furrows. Benign pattern."],
  ["parallel-ridge", "Parallel ridge", "Acral. Pigment on the ridges. Suspicious for melanoma."],
  ["lacunes", "Lacunes", "Vascular, not a melanocytic global pattern. Red-blue lagoons. Haemangioma or angiokeratoma."],
  ["cerebriform", "Cerebriform", "Seborrhoeic keratosis. Fissures and ridges, like brain or a stuck-on wart. With cysts and comedo-like openings."],
  ["scar", "Scar-like centre", "Dermatofibroma. White structureless centre, network only at the rim."],
  ["arborising", "Arborising vessels", "Basal cell carcinoma. Thick branching vessels, or leaf-like pigment and blue-grey nests."]
];

window.DERM.PATTERN_QUIZ = [
  { id: "ISIC_1718882", answer: "reticular", options: ["reticular", "globular", "multicomponent", "parallel-ridge"] },
  { id: "ISIC_9611660", answer: "homogeneous", options: ["homogeneous", "reticular", "lacunes", "starburst"] },
  { id: "ISIC_0000199", answer: "starburst", options: ["starburst", "reticular", "parallel-furrow", "cerebriform"] },
  { id: "ISIC_0010369", answer: "multicomponent", options: ["multicomponent", "reticular", "homogeneous", "lacunes"] },
  { id: "ISIC_0010851", answer: "parallel-furrow", options: ["parallel-furrow", "parallel-ridge", "reticular", "globular"] },
  { id: "ISIC_0000290", answer: "parallel-ridge", options: ["parallel-ridge", "parallel-furrow", "lacunes", "scar"] },
  { id: "ISIC_0001115", answer: "lacunes", options: ["lacunes", "homogeneous", "cerebriform", "arborising"] },
  { id: "ISIC_0001104", answer: "cerebriform", options: ["cerebriform", "multicomponent", "scar", "starburst"] },
  { id: "ISIC_2343627", answer: "scar", options: ["scar", "reticular", "lacunes", "parallel-furrow"] },
  { id: "ISIC_0001159", answer: "arborising", options: ["arborising", "lacunes", "homogeneous", "globular"] }
];

window.DERM.COMPARES = [
  {
    a: "ISIC_0010851", b: "ISIC_0000290",
    prompt: "Which lesion follows the parallel ridge pattern and needs excision?",
    answer: "ISIC_0000290",
    note: "Left-to-right in English mode is furrow (benign naevus) then ridge (invasive acral melanoma). Furrow pigment sits in the grooves. Ridge pigment sits on the ridges."
  },
  {
    a: "ISIC_0001104", b: "ISIC_0010369",
    prompt: "Which lesion is the melanoma?",
    answer: "ISIC_0010369",
    note: "Seborrhoeic keratosis has a cerebriform surface and comedo-like openings. The melanoma is multicomponent, with an atypical network and blue-white structure."
  },
  {
    a: "ISIC_0001115", b: "ISIC_0000076",
    prompt: "Which lesion is the nodular melanoma, not the haemangioma?",
    answer: "ISIC_0000076",
    note: "Lacunes are round red-blue spaces with white septa. Nodular melanoma is a chaotic nodule. A single black thrombosed lacune inside an otherwise lacunar lesion is still a haemangioma; a structureless black-blue nodule is not."
  },
  {
    a: "ISIC_2343627", b: "ISIC_0010050",
    prompt: "Which lesion should be excised rather than reassured as a dermatofibroma?",
    answer: "ISIC_0010050",
    note: "Dermatofibroma keeps the white scar-like area in the centre and a delicate network at the rim. The melanoma does not obey that arrangement."
  },
  {
    a: "ISIC_0020958", b: "ISIC_0020959",
    prompt: "Which frame did ISIC tag as contact polarised?",
    answer: "ISIC_0020958",
    note: "Same patient id, site and congenital-naevus diagnosis. No shared lesion id was published. Contact polarised touches the skin; non-contact polarised does not."
  }
];

window.DERM.REFS = [
  { cite: "Pehamberger H, Steiner A, Wolff K. In vivo epiluminescence microscopy of pigmented skin lesions. I. Pattern analysis of pigmented skin lesions. J Am Acad Dermatol. 1987;17:571-583.", use: "Original pattern analysis." },
  { cite: "Argenziano G, Soyer HP, Chimenti S, et al. Dermoscopy of pigmented skin lesions: results of a consensus meeting via the Internet. J Am Acad Dermatol. 2003;48:679-693.", use: "Consensus two-step approach and shared language." },
  { cite: "Soyer HP, Argenziano G, Zalaudek I, et al. Three-point checklist of dermoscopy. A new screening method for early detection of melanoma. Dermatology. 2004;208:27-31.", use: "The 3-point checklist." },
  { cite: "Zalaudek I, Argenziano G, Soyer HP, et al. Three-point checklist of dermoscopy: an open internet study. Br J Dermatol. 2006;154:431-437.", use: "How the checklist performs in non-experts." },
  { cite: "Marghoob AA, Braun R. Proposal for a revised 2-step algorithm for the classification of lesions of the skin using dermoscopy. Arch Dermatol. 2010;146:426.", use: "Revised two-step algorithm. Page as commonly cited; confirm against the PDF before you quote it in a paper." },
  { cite: "Rosendahl C, Cameron A, McColl I, Wilkinson D. Dermatoscopy in routine practice — ‘chaos and clues’. Aust Fam Physician. 2012;41:482-487.", use: "Chaos and clues, written for primary care." },
  { cite: "Saida T, Miyazaki A, Oguchi S, et al. Significance of dermoscopic patterns in detecting malignant melanoma on acral volar skin. Arch Dermatol. 2004;140:1233-1238.", use: "Parallel ridge pattern." },
  { cite: "Kittler H, Marghoob AA, Argenziano G, et al. Standardization of terminology in dermoscopy/dermatoscopy: results of the third consensus conference of the International Dermoscopy Society. J Am Acad Dermatol. 2016;74:1093-1106.", use: "IDS terminology used for structures in the lessons." },
  { cite: "National Institute for Health and Care Excellence. Suspected cancer: recognition and referral. NICE guideline NG12. Weighted 7-point checklist.", use: "Urgent-referral standard used as the reference in this trainer. Not a National Guard Hospital protocol." },
  { cite: "Friedman RJ, Rigel DS, Kopf AW. Early detection of malignant melanoma: the role of physician examination and self-examination of the skin. CA Cancer J Clin. 1985;35:130-151.", use: "ABCDE." },
  { cite: "Grob JJ, Bonerandi JJ. The 'ugly duckling' sign: identification of the common characteristics of nevi in an individual as a basis for melanoma screening. Arch Dermatol. 1998;134:103-104.", use: "Ugly duckling." },
  { cite: "Argenziano G, Fabbrocini G, Carli P, De Giorgi V, Sammarco E, Delfino M. Epiluminescence microscopy for the diagnosis of doubtful melanocytic skin lesions: comparison of the ABCD rule of dermatoscopy and a new 7-point checklist based on pattern analysis. Arch Dermatol. 1998;134:1563-1570.", use: "Dermoscopic 7-point checklist. Taught as a method only. Derm7pt images were not imported." },
  { cite: "International Skin Imaging Collaboration. ISIC Archive. https://www.isic-archive.com/ — images used here under the per-image contributor licence (CC-0 or CC-BY).", use: "Archive photographs. Commons photographs are credited separately under CC BY or CC BY-SA." },
  { cite: "Levit EK, Kagen MH, Scher RK, Grossman M, Altman E. The ABC rule for clinical detection of subungual melanoma. J Am Acad Dermatol. 2000;42:269-274.", use: "Clinical nail-melanoma flags used in the nail module (band, change, digit, extension onto the fold)." },
  { cite: "Ronger S, Touzet S, Ligeron C, et al. Dermoscopic examination of nail pigmentation. Arch Dermatol. 2002;138:1327-1333.", use: "Regular lines versus irregular lines, and blood globules." },
  { cite: "Zalaudek I, Giacomel J, Schmid K, et al. Dermatoscopy of facial actinic keratosis, intraepidermal carcinoma, and invasive squamous cell carcinoma: a progression model. J Am Acad Dermatol. 2012;66:589-597.", use: "Strawberry pattern, red pseudonetwork, and the keratinocyte progression used in the teaching." },
  { cite: "Rosendahl C, Cameron A, Argenziano G, Zalaudek I, Tschandl P, Kittler H. Dermoscopy of squamous cell carcinoma and keratoacanthoma. Arch Dermatol. 2012;148:1386-1392.", use: "White circles, keratin, and hairpin vessels. The white-circle figure in this app is a drawing, not a figure from the paper." },
  { cite: "National Institute for Health and Care Excellence. Suspected cancer: recognition and referral. NICE guideline NG12. Recommendations 1.1.4 and 1.1.5.", use: "Two-week-wait consideration for squamous cell carcinoma, and routine referral for basal cell carcinoma." }
];

window.DERM.ROADMAP = [
  { en: "Dermatologist review of every checklist tick, constructed vignette, hotspot and management key.", ar: "مراجعة طبيب جلدية لكل علامة ولكل قصة عيادة مبنية ولكل قرار." },
  { en: "More Fitzpatrick V–VI dermoscopic images with a specific, histopathology-confirmed diagnosis under CC-0 or CC-BY. This build does not have them.", ar: "المزيد من صور التنظير الجلدي لفيتزباتريك ٥–٦ بتشخيص محدد مؤكد نسيجياً وبرخصة CC-0 أو CC-BY. هذه النسخة لا تملكها." },
  { en: "Nail-unit dermoscopy under CC-0 or CC-BY. The nail module uses clinical photographs and schematics because that search was still empty.", ar: "تنظير وحدة الظفر برخصة CC-0 أو CC-BY. وحدة الظفر تستخدم صوراً سريرية ومخططات لأن ذلك البحث ما زال فارغاً." },
  { en: "True same-lesion polarised and non-polarised pairs with a published lesion id.", ar: "أزواج حقيقية لنفس الآفة بالضوء المستقطب وغير المستقطب مع معرّف آفة منشور." },
  { en: "A dermatologist's edit of the Arabic wording. The teaching text now follows the language button.", ar: "تحرير طبيب جلدية لصياغة العربية. النص التعليمي يتبع الآن زر اللغة." },
  { en: "Globular, lattice and fibrillar examples chosen after a second reader, not guessed.", ar: "أمثلة للنمط الكروي والشبيكة والليفي بعد قارئ ثان، لا بالتخمين." },
  { en: "Merkel cell carcinoma and mucosal sites. Actinic keratosis, Bowen disease and SCC are in the keratinocyte module.", ar: "كارسينوما خلية ميركل والمواقع المخاطية. التقران السفعي وداء بوين والسرطانة الحرشفية في وحدة الخلايا المتقرنة." },
  { en: "A printable Arabic pocket card after the terminology is agreed.", ar: "بطاقة جيب عربية للطباعة بعد الاتفاق على المصطلحات." }
];

window.DERM.NOT_USED = [
  ["HAM10000", "Dermoscopic", "CC BY-NC 4.0", "No commercial use. Many of its images also sit in ISIC under non-commercial licences. Not bundled. The per-image ISIC field was used instead, and CC-BY-NC rows were dropped."],
  ["Fitzpatrick17k", "Clinical atlas photos, not dermoscopy", "CC BY-NC-SA 3.0 (repository statement)", "No commercial use. Images come from DermaAmin and Atlas Dermatologico. Not bundled."],
  ["DDI (Stanford)", "Clinical, not dermoscopy", "Research use agreement", "Personal non-commercial research only. No redistribution, no derivative works. Not bundled."],
  ["PAD-UFES-20", "Smartphone clinical photos, not dermoscopy", "CC BY 4.0 on the Mendeley record, as cited by the dataset paper and mirrors", "Commercial use with attribution would be allowed, but the modality is wrong for a dermoscopy quiz. Not bundled. Darker-skin clinical examples were taken from ISIC CC-BY close-ups instead."],
  ["Derm7pt", "Dermoscopic and clinical, with 7-point labels", "CC BY-NC-SA 4.0", "No commercial use. The 7-point method is cited; the images and the repository code were not reused."],
  ["PH2", "Dermoscopic", "Research and education only", "Redistribution and commercial use are prohibited on the ADDI site. Not bundled."],
  ["Dermofit", "Clinical photographs", "Paid academic licence", "The Edinburgh terms exclude educational and commercial use under that licence. Not bundled."],
  ["POCUS simulator", "Sister project, ultrasound", "No licence file in the repository", "Look and navigation were matched, as asked. Its source was not copied."],
  ["DermaChallenge, YouDermoscopy, Derma-Sim", "Teaching apps", "Proprietary, or no licence, or built on HAM10000", "Not reused."]
];

window.DERM.LABELS = {
  reticular: "Reticular",
  globular: "Globular",
  homogeneous: "Homogeneous",
  starburst: "Starburst",
  multicomponent: "Multicomponent",
  "parallel-furrow": "Parallel furrow",
  "parallel-ridge": "Parallel ridge",
  lacunes: "Lacunes",
  cerebriform: "Cerebriform (SK)",
  scar: "Scar-like centre",
  arborising: "Arborising vessels",
  clinical: "Clinical photo"
};
