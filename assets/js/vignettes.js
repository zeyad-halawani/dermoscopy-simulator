/* Constructed Medina clinic vignettes. Age, sex, site and Fitzpatrick type
   are copied from the ISIC record only when that field exists. Duration,
   change, worry and risk are teaching text, not archive data.
   NICE NG12 weighted 7-point items are what this vignette supports.
   Diameter is never invented: the archive file has no millimetre size here. */
(function () {
  const D = window.DERM;
  const PAIRS = {
    ISIC_0020958: "ISIC_0020959",
    ISIC_0020959: "ISIC_0020958",
    ISIC_0021056: "ISIC_0021057",
    ISIC_0021057: "ISIC_0021056"
  };
  /* A few frames open dirty, so the learner has to retake before reading. */
  const TRAP = {
    ISIC_0010369: "glare",
    ISIC_0000290: "blur",
    ISIC_0001104: "gel",
    ISIC_0001159: "hair",
    ISIC_5923557: "glare",
    ISIC_0010851: "gel",
    ISIC_0000076: "blur",
    ISIC_2343627: "hair"
  };

  D.polarPair = function (id) { return PAIRS[id] || null; };

  function niceFor(c) {
    if (c.group === "melanoma" || c.mgmt === "excise") {
      return { size: true, shape: true, colour: true, diam: false, inflam: false, ooze: false, sensation: false };
    }
    if (c.group === "bcc") {
      return { size: true, shape: false, colour: false, diam: false, inflam: false, ooze: true, sensation: false };
    }
    if (c.mgmt === "refer") {
      return { size: false, shape: true, colour: true, diam: false, inflam: false, ooze: false, sensation: false };
    }
    return { size: false, shape: false, colour: false, diam: false, inflam: false, ooze: false, sensation: false };
  }

  function abcdeFor(c, nice) {
    return {
      a: !!(c.three && c.three.asym) || !!nice.shape,
      b: c.group === "melanoma" || c.group === "bcc" || !!nice.shape,
      c: !!(c.three && c.three.blue) || !!nice.colour || c.group === "melanoma",
      d: false,
      e: !!(nice.size || nice.colour)
    };
  }

  D.niceScore = function (n) {
    if (!n) return 0;
    return (n.size ? 2 : 0) + (n.shape ? 2 : 0) + (n.colour ? 2 : 0) +
      (n.diam ? 1 : 0) + (n.inflam ? 1 : 0) + (n.ooze ? 1 : 0) + (n.sensation ? 1 : 0);
  };

  D.vignetteFor = function (c) {
    const skin = c.fitzpatrick ? ("Fitzpatrick " + c.fitzpatrick) : null;
    const bits = [];
    if (c.age != null) bits.push("about " + c.age + " years old");
    if (c.sex === "female") bits.push("woman");
    else if (c.sex === "male") bits.push("man");
    const who = bits.length ? bits.join(" ") : "adult patient";
    const site = c.site || "site not recorded";
    const acral = (c.tags || []).indexOf("acral") >= 0;
    const nice = niceFor(c);
    const abcde = abcdeFor(c, nice);
    let duration, change, risks, worry, ugly = false, kind = "reassure";
    if (c.group === "melanoma") {
      kind = "melanoma";
      duration = acral
        ? "Noticed a pigmented mark on the palm or sole about five months ago, while washing."
        : "The mark has been there about eight months.";
      change = "Darker, and a little larger, over the last six weeks. An old phone photo shows a smoother border.";
      risks = (skin ? skin + ". " : "Fitzpatrick type was not stored. ") +
        (acral ? "On darker skin, melanoma is more often on the palm, sole or nail. " : "Works outdoors in Medina and rarely uses sunscreen. ") +
        "No personal history of melanoma is in the file.";
      worry = "Asks for it to be removed. Does not want it watched.";
      ugly = true;
    } else if (c.group === "bcc") {
      kind = "bcc";
      duration = "A small lump, growing slowly for about a year.";
      change = "Bleeds when the towel catches it, then crusts. It has not healed.";
      risks = (skin ? skin + ". " : "") + "A non-healing lump is not skipped because the skin is darker, or because a melanoma checklist looks quiet.";
      worry = "Thinks it is a scratch that will not close.";
    } else if (c.group === "sk") {
      kind = "sk";
      duration = "Stuck-on brown patch for several years.";
      change = "Unchanged. Feels greasy. No bleeding.";
      risks = (skin ? skin + ". " : "") + "Came because a relative had a melanoma, not because this patch changed.";
      worry = "Wants to hear that this is not the relative's cancer.";
    } else if (c.group === "df") {
      kind = "df";
      duration = "Firm bump on the leg for years.";
      change = "Unchanged. Dimples inward when pinched, the patient says.";
      risks = (skin ? skin + ". " : "") + "A friend said every dark spot must be excised.";
      worry = "Frightened of melanoma.";
    } else if (c.group === "vascular") {
      kind = "vascular";
      duration = "Red-purple spot for years.";
      change = "Unchanged, except it bled once when knocked.";
      risks = (skin ? skin + ". " : "") + "No growth.";
      worry = "The dark colour looks dangerous to the patient.";
    } else if (c.group === "lentigo") {
      kind = "lentigo";
      duration = "Flat brown mark for years.";
      change = "No change this year.";
      risks = (skin ? skin + ". " : "") + "Chronic sun on that site.";
      worry = "Asks if it needs freezing or a biopsy.";
    } else if (c.mgmt === "refer") {
      kind = "refer";
      duration = "A mole since youth. The patient thinks it is the odd one among the others.";
      change = "No measured growth. Colour looks uneven compared with neighbouring moles.";
      risks = (skin ? skin + ". " : "") + "An adult starburst, or any mole you cannot file as one benign pattern, is referred from family medicine.";
      worry = "Wants a specialist to see it this month.";
      ugly = true;
    } else if (c.mgmt === "monitor") {
      kind = "monitor";
      duration = "Longstanding spot. The patient is not sure the colour has always been like this.";
      change = "No definite change and no symptoms. You have no earlier photograph.";
      risks = (skin ? skin + ". " : "") + "Unknown duration of a blue lesion is not the same as a lifelong blue naevus.";
      worry = "Asks if a photograph in three months is enough.";
    } else {
      kind = "reassure";
      duration = acral ? "Noticed the pigment while washing. Cannot say when it started, but it has not changed this year." : "A single mole, present for years.";
      change = "No change in size, colour, or feeling.";
      risks = (skin ? skin + ". " : "") + (acral ? "Acral pigment still needs a furrow-versus-ridge look when the patient is calm. " : "No high-risk history offered.");
      worry = "Came because the waiting-room poster said to check moles.";
    }
    const whoAr = (function () {
      const ageBit = c.age != null ? "في نحو " + c.age + " من العمر" : "";
      const sexBit = c.sex === "female" ? "امرأة" : c.sex === "male" ? "رجل" : "";
      const joined = [sexBit, ageBit].filter(Boolean).join(" ");
      return joined || "مريض بالغ";
    })();
    const skinAr = c.fitzpatrick ? ("فيتزباتريك " + c.fitzpatrick) : "لم تُخزَّن درجة فيتزباتريك";
    const siteAr = c.site ? ("الموضع في الأرشيف: " + c.site) : "الموضع غير مسجّل";
    const copy = {
      melanoma: {
        duration: acral
          ? "لاحظ علامة مصطبغة على الكف أو الأخمص منذ نحو خمسة أشهر أثناء الغسل."
          : "العلامة موجودة منذ نحو ثمانية أشهر.",
        change: "صارت أغمق وأكبر قليلاً خلال الأسابيع الستة الأخيرة. صورة هاتف قديمة تُظهر حافة أنعم.",
        risks: skinAr + ". " + (acral
          ? "على البشرة الأغمق تكون الميلانوما (melanoma) أكثر على الكف أو الأخمص أو الظفر. "
          : "يعمل في الخارج في المدينة ونادراً ما يستخدم واقي الشمس. ") + "لا قصة شخصية لميلانوما في الملف.",
        worry: "يطلب إزالتها. لا يريد مراقبتها."
      },
      bcc: {
        duration: "كتلة صغيرة تنمو ببطء منذ نحو سنة.",
        change: "تنزف حين يمسها المنشفة ثم تتقشر. لم تلتئم.",
        risks: skinAr + ". الكتلة التي لا تلتئم لا تُتجاوز لأن البشرة أغمق، أو لأن قائمة الميلانوما تبدو هادئة.",
        worry: "يظنها خدشاً لا ينغلق."
      },
      sk: {
        duration: "بقعة بنية ملتصقة منذ عدة سنوات.",
        change: "بلا تغيّر. ملمسها دهني. لا نزف.",
        risks: skinAr + ". جاء لأن قريباً أُصيب بميلانوما، لا لأن هذه البقعة تغيّرت.",
        worry: "يريد أن يسمع أن هذه ليست سرطان قريبه."
      },
      df: {
        duration: "نتوء صلب على الساق منذ سنوات.",
        change: "بلا تغيّر. يقول المريض إنه ينغمد للداخل عند القرص.",
        risks: skinAr + ". قال صديق إن كل بقعة داكنة يجب استئصالها.",
        worry: "خائف من الميلانوما."
      },
      vascular: {
        duration: "بقعة حمراء أرجوانية منذ سنوات.",
        change: "بلا تغيّر، إلا أنها نزلت دماً مرة حين اصطدمت.",
        risks: skinAr + ". لا نمو.",
        worry: "اللون الداكن يبدو خطيراً للمريض."
      },
      lentigo: {
        duration: "علامة بنية مسطحة منذ سنوات.",
        change: "لا تغيّر هذه السنة.",
        risks: skinAr + ". شمس مزمنة على هذا الموضع.",
        worry: "يسأل إن كانت تحتاج تجميداً أو خزعة."
      },
      refer: {
        duration: "شامة منذ الشباب. يظن المريض أنها الغريبة بين الأخريات.",
        change: "لا نمو مقيس. اللون يبدو غير مستوٍ مقارنة بالشامات المجاورة.",
        risks: skinAr + ". النمط النجمي عند البالغ، أو أي شامة لا تستطيع إيداعها كنمط سليم واحد، يُحوَّل من طب الأسرة.",
        worry: "يريد أن يراها اختصاصي هذا الشهر."
      },
      monitor: {
        duration: "بقعة قديمة. المريض غير متأكد أن اللون كان دائماً هكذا.",
        change: "لا تغيّر مؤكد ولا أعراض. ليست لديك صورة أقدم.",
        risks: skinAr + ". المدة المجهولة لآفة زرقاء ليست كوحمة زرقاء منذ الولادة.",
        worry: "يسأل إن كانت صورة بعد ثلاثة أشهر كافية."
      },
      reassure: {
        duration: acral
          ? "لاحظ الصباغ أثناء الغسل. لا يستطيع تحديد البداية، لكنه لم يتغير هذه السنة."
          : "شامة واحدة موجودة منذ سنوات.",
        change: "لا تغيّر في الحجم أو اللون أو الإحساس.",
        risks: skinAr + ". " + (acral
          ? "صباغ الأكرا ما زال يحتاج نظرة ثلم مقابل قمّة حين يهدأ المريض."
          : "لا قصة عالية الخطورة."),
        worry: "جاء لأن ملصق غرفة الانتظار قال افحص الشامات."
      }
    }[kind];
    return {
      setting: "Family-medicine clinic, National Guard Hospital, Medina. Constructed for training. Not a real patient, and not the ISIC history.",
      settingAr: "عيادة طب الأسرة، مستشفى الحرس الوطني، المدينة المنورة. قصة مبنية للتدريب. ليست مريضاً حقيقياً، وليست قصة ISIC.",
      who: who, whoAr: whoAr, site: site, siteAr: siteAr, skin: skin, skinAr: c.fitzpatrick ? skinAr : null,
      duration: duration, change: change, risks: risks, worry: worry,
      durationAr: copy.duration, changeAr: copy.change, risksAr: copy.risks, worryAr: copy.worry,
      ugly: ugly, nice: nice, abcde: abcde,
      trap: TRAP[c.id] || null
    };
  };
})();
