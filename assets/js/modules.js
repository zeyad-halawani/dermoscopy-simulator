/* Nail unit and keratinocyte modules. Photographs keep the licence of the
   source file. Drawings are original schematics, not photographs. */
window.DERM = window.DERM || {};
(function () {
  const D = window.DERM;
  const CC0 = {
    license: "CC-0",
    licenseName: "CC0 1.0",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    attribution: "Anonymous",
    nc: false,
    commercial: true
  };
  const UFES = {
    license: "CC-BY",
    licenseName: "CC BY (ISIC contributor licence, recorded as CC-BY)",
    licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
    attribution: "Federal University of Espírito Santo (UFES)",
    nc: false,
    commercial: true
  };

  function schematic(file) {
    return {
      file: file,
      schematic: true,
      imageType: "schematic",
      dermoscopicType: null,
      license: "schematic",
      licenseName: "Original teaching drawing",
      licenseUrl: "",
      attribution: "Original teaching drawing for this simulator",
      sourceUrl: "https://github.com/zeyad-halawani/dermoscopy-simulator",
      nc: false,
      commercial: true,
      confirm: "Not a photograph",
      fitzpatrick: null,
      sex: null,
      age: null,
      diagnosisPath: ["Schematic illustration"]
    };
  }

  const nailFlags = [
    { id: "hutchinson", en: "Hutchinson sign (pigment on the proximal or lateral fold)", ar: "علامة هتشينسون (Hutchinson sign): صباغ على الطية القريبة أو الجانبية" },
    { id: "wide", en: "Width over 3 mm, or a band that is widening", ar: "عرض أكثر من ٣ مم، أو شريط يزداد عرضاً" },
    { id: "irregular", en: "Irregular lines (broken, or more than one colour or thickness)", ar: "خطوط غير منتظمة (منقطعة، أو أكثر من لون أو ثخن)" },
    { id: "single", en: "A single digit, when the band is new or changing", ar: "إصبع واحد، عندما يكون الشريط جديداً أو متغيراً" },
    { id: "triangle", en: "Triangle, wider at the cuticle than at the free edge", ar: "شكل مثلث، أعرض عند الجليدة منه عند الحافة الحرة" }
  ];
  const nailPatterns = [
    { id: "regular", en: "Regular narrow longitudinal band", ar: "شريط طولي ضيق منتظم" },
    { id: "irregular", en: "Irregular band, melanoma pattern", ar: "شريط غير منتظم، نمط الميلانوما (melanoma)" },
    { id: "haematoma", en: "Subungual haematoma", ar: "ورم دموي تحت الظفر (subungual haematoma)" },
    { id: "ethnic", en: "Multiple regular bands on several nails", ar: "أشرطة منتظمة متعددة على عدة أظافر" }
  ];
  const nailDecisions = [
    { id: "reassure", en: "Reassure, with one baseline photograph", ar: "طمأنة، مع صورة أساس واحدة" },
    { id: "monitor", en: "Photograph now and review", ar: "صوّر الآن ثم راجع" },
    { id: "clinic", en: "Manage in clinic (mark the colour and review as it grows out)", ar: "تدبير في العيادة (علّم حدود اللون وراجعه وهو ينمو للخارج)" },
    { id: "urgent", en: "Urgent referral (suspected nail melanoma)", ar: "تحويل عاجل (اشتباه ميلانوما الظفر)" }
  ];
  const kerPatterns = [
    { id: "strawberry", en: "Actinic keratosis: strawberry pattern or follicular openings", ar: "تقران سفعي (actinic keratosis): نمط الفراولة أو فوهات جريبية" },
    { id: "pseudonetwork", en: "Red pseudonetwork", ar: "شبكة كاذبة حمراء (red pseudonetwork)" },
    { id: "pigmented", en: "Pigmented facial lesion with grey structures", ar: "آفة وجهية مصطبغة مع تراكيب رمادية" },
    { id: "bowen", en: "Bowen: glomerular or coiled vessels and scale", ar: "داء بوين (Bowen): أوعية كبيبية أو ملتفة مع وسفة" },
    { id: "scc", en: "SCC: keratin, hairpin vessels, ulcer, or a keratinising nodule", ar: "سرطانة حرشفية (SCC): كيراتين أو أوعية دبوس الشعر أو تقرح أو عقيدة متقرنة" },
    { id: "bcc", en: "BCC: arborising vessels", ar: "سرطانة قاعدية (BCC): أوعية متفرعة" },
    { id: "clinicalak", en: "Clinical facial keratosis, no dermoscopic frame", ar: "تقران وجهي في صورة سريرية، بلا إطار تنظيري" }
  ];
  const kerDecisions = [
    { id: "clinic", en: "Treat in clinic", ar: "علاج في العيادة" },
    { id: "routine", en: "Routine referral", ar: "تحويل اعتيادي" },
    { id: "urgent", en: "Urgent 2-week-wait referral (NICE NG12)", ar: "تحويل عاجل خلال أسبوعين (NICE NG12)" }
  ];

  function qChoice(id, en, ar, options, answer) {
    return { id: id, kind: "choice", en: en, ar: ar, options: options, answer: answer };
  }
  function qFlags(answer) {
    return {
      id: "flags",
      kind: "flags",
      en: "Which melanoma red flags are present? Leave them all off if none apply.",
      ar: "أي علامات الخطر للميلانوما موجودة؟ اتركها كلها بلا تحديد إن لم تنطبق.",
      options: nailFlags,
      answer: answer
    };
  }
  function nailQs(pattern, flags, decision) {
    return [
      qChoice("pattern", "What is the nail pattern?", "ما نمط الظفر؟", nailPatterns, pattern),
      qFlags(flags),
      qChoice("decision", "What should family medicine do?", "ماذا يفعل طبيب الأسرة؟", nailDecisions, decision)
    ];
  }
  function kerQs(pattern, decision) {
    return [
      qChoice("pattern", "Which pattern is this?", "ما النمط هنا؟", kerPatterns, pattern),
      qChoice("decision", "Primary-care decision under NICE NG12, as used in this trainer.", "قرار الرعاية الأولية وفق NICE NG12 كما يُستخدم في هذا التدريب.", kerDecisions, decision)
    ];
  }

  const cases = [
    {
      id: "NAIL-REGULAR",
      module: "nail",
      title: "Narrow regular band",
      titleAr: "شريط ضيق منتظم",
      file: "assets/img/wiki-longitudinal-melanonychia.jpg",
      imageType: "clinical",
      dermoscopicType: null,
      schematic: false,
      aside: "assets/img/schematic/nail-regular.svg",
      license: "CC-BY",
      licenseName: "CC BY 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
      attribution: "Seungjun Lee & Seokchan Eun",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Longitudinal_melanonychia.png",
      nc: false,
      commercial: true,
      diagnosis: "Longitudinal melanonychia, clinical photograph",
      diagnosisPath: ["Clinical photograph", "Longitudinal melanonychia"],
      confirm: "No pathology report is stored with this Commons file",
      fitzpatrick: null,
      sex: null,
      age: null,
      site: "Thumbnail",
      questions: nailQs("regular", [], "monitor"),
      stem: "One thumbnail has carried a single narrow brown line for about two years. It has not widened. This photograph is clinical, not dermoscopic: the line looks thin and even, and the proximal and lateral folds are not brown. You have no earlier file.",
      stemAr: "ظفر إبهام واحد يحمل خطاً بنياً ضيقاً منذ نحو سنتين. لم يزد عرضه. هذه صورة سريرية لا تنظيرية: الخط يبدو رفيعاً ومنتظماً، والطية القريبة والطيتان الجانبيتان ليستا بنيتين. لا توجد صورة أقدم.",
      explain: "Commons file under CC BY 4.0. It is a clinical photograph of a narrow band, not a dermoscopic frame and not a pathology report. A regular narrow longitudinal band, stable, with no Hutchinson sign, is the benign side of longitudinal melanonychia. One digit by itself does not force an urgent referral when the band is narrow, even and unchanged. Photograph every nail and both folds, and review. Urgent referral if a later look shows irregular lines, width over 3 mm, widening, a triangle, or pigment on the fold. This file cannot show those dermoscopic lines, so do not pretend you have cleared them."
    },
    {
      id: "NAIL-MELANOMA",
      module: "nail",
      title: "Irregular band and Hutchinson sign",
      titleAr: "شريط غير منتظم وعلامة هتشينسون",
      questions: nailQs("irregular", ["hutchinson", "wide", "irregular", "single", "triangle"], "urgent"),
      stem: "One fingernail has changed over four months. There is no injury. The drawing shows a band wider at the cuticle than at the free edge, lines of uneven thickness and colour, and brown pigment on the proximal fold and one lateral fold.",
      stemAr: "ظفر إصبع واحد تغيّر خلال أربعة أشهر. لا توجد إصابة. الرسم يُظهر شريطاً أعرض عند الجليدة منه عند الحافة الحرة، وخطوطاً مختلفة الثخن واللون، وصباغاً بنياً على الطية القريبة وعلى طية جانبية.",
      explain: "Schematic, not a photograph and not a real patient. The red flags for nail-unit melanoma are together: Hutchinson sign, a wide or widening band, irregular lines, a single digit, and a triangle broader at the matrix. NICE NG12 puts suspected melanoma on a suspected-cancer pathway. From family medicine that is an urgent referral, not a clinic biopsy of the nail plate and not a three-month watch."
    },
    {
      id: "NAIL-WIDEN",
      module: "nail",
      title: "Widening triangle, fold still clear",
      titleAr: "مثلث يتسع والطية ما زالت صافية",
      questions: nailQs("irregular", ["wide", "irregular", "single", "triangle"], "urgent"),
      stem: "A new band in one fingernail of a 58-year-old. No trauma. On the drawing the fold skin is not brown, but the band is triangular, wider at the matrix end, and the lines are uneven.",
      stemAr: "شريط جديد في ظفر إصبع واحد لعمر نحو ٥٨ سنة. لا رض. في الرسم جلد الطية ليس بنياً، لكن الشريط مثلث وأعرض عند جهة المطرِق (matrix)، والخطوط غير مستوية.",
      explain: "Schematic. Hutchinson sign is absent, and that must not reassure you. A new, widening, triangular band with irregular lines on one adult digit is managed as nail melanoma until a specialist says otherwise. Urgent referral. A clear proximal fold only rules out one of the flags."
    },
    {
      id: "NAIL-HAEM-PHOTO",
      module: "nail",
      title: "Subungual haematoma, clinical",
      titleAr: "ورم دموي تحت الظفر، صورة سريرية",
      file: "assets/img/wiki-subungual-haematoma.jpg",
      imageType: "clinical",
      dermoscopicType: null,
      schematic: false,
      license: "CC-BY-SA",
      licenseName: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
      attribution: "Callaleo",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Subungal_hematoma_of_the_finger.jpg",
      nc: false,
      commercial: true,
      diagnosis: "Subungual haematoma, clinical photograph",
      diagnosisPath: ["Clinical photograph", "Subungual haematoma"],
      confirm: "No pathology report is stored with this Commons file",
      fitzpatrick: null,
      sex: null,
      age: null,
      site: "Fingernail",
      questions: nailQs("haematoma", [], "clinic"),
      stem: "Three weeks after a door crushed the finger. One nail has a purple-black area. The neighbouring nails are clear. The proximal fold is not stained brown, and the colour has shifted a little toward the free edge.",
      stemAr: "بعد ثلاثة أسابيع من انحصار الإصبع في الباب. ظفر واحد فيه مساحة أرجوانية مسودة. الأظافر المجاورة صافية. الطية القريبة غير مصطبغة بالبني، واللون تحرك قليلاً نحو الحافة الحرة.",
      explain: "Commons clinical photograph, CC BY-SA 4.0, not a dermoscopic frame. Blood after trauma, a blotch rather than a longitudinal band, a clear proximal fold, and colour that grows out, is a subungual haematoma. Manage it in clinic: mark the proximal border and look again in about eight weeks. Round purple globules are the dermoscopic clue and are drawn in the next case, because this file does not show them. If the mark does not grow out, or a band appears, refer urgently."
    },
    {
      id: "NAIL-HAEM-GLOB",
      module: "nail",
      title: "Blood globules, fold clear",
      titleAr: "كريات الدم والطية صافية",
      questions: nailQs("haematoma", [], "clinic"),
      stem: "A toenail after a long walk in tight shoes. The drawing shows purple-red round globules toward the free edge, no longitudinal lines, and no pigment on the proximal fold.",
      stemAr: "ظفر قدم بعد مشي طويل بحذاء ضيق. الرسم يُظهر كريات مستديرة أرجوانية حمراء نحو الحافة الحرة، بلا خطوط طولية، وبلا صباغ على الطية القريبة.",
      explain: "Schematic of the dermoscopic clue. Subungual blood forms globules. It does not make a band of lines from the matrix, and it does not stain the proximal fold. Mark the proximal edge and review in clinic as the nail grows. Globules can be black. Lines, a triangle, or Hutchinson pigment are not blood."
    },
    {
      id: "NAIL-ETHNIC",
      module: "nail",
      title: "Several nails, regular bands",
      titleAr: "عدة أظافر بأشرطة منتظمة",
      illustratedSkin: "darker-drawn",
      questions: nailQs("ethnic", [], "reassure"),
      stem: "Drawn, not photographed: an adult with darker skin has had several thin brown lines on most fingernails since adolescence. They have not changed. No fold is stained. The lines in the drawing are even.",
      stemAr: "رسم لا صورة: بالغ ببشرة أغمق لديه عدة خطوط بنية رفيعة على معظم أظافر اليدين منذ المراهقة. لم تتغير. لا طية مصطبغة. الخطوط في الرسم مستوية.",
      explain: "Schematic of ethnic or racial longitudinal melanonychia. It is not a Fitzpatrick label and not a photograph; no CC-0 or CC-BY dermoscopic nail photograph of this pattern was found. Several nails, multiple narrow regular bands, onset in youth, and clear folds can be reassured, with one baseline set of photographs. A new single-digit band, widening, or a stained fold in the same person is a different decision and is referred urgently."
    },
    {
      id: "KER-STRAWBERRY",
      module: "keratin",
      title: "Strawberry actinic keratosis",
      titleAr: "تقران سفعي بنمط الفراولة",
      file: "assets/img/ISIC_0011632.jpg",
      imageType: "dermoscopic",
      dermoscopicType: "contact non-polarized",
      schematic: false,
      diagnosis: "Actinic keratosis, lichenoid",
      diagnosisPath: ["Indeterminate", "Indeterminate epidermal proliferations", "Solar or actinic keratosis", "Actinic keratosis, Lichenoid"],
      confirm: "histopathology",
      fitzpatrick: null,
      sex: "male",
      age: 70,
      site: "Head and neck, Head, Face, Cheek",
      questions: kerQs("strawberry", "clinic"),
      stem: "About 70-year-old man. A rough red patch on the cheek for a year, not bleeding, not a nodule. Contact non-polarised dermoscopy shows a red background, scale, and small follicular openings.",
      stemAr: "رجل في نحو ٧٠ من العمر. بقعة حمراء خشنة على الخد منذ سنة، بلا نزف وبلا عقيدة. التنظير بالتماس غير المستقطب يُظهر خلفية حمراء ووسفة وفوهات جريبية صغيرة.",
      explain: "Histopathology: lichenoid actinic keratosis, cheek, CC-0. The strawberry pattern is a red background with scale and follicular openings that stand out pale or yellow. A thin, solitary, typical lesion like this can be treated in clinic, with a safety-net to refer if it thickens, ulcerates, or fails to settle. This frame is non-polarised, so it is not claimed as the four-dot rosette sign."
    },
    {
      id: "KER-FOLLICLE",
      module: "keratin",
      title: "Follicular openings, and the rosette sign",
      titleAr: "فوهات جريبية وعلامة الوريدات",
      file: "assets/img/ISIC_0011552.jpg",
      imageType: "dermoscopic",
      dermoscopicType: "contact non-polarized",
      schematic: false,
      aside: "assets/img/schematic/rosettes.svg",
      diagnosis: "Solar or actinic keratosis",
      diagnosisPath: ["Indeterminate", "Indeterminate epidermal proliferations", "Solar or actinic keratosis"],
      confirm: "histopathology",
      fitzpatrick: null,
      sex: null,
      age: 85,
      site: "Head and neck, Head, Face, Oral region",
      questions: kerQs("strawberry", "clinic"),
      stem: "About 85 years old. Sex was not stored. A scaly patch on facial skin at the archive site 'oral region'. The frame shows follicles of skin, not mucosa. Contact non-polarised light: a reddish background and pale follicular openings.",
      stemAr: "عمر نحو ٨٥ سنة. الجنس غير مسجّل. بقعة وسفية على جلد الوجه في موضع الأرشيف «المنطقة الفموية». الإطار يُظهر جريبات الجلد لا المخاطية. ضوء تماسي غير مستقطب: خلفية محمرّة وفوهات جريبية فاتحة.",
      explain: "Histopathology: solar or actinic keratosis, CC-0, contact non-polarised. Pale follicular openings on a red background are the strawberry pattern. The four white dots of a rosette (rosettes) are a polarised-light clue and are drawn beside this case because this photograph does not show them. Rosettes support a keratinising lesion, often an actinic keratosis, and are not specific. A flat lesion with this pattern and no thickness or ulcer can be treated in clinic. A thick or tender one is not."
    },
    {
      id: "KER-PSEUDO",
      module: "keratin",
      title: "Red pseudonetwork",
      titleAr: "الشبكة الكاذبة الحمراء",
      file: "assets/img/ISIC_0012755.jpg",
      imageType: "dermoscopic",
      dermoscopicType: "contact non-polarized",
      schematic: false,
      diagnosis: "Solar or actinic keratosis",
      diagnosisPath: ["Indeterminate", "Indeterminate epidermal proliferations", "Solar or actinic keratosis"],
      confirm: "histopathology",
      fitzpatrick: null,
      sex: "male",
      age: 65,
      site: "Head and neck, Head, Face, Cheek",
      questions: kerQs("pseudonetwork", "clinic"),
      stem: "About 65-year-old man. A flat red rough patch on the cheek. No pigment network and no grey dots. Contact non-polarised dermoscopy shows red skin cut up by pale follicular openings.",
      stemAr: "رجل في نحو ٦٥ من العمر. بقعة حمراء خشنة مسطحة على الخد. لا شبكة صباغية ولا نقط رمادية. التنظير بالتماس غير المستقطب يُظهر جلداً أحمر تقطعه فوهات جريبية فاتحة.",
      explain: "Histopathology: solar or actinic keratosis, CC-0. On the face the follicles make a red pseudonetwork: the 'holes' are the openings, not the holes of a melanocytic network. With no grey dots and no thickness, treat in clinic and review. Grey rhomboids or dots would move this to an urgent referral, because lentigo maligna can share the face."
    },
    {
      id: "KER-GREY",
      module: "keratin",
      title: "Grey dots on the face",
      titleAr: "نقط رمادية على الوجه",
      file: "assets/img/ISIC_0011477.jpg",
      imageType: "dermoscopic",
      dermoscopicType: "contact non-polarized",
      schematic: false,
      diagnosis: "Solar or actinic keratosis",
      diagnosisPath: ["Indeterminate", "Indeterminate epidermal proliferations", "Solar or actinic keratosis"],
      confirm: "histopathology",
      fitzpatrick: null,
      sex: "male",
      age: 60,
      site: "Head and neck, Head, Face, Forehead",
      questions: kerQs("pigmented", "urgent"),
      stem: "About 60-year-old man. A brown mark on the forehead, slowly larger over the year. The frame is not a clean red strawberry pattern: there are grey-brown dots and broken lines.",
      stemAr: "رجل في نحو ٦٠ من العمر. علامة بنية على الجبهة، كبرت ببطء خلال السنة. الإطار ليس نمط فراولة أحمر نظيفاً: فيه نقط بنية رمادية وخطوط منقطعة.",
      explain: "The archive diagnosis is solar or actinic keratosis, histopathology, CC-0. Pigmented actinic keratosis can look like this, and so can lentigo maligna. Grey dots and broken lines on the face are not a lesion to freeze in clinic. NICE NG12 uses the suspected-cancer pathway when melanoma is possible. Urgent referral, even though the stored diagnosis was an actinic keratosis."
    },
    {
      id: "KER-BOWEN-WIKI",
      module: "keratin",
      title: "Bowen, scale and coiled vessels",
      titleAr: "بوين، وسفة وأوعية ملتفة",
      file: "assets/img/wiki-bowen-dermoscopy.jpg",
      imageType: "dermoscopic",
      dermoscopicType: null,
      schematic: false,
      license: "CC-BY-SA",
      licenseName: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
      attribution: "Mohammad2018",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Dermoscopy_pic_of_bowen_disease.jpg",
      nc: false,
      commercial: true,
      diagnosis: "Labelled Bowen's disease by the contributor",
      diagnosisPath: ["Commons contributor label", "Bowen's disease"],
      confirm: "No pathology report is stored with this Commons file",
      fitzpatrick: null,
      sex: null,
      age: null,
      site: "Not recorded",
      questions: kerQs("bowen", "routine"),
      stem: "A slowly enlarging pink scaly patch. No nodule and no ulcer in the history you are given. The dermoscopic frame shows scale and coiled, dotted vessels on a pink background, with a millimetre scale in the photograph.",
      stemAr: "بقعة وردية وسفية تتسع ببطء. لا عقيدة ولا قرحة في القصة المعطاة. إطار التنظير يُظهر وسفة وأوعية ملتفة منقّطة على خلفية وردية، مع مسطرة مليمترية في الصورة.",
      explain: "Commons dermoscopic photograph, CC BY-SA 4.0. The contributor labelled it Bowen's disease. This app has no pathology report for the file, so the label is not treated as histology. Scale plus glomerular or coiled vessels is the Bowen pattern (squamous cell carcinoma in situ). A slow flat patch is a routine dermatology referral in this trainer. Use the two-week-wait pathway if it is growing fast, ulcerated, tender, or you cannot tell it from invasive squamous cell carcinoma. NG12 says consider a suspected-cancer referral for squamous cell carcinoma."
    },
    {
      id: "KER-BOWEN-ISIC",
      module: "keratin",
      title: "Bowen, histopathology",
      titleAr: "بوين، تأكيد نسيجي",
      file: "assets/img/ISIC_0022443.jpg",
      imageType: "dermoscopic",
      dermoscopicType: "contact polarized",
      schematic: false,
      diagnosis: "Squamous cell carcinoma in situ, Bowen's disease",
      diagnosisPath: ["Malignant", "Malignant epidermal proliferations", "Squamous cell carcinoma in situ", "Squamous cell carcinoma in situ, Bowens disease"],
      confirm: "histopathology",
      fitzpatrick: null,
      sex: "male",
      age: 70,
      site: "Upper extremity, Shoulder, Posterior shoulder",
      questions: kerQs("bowen", "routine"),
      stem: "About 70-year-old man. A pink scaly patch on the posterior shoulder for many months, not ulcerated. Contact polarised dermoscopy: scale and fine coiled vessels.",
      stemAr: "رجل في نحو ٧٠ من العمر. بقعة وردية وسفية على الكتف الخلفي منذ أشهر، غير متقرحة. تنظير تماسي مستقطب: وسفة وأوعية دقيقة ملتفة.",
      explain: "Histopathology: squamous cell carcinoma in situ, Bowen's disease, CC-0. Scale and coiled vessels match the Bowen pattern. It is not invasive on this report. Routine referral is the teaching decision for a slow, non-ulcerated patch. Do not treat it as a thin actinic keratosis to freeze and forget, and do not wait for a pigment network. If the same pattern ulcerates or forms a nodule, switch to the two-week-wait pathway."
    },
    {
      id: "KER-SCC",
      module: "keratin",
      title: "Keratin, hairpin vessels, ulcer",
      titleAr: "كيراتين وأوعية دبوس الشعر وقرحة",
      file: "assets/img/ISIC_0021022.jpg",
      imageType: "dermoscopic",
      dermoscopicType: "contact non-polarized",
      schematic: false,
      aside: "assets/img/schematic/white-circles.svg",
      diagnosis: "Squamous cell carcinoma, invasive, keratoacanthoma-type",
      diagnosisPath: ["Malignant", "Malignant epidermal proliferations", "Squamous cell carcinoma, Invasive", "Squamous cell carcinoma, Invasive, Keratoacanthoma-type"],
      confirm: "histopathology",
      fitzpatrick: null,
      sex: "male",
      age: 85,
      site: "Lower extremity, Lower leg, Calf, Posterior calf",
      questions: kerQs("scc", "urgent"),
      stem: "About 85-year-old man. A tender lump on the calf that grew over two months and crusts. Contact non-polarised dermoscopy shows a central yellow-white keratin plug, ulcer, and peripheral hairpin vessels.",
      stemAr: "رجل في نحو ٨٥ من العمر. كتلة مؤلمة على الربلة كبرت خلال شهرين وتتقشر. التنظير بالتماس غير المستقطب يُظهر سدادة كيراتين صفراء بيضاء في المركز، وتقرحاً، وأوعية دبوس الشعر (hairpin vessels) في المحيط.",
      explain: "Histopathology: invasive squamous cell carcinoma, keratoacanthoma type, CC-0. Keratin, ulcer, and hairpin vessels are squamous-cell clues. White circles around follicular keratin are drawn beside the case; this non-polarised frame shows the plug and the vessels more clearly than those circles. NICE NG12: consider a suspected-cancer pathway referral for squamous cell carcinoma. That is the urgent two-week-wait decision. Do not call a growing keratinising nodule a harmless keratoacanthoma from clinic."
    },
    {
      id: "KER-BCC",
      module: "keratin",
      title: "Arborising vessels, not SCC",
      titleAr: "أوعية متفرعة لا سرطانة حرشفية",
      file: "assets/img/ISIC_0001159.jpg",
      imageType: "dermoscopic",
      dermoscopicType: null,
      schematic: false,
      reuse: true,
      diagnosis: "Basal cell carcinoma, nodular",
      diagnosisPath: ["Malignant", "Malignant adnexal epithelial proliferations - Follicular", "Basal cell carcinoma", "Basal cell carcinoma, Nodular"],
      confirm: "histopathology",
      fitzpatrick: null,
      sex: "female",
      age: 80,
      site: "Head and neck, Head, Face, Nose",
      questions: kerQs("bcc", "routine"),
      stem: "About 80-year-old woman. A pearly nodule on the nose that bleeds when the towel catches it. Dermoscopy shows thick branching vessels. There is no keratin plug and no white circle.",
      stemAr: "امرأة في نحو ٨٠ من العمر. عقيدة لؤلؤية على الأنف تنزف حين يمسها المنشفة. التنظير يُظهر أوعية غليظة متفرعة. لا سدادة كيراتين ولا دائرة بيضاء.",
      explain: "The same CC-0 photograph is in the pigmented-lesion bank. Histopathology: nodular basal cell carcinoma. Arborising vessels without keratin point to BCC, which is the differential when a pink nodule might otherwise be called squamous. NICE NG12 asks for a routine referral for suspected BCC, and a two-week-wait only if a delay would matter because of site or size. The nose is a reason to say so in the letter. Family medicine does not usually excise it. A 3-point score of 0 does not clear it."
    },
    {
      id: "KER-SCC-V",
      module: "keratin",
      title: "Ulcer on Fitzpatrick V skin",
      titleAr: "قرحة على بشرة فيتزباتريك ٥",
      file: "assets/img/ISIC_6492984.jpg",
      imageType: "clinical",
      dermoscopicType: null,
      schematic: false,
      diagnosis: "Squamous cell carcinoma, NOS",
      diagnosisPath: ["Malignant", "Malignant epidermal proliferations", "Squamous cell carcinoma, NOS"],
      confirm: "histopathology",
      fitzpatrick: "V",
      sex: "male",
      age: 80,
      site: "Head and neck, Head, Face",
      questions: kerQs("scc", "urgent"),
      stem: "About 80-year-old man, Fitzpatrick V as stored by ISIC. A crusted ulcer on the face that has not healed. This file is a clinical close-up, not dermoscopy.",
      stemAr: "رجل في نحو ٨٠ من العمر، فيتزباتريك ٥ كما سجّله ISIC. قرحة متقشرة على الوجه لم تلتئم. هذا الملف صورة سريرية قريبة لا تنظير جلدي.",
      explain: "Histopathology: squamous cell carcinoma, CC-BY, Federal University of Espírito Santo. Fitzpatrick V. Do not wait for a jet-black colour, and do not score dermoscopic structures on a clinical photograph. A non-healing ulcer on the face is an urgent two-week-wait referral under the NG12 squamous-cell recommendation. Pigment and scale can be subtle on darker skin."
    },
    {
      id: "KER-AK-V",
      module: "keratin",
      title: "Facial keratosis, Fitzpatrick V",
      titleAr: "تقران وجهي، فيتزباتريك ٥",
      file: "assets/img/ISIC_7796428.jpg",
      imageType: "clinical",
      dermoscopicType: null,
      schematic: false,
      diagnosis: "Solar or actinic keratosis",
      diagnosisPath: ["Indeterminate", "Indeterminate epidermal proliferations", "Solar or actinic keratosis"],
      confirm: "histopathology",
      fitzpatrick: "V",
      sex: "female",
      age: 55,
      site: "Head and neck, Head, Face, Nose",
      questions: kerQs("clinicalak", "routine"),
      stem: "About 55-year-old woman, Fitzpatrick V. A small scaly papule on the nose. The file is a clinical close-up. You cannot see vessels or a pseudonetwork.",
      stemAr: "امرأة في نحو ٥٥ من العمر، فيتزباتريك ٥. حطاطة صغيرة وسفية على الأنف. الملف صورة سريرية قريبة. لا تستطيع رؤية الأوعية ولا الشبكة الكاذبة.",
      explain: "Histopathology: solar or actinic keratosis, CC-BY, Fitzpatrick V, nose. A thin actinic keratosis on the arm can be treated in clinic. On the nose, with only a clinical photograph and no dermoscopic frame, do not freeze it today. Routine referral, or dermoscopy first if you can do it in the same clinic and the pattern is then a flat strawberry keratosis. The face hides superficial BCC and early squamous carcinoma in the same scaly papule."
    },
    {
      id: "KER-SCC-ARM",
      module: "keratin",
      title: "Keratin nodule, Fitzpatrick V",
      titleAr: "عقيدة كيراتينية، فيتزباتريك ٥",
      file: "assets/img/ISIC_5598808.jpg",
      imageType: "clinical",
      dermoscopicType: null,
      schematic: false,
      diagnosis: "Squamous cell carcinoma, NOS",
      diagnosisPath: ["Malignant", "Malignant epidermal proliferations", "Squamous cell carcinoma, NOS"],
      confirm: "histopathology",
      fitzpatrick: "V",
      sex: "female",
      age: 55,
      site: "Upper extremity",
      questions: kerQs("scc", "urgent"),
      stem: "About 55-year-old woman, Fitzpatrick V. A scaly pink nodule on the arm with a keratin centre. Clinical close-up, not dermoscopy. It has grown over three months.",
      stemAr: "امرأة في نحو ٥٥ من العمر، فيتزباتريك ٥. عقيدة وردية وسفية على الذراع بمركز كيراتيني. صورة سريرية قريبة لا تنظير. كبرت خلال ثلاثة أشهر.",
      explain: "Histopathology: squamous cell carcinoma, CC-BY, Fitzpatrick V. A growing keratinising nodule is not an actinic keratosis to treat in clinic, on any skin type. Urgent two-week-wait referral. The photograph cannot show hairpin vessels or white circles; the decision uses the history and the nodule."
    },
    {
      id: "KER-AK-IV",
      module: "keratin",
      title: "Flat facial patch, Fitzpatrick IV",
      titleAr: "بقعة وجهية مسطحة، فيتزباتريك ٤",
      file: "assets/img/ISIC_7838720.jpg",
      imageType: "clinical",
      dermoscopicType: null,
      schematic: false,
      diagnosis: "Solar or actinic keratosis",
      diagnosisPath: ["Indeterminate", "Indeterminate epidermal proliferations", "Solar or actinic keratosis"],
      confirm: "histopathology",
      fitzpatrick: "IV",
      sex: "male",
      age: 65,
      site: "Head and neck, Head, Face",
      questions: kerQs("clinicalak", "routine"),
      stem: "About 65-year-old man, Fitzpatrick IV. A faint pink scaly patch on the face. Clinical close-up. The edges are not sharp.",
      stemAr: "رجل في نحو ٦٥ من العمر، فيتزباتريك ٤. بقعة وردية باهتة وسفية على الوجه. صورة سريرية قريبة. الحواف غير حادة.",
      explain: "Histopathology: solar or actinic keratosis, CC-BY, Fitzpatrick IV. Flat pink patches are easy to miss on darker skin, and a clinical photo does not separate a thin actinic keratosis from superficial BCC or Bowen. Routine referral rather than cryotherapy on the face. If you dermoscope and see only a strawberry pattern with no grey dots and no thickness, clinic treatment becomes reasonable."
    }
  ];

  cases.forEach(function (c) {
    if (c.schematic === false && c.file && c.file.indexOf("ISIC_") !== -1 && !c.license) {
      const base = c.attribution && c.attribution.indexOf("UFES") !== -1 ? UFES : (c.fitzpatrick ? UFES : CC0);
      Object.keys(base).forEach(function (k) { if (c[k] == null) c[k] = base[k]; });
      if (!c.sourceUrl) c.sourceUrl = "https://api.isic-archive.com/images/" + c.file.replace("assets/img/", "").replace(".jpg", "") + "/";
    }
    if (c.schematic !== false && !c.file) {
      const drawn = {
        "NAIL-MELANOMA": "assets/img/schematic/nail-melanoma.svg",
        "NAIL-WIDEN": "assets/img/schematic/nail-widen.svg",
        "NAIL-HAEM-GLOB": "assets/img/schematic/nail-globules.svg",
        "NAIL-ETHNIC": "assets/img/schematic/nail-ethnic.svg"
      }[c.id];
      const sch = schematic(drawn);
      Object.keys(sch).forEach(function (k) { if (c[k] == null) c[k] = sch[k]; });
      c.schematic = true;
      c.diagnosis = c.diagnosis || "Schematic illustration";
    }
    c.role = "module";
    c.nc = false;
    if (!c.explainAr) c.explainAr = "";
  });

  /* Arabic explanations are filled here so the audit can see them on the case. */
  const arExplain = {
    "NAIL-REGULAR": "ملف من ويكيميديا كومنز برخصة CC BY 4.0. صورة سريرية لشريط ضيق، ليست إطار تنظير وليست تقريراً نسيجياً. الشريط الطولي الضيق المنتظم والمستقر، مع غياب علامة هتشينسون (Hutchinson sign)، هو الجانب السليم من التصبغ الظفري الطولي (longitudinal melanonychia). إصبع واحد وحده لا يفرض تحويلاً عاجلاً إذا كان الشريط ضيقاً ومستوياً وغير متغير. صوّر كل الأظافر والطيّات ثم راجع. التحويل العاجل إذا أظهر الفحص لاحقاً خطوطاً غير منتظمة أو عرضاً أكثر من ٣ مم أو اتساعاً أو شكلاً مثلثاً أو صباغاً على الطية. هذا الملف لا يُظهر تلك الخطوط التنظيرية، فلا تدّعِ أنك استبعدتها.",
    "NAIL-MELANOMA": "رسم تخطيطي لا صورة ولا مريض حقيقي. علامات خطر ميلانوما وحدة الظفر مجتمعة: علامة هتشينسون (Hutchinson sign)، شريط عريض أو يتسع، خطوط غير منتظمة، إصبع واحد، ومثلث أعرض عند المطرِق (matrix). NICE NG12 يضع الميلانوما المشتبه بها على مسار اشتباه السرطان. من طب الأسرة هذا تحويل عاجل، لا خزعة لصفيحة الظفر في العيادة ولا مراقبة لثلاثة أشهر.",
    "NAIL-WIDEN": "رسم تخطيطي. علامة هتشينسون غائبة، وهذا لا يطمئنك. شريط جديد يتسع ومثلث الشكل بخطوط غير منتظمة على إصبع بالغ واحد يُدار كميلانوما الظفر إلى أن يقول اختصاصي غير ذلك. تحويل عاجل. الطية القريبة الصافية تنفي علامة واحدة فقط.",
    "NAIL-HAEM-PHOTO": "صورة سريرية من كومنز برخصة CC BY-SA 4.0، ليست إطار تنظير. دم بعد الرض، لطخة لا شريط طولي، طية قريبة صافية، ولون ينمو مع الظفر نحو الخارج: هذا ورم دموي تحت الظفر (subungual haematoma). دبّره في العيادة: علّم الحد القريب وعاين بعد نحو ثمانية أسابيع. الكريات الأرجوانية المستديرة هي العلامة التنظيرية وهي مرسومة في الحالة التالية لأن هذا الملف لا يُظهرها. إذا لم يخرج اللون مع نمو الظفر، أو ظهر شريط، حوّل تحويلاً عاجلاً.",
    "NAIL-HAEM-GLOB": "رسم للعلامة التنظيرية. دم تحت الظفر يكوّن كريات (globules). لا يصنع شريط خطوط من المطرِق، ولا يصبغ الطية القريبة. علّم الحافة القريبة وراجع في العيادة والظفر ينمو. قد تكون الكريات سوداء. الخطوط أو المثلث أو صباغ هتشينسون ليست دماً.",
    "NAIL-ETHNIC": "رسم للتصبغ الظفري الطولي العرقي (ethnic or racial melanonychia). ليس درجة فيتزباتريك ولا صورة؛ لم يُعثر على صورة تنظير للأظافر بهذا النمط برخصة CC-0 أو CC-BY. عدة أظافر، وأشرطة ضيقة منتظمة متعددة، وبداية في الشباب، وطيّات صافية: يمكن الطمأنة مع مجموعة صور أساس واحدة. شريط جديد على إصبع واحد، أو اتساع، أو طية مصطبغة عند الشخص نفسه قرار مختلف وتحويل عاجل.",
    "KER-STRAWBERRY": "التشريح النسيجي: تقران سفعي حزازاني (lichenoid actinic keratosis) على الخد، CC-0. نمط الفراولة (strawberry pattern) خلفية حمراء مع وسفة وفوهات جريبية تبدو فاتحة أو صفراء. آفة رقيقة وحيدة ونمطية كهذه يمكن علاجها في العيادة، مع شبكة أمان للتحويل إذا ثخنت أو تقرحت أو لم تستقر. هذا الإطار غير مستقطب، فلا يُدّعى أنه علامة الوريدات ذات النقط الأربع.",
    "KER-FOLLICLE": "التشريح النسيجي: تقران شمسي أو سفعي، CC-0، تماسي غير مستقطب. الفوهات الجريبية الفاتحة على خلفية حمراء هي نمط الفراولة. النقط البيض الأربع للوريدة (rosettes) علامة في الضوء المستقطب وهي مرسومة بجانب هذه الحالة لأن الصورة لا تُظهرها. الوريدات تدعم آفة متقرنة، وغالباً تقراناً سفعياً، وليست نوعية. آفة مسطحة بهذا النمط بلا ثخن ولا قرحة يمكن علاجها في العيادة. الآفة الثخينة أو المؤلمة ليست كذلك.",
    "KER-PSEUDO": "التشريح النسيجي: تقران شمسي أو سفعي، CC-0. على الوجه تصنع الجريبات شبكة كاذبة حمراء (red pseudonetwork): «الثقوب» هي الفوهات لا ثقوب الشبكة الميلانينية. بلا نقط رمادية وبلا ثخن، عالج في العيادة وراجع. المعينات أو النقط الرمادية تنقل الحالة إلى تحويل عاجل، لأن النمشة الخبيثة (lentigo maligna) تشارك الوجه.",
    "KER-GREY": "تشخيص الأرشيف تقران شمسي أو سفعي، تشريح نسيجي، CC-0. التقران السفعي المصطبغ قد يبدو هكذا، وكذلك النمشة الخبيثة (lentigo maligna). النقط الرمادية والخطوط المنقطعة على الوجه ليست آفة تُجمَّد في العيادة. NICE NG12 يستخدم مسار اشتباه السرطان حين تكون الميلانوما ممكنة. تحويل عاجل، ولو كان التشخيص المخزّن تقراناً سفعياً.",
    "KER-BOWEN-WIKI": "صورة تنظير من كومنز برخصة CC BY-SA 4.0. سمّاها المساهم داء بوين (Bowen's disease). لا تقرير نسيجي لهذا الملف في التطبيق، فلا يُعامل الاسم كنسيج. الوسفة مع أوعية كبيبية أو ملتفة (glomerular vessels) هي نمط بوين، أي سرطانة حرشفية لابدة (squamous cell carcinoma in situ). البقعة المسطحة البطيئة تحويل جلدية اعتيادي في هذا التدريب. استخدم مسار الأسبوعين إذا كانت سريعة النمو أو متقرحة أو مؤلمة أو لم تستطع تمييزها عن سرطانة حرشفية غازية. NG12 يقول: انظر في تحويل اشتباه السرطان للسرطانة الحرشفية.",
    "KER-BOWEN-ISIC": "التشريح النسيجي: سرطانة حرشفية لابدة، داء بوين، CC-0. الوسفة والأوعية الملتفة تطابق نمط بوين. التقرير لا يقول إنها غازية. التحويل الاعتيادي هو القرار التعليمي لبقعة بطيئة غير متقرحة. لا تعالجها كتقران سفعي رقيق يُجمَّد ويُنسى، ولا تنتظر شبكة صباغية. إذا تقرح النمط نفسه أو كوّن عقيدة، انتقل إلى مسار الأسبوعين.",
    "KER-SCC": "التشريح النسيجي: سرطانة حرشفية غازية من نمط الورم الشائكي المتقرن (keratoacanthoma)، CC-0. الكيراتين والقرحة وأوعية دبوس الشعر (hairpin vessels) علامات حرشفية. الدوائر البيضاء (white circles) حول الكيراتين الجريبي مرسومة بجانب الحالة؛ هذا الإطار غير المستقطب يُظهر السدادة والأوعية أوضح من تلك الدوائر. NICE NG12: انظر في تحويل مسار اشتباه السرطان للسرطانة الحرشفية. هذا قرار الأسبوعين العاجل. لا تسمِّ عقيدة متقرنة نامية ورماً شائكياً حميداً من العيادة.",
    "KER-BCC": "الصورة نفسها برخصة CC-0 موجودة في بنك الآفات المصطبغة. التشريح النسيجي: سرطانة قاعدية الخلايا عقيدية (nodular basal cell carcinoma). الأوعية المتفرعة (arborising vessels) بلا كيراتين تشير إلى السرطانة القاعدية، وهي التشخيص التفريقي حين قد تُسمّى عقيدة وردية حرشفية. NICE NG12 يطلب تحويلاً اعتيادياً لاشتباه السرطانة القاعدية، ومسار الأسبوعين فقط إذا كان التأخير مهماً بسبب الموضع أو الحجم. الأنف سبب لذكر ذلك في الرسالة. طب الأسرة لا يستأصلها عادة. درجة صفر في قائمة النقاط الثلاث لا تبرئها.",
    "KER-SCC-V": "التشريح النسيجي: سرطانة حرشفية الخلايا، CC-BY، جامعة إسبيريتو سانتو الاتحادية. فيتزباتريك ٥. لا تنتظر لوناً أسود فاحماً، ولا تسجّل تراكيب تنظيرية على صورة سريرية. قرحة وجهية لا تلتئم تحويل عاجل خلال أسبوعين وفق توصية NG12 للسرطانة الحرشفية. الصباغ والوسفة قد يكونان خفيين على البشرة الأغمق.",
    "KER-AK-V": "التشريح النسيجي: تقران شمسي أو سفعي، CC-BY، فيتزباتريك ٥، الأنف. التقران السفعي الرقيق على الذراع يمكن علاجه في العيادة. على الأنف، وبصورة سريرية فقط بلا إطار تنظير، لا تجمّده اليوم. تحويل اعتيادي، أو تنظير أولاً إن استطعت في العيادة نفسها ثم أصبح النمط تقراناً فراولياً مسطحاً. الوجه يخفي السرطانة القاعدية السطحية والسرطانة الحرشفية المبكرة في الحطاطة الوسفية نفسها.",
    "KER-SCC-ARM": "التشريح النسيجي: سرطانة حرشفية، CC-BY، فيتزباتريك ٥. العقيدة المتقرنة النامية ليست تقراناً سفعياً يُعالج في العيادة، على أي نمط من البشرة. تحويل عاجل خلال أسبوعين. الصورة لا تُظهر أوعية دبوس الشعر ولا الدوائر البيضاء؛ القرار يعتمد على القصة وعلى العقيدة.",
    "KER-AK-IV": "التشريح النسيجي: تقران شمسي أو سفعي، CC-BY، فيتزباتريك ٤. البقع الوردية المسطحة تُفوَّت بسهولة على البشرة الأغمق، والصورة السريرية لا تفصل التقران السفعي الرقيق عن السرطانة القاعدية السطحية أو داء بوين. تحويل اعتيادي بدلاً من العلاج بالبرد على الوجه. إذا نظرت بالمنظار ورأيت فقط نمط الفراولة بلا نقط رمادية وبلا ثخن، يصبح العلاج في العيادة معقولاً."
  };
  cases.forEach(function (c) { c.explainAr = arExplain[c.id]; });

  D.moduleLessons = {
    nail: {
      title: "Nail unit",
      titleAr: "وحدة الظفر",
      html: "<p>Longitudinal melanonychia (a brown band in the nail) is either benign or a nail-unit melanoma. This module uses two Commons clinical photographs and four original drawings. ISIC's public search did not return a CC-0 or CC-BY dermoscopic image of a fingernail or toenail melanoma, a haematoma, or ethnic melanonychia. The drawings are labelled schematics. They are not patients.</p><ul><li><b>Regular band.</b> Narrow, even lines, one colour, stable, folds clear. Photograph and review.</li><li><b>Red flags.</b> Hutchinson sign (pigment on the proximal or lateral nail fold), width over 3 mm or widening, irregular lines, a single digit when the band is new or changing, and a triangle wider at the cuticle. Any of the changing features is an urgent referral. A clear fold does not cancel a triangle.</li><li><b>Subungual haematoma.</b> History of trauma, purple-red globules on dermoscopy, no lines from the matrix, no pigment on the proximal fold, and the colour grows out. Mark it and review in clinic.</li><li><b>Ethnic or racial bands.</b> Several nails, multiple narrow regular bands, often from youth, on darker skin. The drawing suggests that pattern. It is not a measured Fitzpatrick type. Reassure only while every band stays regular.</li></ul><p>NICE NG12 is the referral reference in this trainer, not a National Guard Hospital protocol. Suspected nail melanoma uses the suspected-cancer pathway.</p>",
      htmlAr: "<p>التصبغ الظفري الطولي (longitudinal melanonychia)، وهو شريط بني في الظفر، إما سليم وإما ميلانوما وحدة الظفر (nail-unit melanoma). تستخدم هذه الوحدة صورتين سريريتين من ويكيميديا كومنز وأربعة رسوم أصلية. بحث ISIC العلني لم يُرجع صورة تنظير لظفر يد أو قدم، ولا لورم دموي، ولا لتصبغ عرقي، برخصة CC-0 أو CC-BY. الرسوم مخططات معلَّمة. ليست مرضى.</p><ul><li><b>الشريط المنتظم.</b> خطوط ضيقة مستوية، لون واحد، مستقر، والطيّات صافية. صوّر وراجع.</li><li><b>علامات الخطر.</b> علامة هتشينسون (Hutchinson sign)، أي صباغ على الطية القريبة أو الجانبية، وعرض أكثر من ٣ مم أو اتساع، وخطوط غير منتظمة، وإصبع واحد حين يكون الشريط جديداً أو متغيراً، ومثلث أعرض عند الجليدة. أي من ملامح التغير تحويل عاجل. الطية الصافية لا تلغي المثلث.</li><li><b>الورم الدموي تحت الظفر (subungual haematoma).</b> قصة رض، وكريات أرجوانية حمراء في التنظير، ولا خطوط من المطرِق، ولا صباغ على الطية القريبة، واللون ينمو للخارج. علّمه وراجعه في العيادة.</li><li><b>الأشرطة العرقية.</b> عدة أظافر، وأشرطة ضيقة منتظمة متعددة، غالباً منذ الشباب، على بشرة أغمق. الرسم يوحي بهذا النمط. ليس درجة فيتزباتريك مقيسة. لا تطمئن إلا ما دام كل شريط منتظماً.</li></ul><p>NICE NG12 مرجع التحويل في هذا التدريب، وليس بروتوكول مستشفى الحرس الوطني. ميلانوما الظفر المشتبه بها تستخدم مسار اشتباه السرطان.</p>"
    },
    keratin: {
      title: "Actinic keratosis, Bowen, and SCC",
      titleAr: "التقران السفعي وبوين والسرطانة الحرشفية",
      html: "<p>These are keratinocyte lesions. The 3-point checklist does not clear them. Each case asks for one primary-care decision: treat in clinic, routine referral, or an urgent two-week-wait referral. NICE NG12 is the reference, not a local Medina protocol.</p><ul><li><b>Strawberry pattern.</b> Red background, scale, and pale or yellow follicular openings. A thin solitary actinic keratosis can be treated in clinic.</li><li><b>Rosettes.</b> Four white dots in a follicle, seen with polarised light. The sign is drawn, because the CC-0 facial frames kept here are contact non-polarised. Rosettes favour a keratinising lesion and are not specific.</li><li><b>Red pseudonetwork.</b> Facial follicles breaking up a red patch. Not a melanocytic network. Grey dots or rhomboids are a different decision: urgent referral, because lentigo maligna is possible.</li><li><b>Bowen disease.</b> Squamous cell carcinoma in situ. Scale plus glomerular or coiled vessels. A slow flat patch is a routine referral here. Ulcer, nodule, or fast growth moves it to the two-week wait.</li><li><b>Invasive SCC.</b> Keratin, white circles around follicles, hairpin vessels, ulcer, or a growing nodule. NG12: consider a suspected-cancer referral. White circles are drawn beside the keratoacanthoma-type case; that photograph shows keratin, ulcer, and hairpin vessels.</li><li><b>BCC.</b> Arborising vessels without keratin. NG12: routine referral, unless delay would matter because of site or size.</li></ul><p>Fitzpatrick IV and V cases in this module are clinical close-ups from ISIC under CC-BY, with the skin type the archive stored. They are not dermoscopy. Do not invent a type the file does not record.</p><p><img src=\"assets/img/schematic/rosettes.svg\" alt=\"Schematic of four-dot rosettes\"><img src=\"assets/img/schematic/white-circles.svg\" alt=\"Schematic of white circles\"></p>",
      htmlAr: "<p>هذه آفات الخلايا المتقرنة. قائمة النقاط الثلاث لا تبرئها. كل حالة تطلب قراراً واحداً للرعاية الأولية: علاج في العيادة، أو تحويل اعتيادي، أو تحويل عاجل خلال أسبوعين. NICE NG12 هو المرجع، وليس بروتوكول المدينة المحلي.</p><ul><li><b>نمط الفراولة (strawberry pattern).</b> خلفية حمراء ووسفة وفوهات جريبية فاتحة أو صفراء. التقران السفعي (actinic keratosis) الرقيق الوحيد يمكن علاجه في العيادة.</li><li><b>الوريدات (rosettes).</b> أربع نقط بيض في الجريبة، تُرى بالضوء المستقطب. العلامة مرسومة، لأن إطارات الوجه برخصة CC-0 المحفوظة هنا تماسية غير مستقطبة. الوريدات ترجّح آفة متقرنة وليست نوعية.</li><li><b>الشبكة الكاذبة الحمراء (red pseudonetwork).</b> جريبات الوجه تقطّع بقعة حمراء. ليست شبكة ميلانينية. النقط أو المعينات الرمادية قرار مختلف: تحويل عاجل، لأن النمشة الخبيثة (lentigo maligna) ممكنة.</li><li><b>داء بوين (Bowen disease).</b> سرطانة حرشفية لابدة. وسفة مع أوعية كبيبية (glomerular vessels) أو ملتفة. البقعة المسطحة البطيئة تحويل اعتيادي هنا. القرحة أو العقيدة أو النمو السريع ينقلها إلى انتظار الأسبوعين.</li><li><b>السرطانة الحرشفية الغازية (invasive SCC).</b> كيراتين، ودوائر بيضاء (white circles) حول الجريبات، وأوعية دبوس الشعر (hairpin vessels)، وقرحة، أو عقيدة نامية. NG12: انظر في تحويل اشتباه السرطان. الدوائر البيضاء مرسومة بجانب حالة نمط الورم الشائكي المتقرن؛ تلك الصورة تُظهر الكيراتين والقرحة وأوعية دبوس الشعر.</li><li><b>السرطانة القاعدية (BCC).</b> أوعية متفرعة بلا كيراتين. NG12: تحويل اعتيادي، إلا إذا كان التأخير مهماً بسبب الموضع أو الحجم.</li></ul><p>حالات فيتزباتريك ٤ و٥ في هذه الوحدة صور سريرية قريبة من ISIC برخصة CC-BY، بنوع البشرة الذي خزّنه الأرشيف. ليست تنظيراً جلدياً. لا تخترع درجة لا يسجّلها الملف.</p><p><img src=\"assets/img/schematic/rosettes.svg\" alt=\"رسم الوريدات\"><img src=\"assets/img/schematic/white-circles.svg\" alt=\"رسم الدوائر البيضاء\"></p>"
    }
  };

  D.moduleCases = cases;
})();
