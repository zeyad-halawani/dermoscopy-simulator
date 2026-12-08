/* Dermoscopy simulator. Classic script, no network, file:// safe. */
(function () {
  const D = window.DERM;
  const KEY = "dermoscopy-sim-v1";
  const $= (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));

  const PAT_AR = {
    reticular: "شبكي", globular: "كروي", homogeneous: "متجانس", starburst: "نجمي",
    multicomponent: "متعدد المكونات", "parallel-furrow": "أثلام متوازية",
    "parallel-ridge": "قمم متوازية", lacunes: "بحيرات", cerebriform: "دماغي",
    scar: "مركز ندبي", arborising: "أوعية متفرعة", clinical: "صورة سريرية"
  };

  let S = load();
  let route = "home";
  let filter = "all";
  let lessonId = "light";
  let session = null;
  let lab = null;
  let queue = [];
  let rapidTimer = null;
  let rapid = null;
  let spot = null;
  let compare = null;
  let pattern = null;

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; }
    catch (e) { return {}; }
  }
  function save() {
    S.v = 1;
    localStorage.setItem(KEY, JSON.stringify(S));
  }
  function lang() { return S.lang === "ar" ? "ar" : "en"; }
  function t(k) { return D.t(k); }
  function tx(en, ar) { return lang() === "ar" && ar ? ar : en; }
  function field(obj, key) {
    if (!obj) return "";
    const ar = obj[key + "Ar"];
    return lang() === "ar" && ar ? ar : (obj[key] || "");
  }
  let msession = null;
  function moduleCases(name) { return (D.moduleCases || []).filter(c => c.module === name); }
  function moduleById(id) { return (D.moduleCases || []).find(c => c.id === id) || null; }
  function activeScope() {
    if (route === "lab") return lab && lab.scope;
    if (route === "nailcase" || route === "keratincase") return msession && msession.scope;
    return session && session.scope;
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));
  }
  function all() { return (D.cases || []).concat(D.gallery || []); }
  function byId(id) { return all().find(c => c.id === id); }
  function quizCases() { return D.cases || []; }
  function pname(k) {
    if (lang() === "ar" && PAT_AR[k]) return PAT_AR[k];
    return (D.LABELS && D.LABELS[k]) || k;
  }
  function step2Label(v) {
    const map = { benign: "benign", suspicious: "suspicious", sk: "sk", bcc: "bcc", vascular: "vascular", df: "df", lentigo: "lentigo" };
    return t(map[v] || v);
  }
  function mgmtLabel(v) { return t(v); }
  function sexLabel(s) {
    if (s === "female") return t("female");
    if (s === "male") return t("male");
    return t("unknown");
  }
  function isClinical(c) { return (c.imageType || "").indexOf("clinical") === 0; }
  function actionNeeded(m) { return m === "refer" || m === "excise"; }
  function threeScore(th) { return (th.asym ? 1 : 0) + (th.net ? 1 : 0) + (th.blue ? 1 : 0); }
  function recOf(id) { return (S.cases && S.cases[id]) || null; }

  function go(name) {
    if (name !== "rapid") leaveRapid();
    route = name;
    location.hash = name;
    render();
    const main = $("#main");
    if (main) main.focus();
  }
  function leaveRapid() {
    stopRapid();
    rapid = null;
  }

  let scrollKey = "";
  function render() {
    document.documentElement.lang = lang() === "ar" ? "ar" : "en";
    document.documentElement.dir = lang() === "ar" ? "rtl" : "ltr";
    document.body.classList.toggle("ar", lang() === "ar");
    $("#disc").textContent = t("disc");
    $("#btnLang").textContent = t("langBtn");
    $("#btnLang").title = t("langTitle");
    $$("[data-i]").forEach(el => { el.textContent = t(el.getAttribute("data-i")); });
    $$("[data-go]").forEach(b => {
      const tab = b.getAttribute("data-go");
      const drillOn = (route === "spot" || route === "compare" || route === "rapid" || route === "lab") && tab === "drills";
      const moduleOn = ((route === "nail" || route === "nailcase") && tab === "nail") || ((route === "keratin" || route === "keratincase") && tab === "keratin");
      b.classList.toggle("on", tab === route || (route === "case" && tab === "cases") || drillOn || moduleOn);
      const k = b.getAttribute("data-i");
      if (k) b.textContent = t(k);
    });
    const main = $("#main");
    const views = {
      home: viewHome, learn: viewLearn, patterns: viewPatterns, cases: viewCases,
      case: viewCase, lab: viewLab, drills: viewDrills, spot: viewSpot, compare: viewCompare,
      rapid: viewRapid, progress: viewProgress, sheet: viewSheet, refs: viewRefs,
      credits: viewCredits, roadmap: viewRoad,
      nail: function () { return viewModule("nail"); },
      keratin: function () { return viewModule("keratin"); },
      nailcase: viewModuleCase, keratincase: viewModuleCase
    };
    main.innerHTML = (views[route] || viewHome)();
    main.querySelectorAll("img").forEach(img => {
      img.addEventListener("error", () => { img.alt = img.alt || "missing image"; });
    });
    bindScope(activeScope());
    const key = route + "|" + (session ? session.id + ":" + session.step : "") + "|" + (msession ? msession.id + ":" + msession.step : "") + "|" + (lab ? lab.id : "");
    if (key !== scrollKey) { scrollKey = key; window.scrollTo(0, 0); }
  }

  function cardLink(hash, title, text) {
    return `<button class="blocklink" data-jump="${hash}"><b>${esc(title)}</b><span>${esc(text)}</span></button>`;
  }

  function viewHome() {
    const m = D.imageMeta || {};
    return `<section class="hero">
      <p class="eyebrow">${esc(t("brandSub"))}</p>
      <h1>${esc(t("brand"))}</h1>
      <p class="lead">${esc(t("homeLead"))}</p>
      <p class="who">${esc(t("forWhom"))}</p>
      <p class="note">${esc(t("homeNote"))}</p>
      <p class="note">${esc(t("teachEn"))}</p>
      <div class="row">
        <button class="btn primary" data-jump="case" data-random="1">${esc(t("random"))}</button>
        <button class="btn" data-jump="learn">${esc(t("learnCta"))}</button>
        <button class="btn" data-jump="rapid">${esc(t("drillsCta"))}</button>
      </div>
      <p class="eyebrow">${esc(t("homeStats"))}</p>
      <ul class="stats">
        <li><b>${m.quiz || 0}</b> ${lang() === "ar" ? "حالات في الاختبار" : "quiz cases"}</li>
        <li><b>${m.quizHistopathology || 0}</b> ${lang() === "ar" ? "بتأكيد نسيجي" : "with histopathology"}</li>
        <li><b>${m.darkerQuiz || 0}</b> ${lang() === "ar" ? "فيتزباتريك ٤ في الاختبار" : "Fitzpatrick IV in the quiz"}</li>
        <li><b>${m.darkerAll || 0}</b> ${lang() === "ar" ? "صور من النوع ٤–٦" : "images on type IV–VI"}</li>
        <li><b>${m.acralQuiz || 0}</b> ${lang() === "ar" ? "حالات أكرا" : "acral quiz cases"}</li>
        <li><b>${moduleCases("nail").length}</b> ${lang() === "ar" ? "حالات أظافر" : "nail cases"}</li>
        <li><b>${moduleCases("keratin").length}</b> ${lang() === "ar" ? "حالات حرشفية وتقران" : "SCC / AK cases"}</li>
        <li dir="ltr"><b>${licenceTallies(creditPool())["CC-0"]}</b> CC-0 · <b>${licenceTallies(creditPool())["CC-BY"]}</b> CC-BY · <b>${licenceTallies(creditPool())["CC-BY-SA"]}</b> CC-BY-SA · <b>${licenceTallies(creditPool()).schematic}</b> schematic · <b>${licenceTallies(creditPool()).nc}</b> CC-BY-NC</li>
      </ul>
      <div class="blocks">
        ${cardLink("learn", t("tabLearn"), t("cardLearn"))}
        ${cardLink("patterns", t("tabPatterns"), t("cardPatterns"))}
        ${cardLink("cases", t("tabCases"), t("cardCases"))}
        ${cardLink("nail", t("tabNail"), t("cardNail"))}
        ${cardLink("keratin", t("tabKeratin"), t("cardKeratin"))}
        ${cardLink("drills", t("tabDrills"), t("cardDrills"))}
        ${cardLink("sheet", t("moreSheet"), t("cardSheet"))}
        ${cardLink("progress", t("tabProgress"), t("cardReview"))}
      </div>
    </section>`;
  }

  function viewLearn() {
    const lessons = D.LESSONS || [];
    const cur = lessons.find(l => l.id === lessonId) || lessons[0];
    const nav = lessons.map(l => `<button class="chip ${l.id === cur.id ? "on" : ""}" data-lesson="${l.id}">${esc(field(l, "title"))}</button>`).join("");
    let extra = "";
    if (cur.id === "light") extra = pairBlock("ISIC_0020958", "ISIC_0020959");
    if (cur.id === "structures") extra = exampleRow(["ISIC_0010369", "ISIC_0001104", "ISIC_0001159", "ISIC_2343627", "ISIC_0001115"]);
    if (cur.id === "twostep") extra = exampleRow(["ISIC_1718882", "ISIC_0001104", "ISIC_0001159", "ISIC_0010369"]);
    if (cur.id === "threepoint") extra = exampleRow(["ISIC_0010369", "ISIC_0000076", "ISIC_0021341"]);
    if (cur.id === "acral") extra = exampleRow(["ISIC_0010851", "ISIC_0000290", "ISIC_0000257"]);
    if (cur.id === "skin") extra = gapBlock();
    return `<section>
      <h1>${esc(t("tabLearn"))}</h1>
      <div class="chips">${nav}</div>
      <article class="prose"><h2>${esc(field(cur, "title"))}</h2>${field(cur, "html")}${extra}</article>
    </section>`;
  }

  function gapBlock() {
    const g = (D.gallery || []).filter(c => (c.tags || []).some(t => t.indexOf("fitz-") === 0 || t === "clinical"));
    return `<div class="callout"><b>${esc(t("gapTitle"))}</b>
      <p>${lang() === "ar"
        ? "فيتزباتريك ٤ في الاختبار تنظير مؤكد نسيجياً تحت CC-0 (ميلانوما، وحمة، وحمة زرقاء، ورم ليفي جلدي، تقران مثّي، نمشة). صور التنظير لفيتزباتريك ٥ و٦ في مجموعة CC-BY موسومة «سليمة» فقط، من مساهم واحد، لا بالتشريح النسيجي. الصور السريرية القريبة معلَّمة كذلك ولا تُسجَّل كتنظير. وحدة الخلايا المتقرنة تضيف صوراً سريرية لفيتزباتريك ٤ و٥ لتقران سفعي وسرطانة حرشفية برخصة CC-BY."
        : "Fitzpatrick IV in the quiz is histopathology-confirmed dermoscopy under CC-0 (melanoma, naevus, blue naevus, dermatofibroma, seborrhoeic keratosis, lentigo). Fitzpatrick V and VI dermoscopic images in the CC-BY set are labelled only “Benign”, by a single contributor, not by histopathology. The clinical close-ups are marked as such and are not scored as dermoscopy. The keratinocyte module adds Fitzpatrick IV and V clinical photographs of actinic keratosis and squamous cell carcinoma under CC-BY."}</p>
      </div><div class="thumbs">${g.map(c => thumb(c)).join("")}</div>`;
  }

  function exampleRow(ids) {
    return `<h3>${esc(t("examples"))}</h3><div class="thumbs">${ids.map(id => thumb(byId(id))).join("")}</div>`;
  }

  function thumb(c) {
    if (!c) return "";
    const labelOn = c.hotspot ? " labels" : "";
    return `<figure class="shot${labelOn}">
      ${imgTag(c)}
      ${c.hotspot ? marker(c.hotspot) : ""}
      <figcaption><b>${esc(c.id)}</b> ${esc(c.diagnosis)} · ${esc(c.license)}</figcaption>
    </figure>`;
  }

  function pairBlock(a, b) {
    const A = byId(a), B = byId(b);
    if (!A || !B) return "";
    return `<div class="pair">${shot(A)}<div class="vs">↔</div>${shot(B)}</div>`;
  }

  function shot(c) {
    return `<figure class="shot">${imgTag(c)}<figcaption>${caption(c)}</figcaption></figure>`;
  }

  function imgTag(c) {
    const kind = isClinical(c) ? t("clinicalBadge") : t("dermoBadge");
    return `<img src="${esc(c.file)}" alt="${esc(kind + ": " + c.diagnosis + ", " + c.id)}">`;
  }

  function marker(h) {
    return `<span class="mark" style="left:${h.x}%;top:${h.y}%">${esc(h.label || "")}</span>`;
  }

  function caption(c) {
    const bits = [`<b>${esc(c.id)}</b>`, esc(c.license), esc(c.attribution)];
    if (c.fitzpatrick) bits.push(t("fitz") + " " + esc(c.fitzpatrick));
    if (c.dermoscopicType) bits.push(esc(c.dermoscopicType));
    return bits.join(" · ");
  }

  function viewPatterns() {
    const info = (D.PATTERN_INFO || []).map(p => `<li><b>${esc(pname(p[0]))}</b> — ${esc(lang() === "ar" && p[3] ? p[3] : p[2])}</li>`).join("");
    const q = pattern || { i: 0, done: false, ok: 0, picked: null, revealed: false };
    pattern = q;
    const bank = D.PATTERN_QUIZ || [];
    let quiz = "";
    if (q.done) {
      quiz = `<div class="feedback ok"><b>${esc(t("patternsDone"))}</b> ${q.ok} ${esc(t("of"))} ${bank.length} ${esc(t("right"))}.</div>
        <button class="btn" data-pattern-reset="1">${esc(t("again"))}</button>`;
    } else {
      const item = bank[q.i];
      const c = byId(item.id);
      const opts = item.options.map(o => {
        let cls = "choice";
        if (q.revealed && o === item.answer) cls += " good";
        if (q.revealed && o === q.picked && o !== item.answer) cls += " bad";
        return `<button class="${cls}" data-pattern="${esc(o)}" ${q.revealed ? "disabled" : ""}>${esc(pname(o))}</button>`;
      }).join("");
      quiz = `<p class="kicker">${esc(t("patternQ"))} ${q.i + 1} ${esc(t("of"))} ${bank.length}</p>
        ${shot(c)}
        <div class="choices">${opts}</div>
        ${q.revealed ? `<button class="btn primary" data-pattern-next="1">${esc(t("next"))}</button>` : ""}`;
    }
    return `<section><h1>${esc(t("tabPatterns"))}</h1><p>${esc(t("patternsLead"))}</p><ul class="prose">${info}</ul>${quiz}</section>`;
  }

  function viewCases() {
    const chips = [
      ["all", "filterAll"], ["melanoma", "filterMel"], ["naevus", "filterNv"], ["sk", "filterSk"],
      ["bcc", "filterBcc"], ["df", "filterDf"], ["vascular", "filterVasc"], ["acral", "filterAcral"], ["iv", "filterDark"]
    ].map(([id, key]) => `<button class="chip ${filter === id ? "on" : ""}" data-filter="${id}">${esc(t(key))}</button>`).join("");
    const list = quizCases().filter(c => matchFilter(c, filter));
    const rows = list.map(c => {
      const r = recOf(c.id);
      const st = !r ? t("newCase") : (r.wrong ? t("partial") : t("full"));
      return `<button class="caserow" data-open="${c.id}">
        <img src="${esc(c.file)}" alt="">
        <span><b>${esc(c.diagnosis)}</b><small>${esc(c.id)} · ${esc(c.site || t("unknown"))}${c.fitzpatrick ? " · F" + esc(c.fitzpatrick) : ""}</small><em>${esc(st)}</em></span>
      </button>`;
    }).join("");
    return `<section><h1>${esc(t("tabCases"))}</h1>
      <p>${list.length} ${esc(t("caseCount"))}</p>
      <div class="chips">${chips}</div>
      <div class="caselist">${rows || `<p>${esc(t("empty"))}</p>`}</div></section>`;
  }

  function matchFilter(c, f) {
    if (f === "all") return true;
    if (f === "acral") return (c.tags || []).indexOf("acral") >= 0;
    if (f === "iv") return c.fitzpatrick === "IV";
    return c.group === f;
  }

  function stepList(c) {
    const v = D.vignetteFor(c);
    const s = [];
    if (v.trap) s.push("adequacy");
    s.push("step1", "step2", "three", "nice", "abcde", "mgmt");
    return s;
  }

  function freshScope(c) {
    const v = D.vignetteFor(c);
    return {
      z: 1.2, x: 0, y: 0,
      hair: v.trap === "hair", gel: v.trap === "gel",
      glare: v.trap === "glare", blur: v.trap === "blur",
      pressure: false, pol: false
    };
  }

  function viewCase() {
    if (!session) {
      const first = quizCases()[0];
      if (!first) return `<p>${esc(t("empty"))}</p>`;
      startCase(first.id);
    }
    const c = byId(session.id);
    const steps = stepList(c);
    const name = steps[session.step];
    const head = `<p class="kicker">${esc(t("stepOf"))} ${Math.min(session.step + 1, steps.length)} ${esc(t("of"))} ${steps.length} · ${esc(c.id)}</p>`;
    let body = "";
    if (!name) body = doneCard(c);
    else if (name === "adequacy") body = ask(t("qAdeq"), [["retake", t("retake")], ["read", t("readAnyway")]], "adequacy");
    else if (name === "step1") body = ask(t("q1"), [["melanocytic", t("melanocytic")], ["non", t("non")]], "step1");
    else if (name === "step2") {
      body = c.step1 === "melanocytic"
        ? ask(t("q2m"), [["benign", t("benign")], ["suspicious", t("suspicious")]], "step2")
        : ask(t("q2n"), [["sk", t("sk")], ["bcc", t("bcc")], ["vascular", t("vascular")], ["df", t("df")], ["lentigo", t("lentigo")]], "step2");
    } else if (name === "three") body = askThree(c);
    else if (name === "nice") body = askNice(c);
    else if (name === "abcde") body = askAbcde(c);
    else if (name === "mgmt") body = ask(t("q4"), [["reassure", t("reassure")], ["monitor", t("monitor")], ["refer", t("refer")], ["excise", t("excise")]], "mgmt");
    return `<section class="player">${head}<div class="playergrid"><div class="scope-col">${scopeBlock(c, session.scope)}</div><div>${body}</div></div>${vignetteCard(c)}</section>`;
  }

  function vignetteCard(c) {
    const v = D.vignetteFor(c);
    const ar = lang() === "ar";
    return `<article class="vignette"><b>${esc(t("vignetteTitle"))}</b>
      <p>${esc(ar ? v.whoAr : v.who)}. ${esc(ar ? v.siteAr : v.site)}${(!ar && v.skin) ? ". " + esc(v.skin) : ""}${ar && v.skinAr ? ". " + esc(v.skinAr) : ""}.</p>
      <p>${esc(ar ? v.durationAr : v.duration)} ${esc(ar ? v.changeAr : v.change)}</p>
      <p>${esc(ar ? v.risksAr : v.risks)}</p>
      <p><b>${esc(ar ? v.worryAr : v.worry)}</b></p>
      <p class="note">${esc(ar ? v.settingAr : v.setting)} ${esc(t("vignetteNote"))}</p>
    </article>`;
  }

  function scopeBlock(c, scope) {
    const pairId = D.polarPair(c.id);
    const pair = pairId ? byId(pairId) : null;
    const cls = ["scope-stage", scope.blur ? "blur" : "", scope.pressure ? "press" : "", scope.pol && pair ? "pol" : ""].filter(Boolean).join(" ");
    const chip = (key, label, pressed, extra) => `<button type="button" class="chip" data-scope="${key}" aria-pressed="${pressed ? "true" : "false"}" ${extra || ""}>${esc(label)}</button>`;
    return `<div class="scope-well" data-well="1">
        <div class="${cls}" data-stage="1">
          <img class="base${(c.schematic || /\.svg$/i.test(c.file || "") || String(c.imageType || "").indexOf("clinical") === 0) ? " fit" : ""}" src="${esc(c.file)}" alt="${esc((c.schematic ? t("schematicBadge") : t("dermoBadge")) + " " + c.id)}">
          ${pair ? `<img class="alt" src="${esc(pair.file)}" alt="${esc(pair.dermoscopicType || "paired light")}">` : ""}
          ${scope.hair ? `<div class="ov hair"></div>` : ""}
          ${scope.gel ? `<div class="ov gel"></div>` : ""}
          ${scope.glare ? `<div class="ov glare"></div>` : ""}
        </div>
      </div>
      <p class="note">${esc(t("scopeHint"))} ${pair ? esc(c.dermoscopicType || "") + " / " + esc(pair.dermoscopicType || "") : esc(t("scopeNoPair"))}</p>
      <div class="scope-tools">
        <button type="button" class="chip" data-zoom="in">${esc(t("scopeZoomIn"))}</button>
        <button type="button" class="chip" data-zoom="out">${esc(t("scopeZoomOut"))}</button>
        <button type="button" class="chip" data-zoom="reset">${esc(t("scopeReset"))}</button>
        <button type="button" class="chip" data-scope="pol" aria-pressed="${scope.pol ? "true" : "false"}" ${pair ? "" : "disabled"}>${esc(scope.pol ? t("scopeNonpol") : t("scopePol"))}</button>
        ${chip("gel", t("scopeGel"), scope.gel)}
        ${chip("hair", t("scopeHair"), scope.hair)}
        ${chip("glare", t("scopeGlare"), scope.glare)}
        ${chip("blur", t("scopeBlur"), scope.blur)}
        ${chip("pressure", t("scopePress"), scope.pressure)}
      </div>
      <p class="credit">${caption(c)}${scope.pressure ? " · " + esc(t("pressureNote")) : ""}</p>`;
  }

  function viewLab() {
    if (!lab) lab = { id: "ISIC_0020958", scope: { z: 1.2, x: 0, y: 0, hair: false, gel: false, glare: false, blur: false, pressure: false, pol: false } };
    const c = byId(lab.id);
    return `<section><h1>${esc(t("labTitle"))}</h1><p>${esc(t("labLead"))}</p>
      <div class="chips">
        <button class="chip ${lab.id === "ISIC_0020958" ? "on" : ""}" data-lab="ISIC_0020958">ISIC_0020958</button>
        <button class="chip ${lab.id === "ISIC_0021056" ? "on" : ""}" data-lab="ISIC_0021056">ISIC_0021056</button>
      </div>
      ${scopeBlock(c, lab.scope)}
      ${vignetteCard(c)}
    </section>`;
  }

  function metaLine(c) {
    const bdi = (s) => `<bdi>${esc(s)}</bdi>`;
    return `<p class="meta">${esc(t("age"))}: ${c.age == null ? esc(t("unknown")) : bdi(c.age)} · ${esc(t("sex"))}: ${bdi(sexLabel(c.sex))} · ${esc(t("site"))}: ${bdi(c.site || t("unknown"))}</p>
      <p class="history">${esc(c.history)}</p>`;
  }

  function answerLabel(key, val) {
    if (key === "adequacy") return val === "retake" ? t("retake") : t("readAnyway");
    if (key === "mgmt") return mgmtLabel(val);
    return step2Label(val);
  }

  function ask(title, options, key) {
    const picked = session.picks[key];
    const revealed = session.revealed === key;
    const c = byId(session.id);
    const expected = key === "adequacy" ? "retake" : c[key];
    const buttons = options.map(([val, label]) => {
      let cls = "choice";
      if (revealed && val === expected) cls += " good";
      if (revealed && val === picked && val !== expected) cls += " bad";
      if (picked === val) cls += " on";
      return `<button class="${cls}" data-pick="${esc(key)}" data-val="${esc(val)}" ${revealed ? "disabled" : ""}>${esc(label)}</button>`;
    }).join("");
    let fb = "";
    if (revealed) {
      const ok = picked === expected;
      const last = stepList(c)[stepList(c).length - 1] === key;
      fb = `<div class="feedback ${ok ? "ok" : "bad"}"><b>${esc(ok ? t("correct") : t("incorrect"))}</b>
        <span>${esc(t("expected"))}: ${esc(answerLabel(key, expected))}</span>
        ${key === "adequacy" ? `<p>${esc(t("adeqWhy"))}</p>` : ""}</div>
        <button class="btn primary" data-advance="1">${esc(last ? t("finish") : t("next"))}</button>`;
    }
    return `<h2>${esc(title)}</h2><div class="choices">${buttons}</div>${fb}`;
  }

  function askThree(c) {
    const p = session.picks.three || { asym: false, net: false, blue: false };
    const revealed = session.revealed === "three";
    const toggles = ["asym", "net", "blue"].map(k => {
      const on = !!p[k];
      const good = revealed && !!c.three[k] === on && !!c.three[k];
      const bad = revealed && on !== !!c.three[k];
      return `<button class="toggle ${on ? "on" : ""} ${revealed && c.three[k] ? "good" : ""} ${bad ? "bad" : ""}" data-tick="${k}" aria-pressed="${on}" ${revealed ? "disabled" : ""}>${esc(t(k))}</button>`;
    }).join("");
    const score = threeScore(p);
    let fb = "";
    if (revealed) {
      const ok = ["asym", "net", "blue"].every(k => !!p[k] === !!c.three[k]);
      fb = `<div class="feedback ${ok ? "ok" : "bad"}"><b>${esc(ok ? t("correct") : t("incorrect"))}</b>
        <span>${esc(t("scoreLine"))}: ${threeScore(c.three)} / 3</span></div>
        <p class="note">${esc(t("whyLow"))}</p>
        <button class="btn primary" data-advance="1">${esc(t("next"))}</button>`;
    } else {
      fb = `<button class="btn primary" data-lock="three">${esc(t("lock"))}</button>`;
    }
    return `<h2>${esc(t("q3"))}</h2><div class="toggles">${toggles}</div>
      <p class="scoreline"><b>${esc(t("score"))} ${score}</b> · ${esc(t("referIf"))}</p>${fb}`;
  }

  function askNice(c) {
    const v = D.vignetteFor(c);
    const keys = [["size", "niceSize"], ["shape", "niceShape"], ["colour", "niceColour"], ["diam", "niceDiam"], ["inflam", "niceInflam"], ["ooze", "niceOoze"], ["sensation", "niceSense"]];
    return askFlags(t("qNice"), t("niceLead"), "nice", keys, v.nice, D.niceScore);
  }

  function askAbcde(c) {
    const v = D.vignetteFor(c);
    const keys = [["a", "abA"], ["b", "abB"], ["c", "abC"], ["d", "abD"], ["e", "abE"]];
    const flags = askFlags(t("qAbcde"), "", "abcde", keys, v.abcde, null);
    const on = !!session.picks.ugly;
    const revealed = session.revealed === "abcde";
    const bad = revealed && on !== !!v.ugly;
    const ugly = `<button class="toggle ${on ? "on" : ""} ${revealed && v.ugly ? "good" : ""} ${bad ? "bad" : ""}" data-ugly="1" aria-pressed="${on}" ${revealed ? "disabled" : ""}>${esc(t("uglyQ"))}</button>`;
    return flags.replace("</div>", "</div>" + ugly);
  }

  function askFlags(title, lead, group, keys, truth, scorer) {
    const p = session.picks[group];
    const revealed = session.revealed === group;
    const toggles = keys.map(([k, label]) => {
      const on = !!p[k];
      const bad = revealed && on !== !!truth[k];
      return `<button class="toggle ${on ? "on" : ""} ${revealed && truth[k] ? "good" : ""} ${bad ? "bad" : ""}" data-flag="${group}.${k}" aria-pressed="${on}" ${revealed ? "disabled" : ""}>${esc(t(label))}</button>`;
    }).join("");
    const score = scorer ? scorer(p) : 0;
    const truthScore = scorer ? scorer(truth) : 0;
    let fb = "";
    if (revealed) {
      const ok = keys.every(([k]) => !!p[k] === !!truth[k]) && (group !== "abcde" || !!session.picks.ugly === !!D.vignetteFor(byId(session.id)).ugly);
      fb = `<div class="feedback ${ok ? "ok" : "bad"}"><b>${esc(ok ? t("correct") : t("incorrect"))}</b>
        ${scorer ? `<span>${esc(t("score"))} ${truthScore}. ${esc(t("niceReferLine"))}</span>` : ""}</div>
        <button class="btn primary" data-advance="1">${esc(t("next"))}</button>`;
    } else {
      fb = `<button class="btn primary" data-lock="${group}">${esc(t("lock"))}</button>`;
    }
    const scoreLine = scorer ? `<p class="scoreline"><b>${esc(t("score"))} ${score}</b> · ${esc(t("niceReferLine"))}</p>` : "";
    return `<h2>${esc(title)}</h2>${lead ? `<p class="note">${esc(lead)}</p>` : ""}<div class="toggles">${toggles}</div>${scoreLine}${fb}`;
  }

  function trapLine(c) {
    const lines = lang() === "ar" ? {
      bcc: "درجة صفر في قائمة النقاط الثلاث لا تبرئ الأوعية المتفرعة (arborising vessels). السرطانة القاعدية تُحوَّل ولا تُطمأن.",
      melanoma: "ميلانوما العقيدات والأكرا غالباً بلا شبكة صباغية. درجة أقل من ٢ قد تظل ميلانوما. نمط القمة المتوازي يكفي.",
      df: "الشبكة الخفيفة عند حافة الورم الليفي الجلدي ليست شبكة ميلانوما غير نمطية.",
      sk: "لا ترسل تقراناً مثّياً نمطياً في الفرع الميلانيني.",
      vascular: "بحيرة سوداء متخثرة واحدة داخل آفة من بحيرات ليست ميلانوما.",
      naevus: "النمط النجمي عند البالغ، أو آفة زرقاء مجهولة المدة، ليست طمأنة ثم نسيان."
    } : {
      bcc: "A 3-point score of 0 does not clear arborising vessels. BCC is referred, not reassured.",
      melanoma: "Nodular and acral melanomas often have no pigment network. A checklist under 2 can still be a melanoma. Parallel ridge is enough.",
      df: "The faint rim network of a dermatofibroma is not an atypical melanoma network.",
      sk: "Do not send a stereotypical seborrhoeic keratosis down the melanocytic branch.",
      vascular: "One black thrombosed lacune inside a lesion made of lacunes is not a melanoma.",
      naevus: "An adult starburst, or a blue lesion of unknown duration, is not reassure-and-forget."
    };
    return lines[c.group] || tx(
      "If the frame is dirty, retake it before you name a structure.",
      "إذا كان الإطار وسخاً، أعد الالتقاط قبل أن تسمّي تركيباً."
    );
  }

  function explainOf(c) {
    if (lang() === "ar") {
      if (c.explainAr) return c.explainAr;
      if (D.explainAr && D.explainAr[c.id]) return D.explainAr[c.id];
    }
    return c.explain;
  }

  function letterText(c) {
    const v = D.vignetteFor(c);
    const n = D.niceScore(v.nice);
    const ask = c.mgmt === "excise"
      ? tx("Urgent dermatology or surgical review for excision. Please do not book routine monitoring.", "مراجعة جلدية أو جراحية عاجلة للاستئصال. يُرجى عدم حجز مراقبة اعتيادية.")
      : c.mgmt === "refer"
        ? tx("Dermatology referral for biopsy or excision. I have not reassured the patient.", "تحويل للجلدية للخزعة أو الاستئصال. لم أطمئن المريض.")
        : c.mgmt === "monitor"
          ? tx("I will take clinical and dermoscopic photographs today and repeat them at 3 months, and refer if the lesion changes. NICE NG12 score from this vignette is under 3.", "سألتقط صوراً سريرية وتنظيرية اليوم وأعيدها بعد ٣ أشهر، وأحوّل إذا تغيّرت الآفة. درجة NICE NG12 في هذه القصة أقل من ٣.")
          : tx("No referral. Safety-net: return if it changes, bleeds, or looks different from the patient's other moles.", "لا تحويل. شبكة أمان: العودة إذا تغيّرت أو نزلت أو بدت مختلفة عن شامات المريض الأخرى.");
    if (lang() === "ar") {
      return [
        "مستشفى الحرس الوطني، المدينة المنورة — طب الأسرة",
        "ملاحظة تعليمية. ليست مريضاً حقيقياً. ليست نموذج المستشفى الرسمي.",
        "",
        "من: " + v.whoAr + ".",
        v.siteAr + ".",
        v.skinAr ? ("نوع البشرة في الأرشيف: " + v.skinAr + ".") : "فيتزباتريك: غير مسجّل.",
        "القصة (مبنية): " + v.durationAr + " " + v.changeAr,
        "القلق: " + v.worryAr,
        "الخطورة: " + v.risksAr,
        "",
        "تشخيص الأرشيف: " + (c.diagnosisPath || [c.diagnosis]).join(" → ") + " (" + c.confirm + ").",
        "قائمة النقاط الثلاث، قراءة تعليمية: " + threeScore(c.three) + " / 3.",
        "قائمة NICE NG12 السبعة الموزونة من القصة: " + n + (n >= 3 ? " — ٣ أو أكثر." : " — أقل من ٣."),
        "البطة القبيحة في القصة: " + (v.ugly ? "نعم" : "لا") + ".",
        "",
        "الطلب: " + ask,
        "",
        "التوثيق: صورة عامة بمسطرة، وصورة تنظير، والتاريخ، والموضع، ونوع الضوء. اذكر إن أجبرك الهلام أو الشعر أو الوهج أو الغشاوة على إعادة الالتقاط.",
        "الصورة: " + c.id + " · " + c.license + " · " + c.attribution + " · " + c.sourceUrl
      ].join("\n");
    }
    return [
      "National Guard Hospital, Medina — family medicine",
      "Teaching note. Not a real patient. Not an official hospital form.",
      "",
      "Who: " + v.who + ".",
      "Site: " + v.site + ".",
      v.skin ? ("Skin type in the archive: " + v.skin + ".") : "Fitzpatrick type: not recorded.",
      "History (constructed): " + v.duration + " " + v.change,
      "Worry: " + v.worry,
      "Risk: " + v.risks,
      "",
      "Archive diagnosis: " + (c.diagnosisPath || [c.diagnosis]).join(" → ") + " (" + c.confirm + ").",
      "3-point checklist, teaching read: " + threeScore(c.three) + " / 3.",
      "NICE NG12 weighted 7-point from the vignette: " + n + (n >= 3 ? " — at or above 3." : " — under 3."),
      "Ugly duckling in the vignette: " + (v.ugly ? "yes" : "no") + ".",
      "",
      "Request: " + ask,
      "",
      "Document: overview photo with a ruler, dermoscopic photo, date, site, and which light (contact non-polarised, contact polarised, or non-contact polarised). Say if gel, hair, glare or blur made you retake.",
      "Image: " + c.id + " · " + c.license + " · " + c.attribution + " · " + c.sourceUrl
    ].join("\n");
  }

  function doneCard(c) {
    const ok = caseCorrect(c, session.picks);
    const lic = c.license === "CC-0" ? t("commercialOk") : t("commercialAttr");
    return `<div class="feedback ${ok ? "ok" : "bad"}"><b>${esc(ok ? t("correct") : t("incorrect"))}</b></div>
      <h2>${esc(t("explanation"))}</h2>
      <p>${esc(explainOf(c))}</p>
      <p class="note">${esc(t("threeMo"))}</p>
      <h2>${esc(t("trapTitle"))}</h2>
      <p>${esc(trapLine(c))}</p>
      ${session.trapMiss ? `<p class="feedback bad">${esc(t("adeqWhy"))}</p>` : ""}
      <p class="note">${esc(t("ticksNote"))}</p>
      <h2>${esc(t("letterTitle"))}</h2>
      <textarea class="letter" id="letter" readonly>${esc(letterText(c))}</textarea>
      <p><button class="btn" data-copy="1">${esc(t("copyLetter"))}</button></p>
      <h2>${esc(t("docTitle"))}</h2>
      <ul class="prose">
        ${(lang() === "ar"
          ? ["صورة عامة بمسطرة، مع إطار التنظير.", "التاريخ والموضع ونوع الضوء.", "درجة النقاط الثلاث ودرجة NICE السبعة الموزونة من القصة.", "هل أعدت التقاط إطار وسخ.", "بماذا أخبرت المريض أن يعود."]
          : ["Clinical overview with a ruler, plus the dermoscopic frame.", "Date, site, and which light you used.", "3-point score and the NICE weighted 7-point score from the history.", "Whether you retook a dirty frame.", "What you told the patient to come back for."]
        ).map(line => `<li>${esc(line)}</li>`).join("")}
      </ul>
      <dl class="facts">
        <dt>${esc(t("ground"))}</dt><dd>${esc(c.diagnosisPath.join(" → "))}</dd>
        <dt>${esc(t("confirm"))}</dt><dd>${esc(c.confirm)}</dd>
        <dt>${esc(t("fitz"))}</dt><dd>${esc(c.fitzpatrick || t("notRecorded"))}</dd>
        <dt>${esc(t("licence"))}</dt><dd><span class="lic ${c.nc ? "nc" : ""}">${esc(c.license)}</span> ${esc(lic)}</dd>
        <dt>${esc(t("attribution"))}</dt><dd>${esc(c.attribution)}</dd>
        <dt>${esc(t("source"))}</dt><dd><a href="${esc(c.sourceUrl)}">${esc(c.sourceUrl)}</a></dd>
      </dl>
      <div class="row">
        <button class="btn" data-retry="1">${esc(t("again"))}</button>
        <button class="btn primary" data-another="1">${esc(t("another"))}</button>
      </div>`;
  }

  function sameFlags(a, b) {
    return Object.keys(b).every(k => !!a[k] === !!b[k]);
  }

  function caseCorrect(c, picks) {
    const v = D.vignetteFor(c);
    const th = picks.three || {};
    const ticks = ["asym", "net", "blue"].every(k => !!th[k] === !!c.three[k]);
    const adeq = !v.trap || (picks.adequacy === "retake" && !session.trapMiss);
    return adeq && picks.step1 === c.step1 && picks.step2 === c.step2 && picks.mgmt === c.mgmt && ticks &&
      sameFlags(picks.nice || {}, v.nice) && sameFlags(picks.abcde || {}, v.abcde) && !!picks.ugly === !!v.ugly;
  }

  function startCase(id) {
    const c = byId(id);
    session = {
      id: id, step: 0, revealed: null, trapMiss: false,
      picks: {
        three: { asym: false, net: false, blue: false },
        nice: { size: false, shape: false, colour: false, diam: false, inflam: false, ooze: false, sensation: false },
        abcde: { a: false, b: false, c: false, d: false, e: false },
        ugly: false
      },
      scope: freshScope(c)
    };
    route = "case";
  }

  function gradeCase() {
    const c = byId(session.id);
    const ok = caseCorrect(c, session.picks);
    S.cases = S.cases || {};
    const prev = S.cases[c.id] || { ef: 2.5, interval: 0, reps: 0, tries: 0 };
    prev.tries += 1;
    prev.wrong = !ok;
    prev.when = Date.now();
    if (ok) {
      prev.reps = (prev.reps || 0) + 1;
      prev.interval = prev.reps === 1 ? 1 : (prev.reps === 2 ? 3 : Math.max(1, Math.round((prev.interval || 3) * prev.ef)));
      prev.ef = Math.min(2.8, (prev.ef || 2.5) + 0.1);
      prev.due = Date.now() + prev.interval * 86400000;
    } else {
      prev.reps = 0;
      prev.interval = 0;
      prev.ef = Math.max(1.3, (prev.ef || 2.5) - 0.2);
      prev.due = Date.now();
    }
    S.cases[c.id] = prev;
    save();
  }

  function viewDrills() {
    return `<section><h1>${esc(t("tabDrills"))}</h1>
      <div class="blocks">
        ${cardLink("lab", t("labTitle"), t("drillScope"))}
        ${cardLink("spot", t("spotTitle"), t("drillMenuSpot"))}
        ${cardLink("compare", t("compareTitle"), t("drillMenuCompare"))}
        ${cardLink("rapid", t("rapidTitle"), t("drillMenuRapid"))}
        ${cardLink("progress", t("reviewMissed"), t("cardReview"))}
      </div></section>`;
  }

  function spotPool() { return all().filter(c => c.hotspot); }

  function viewSpot() {
    const pool = spotPool();
    if (!spot) spot = { i: 0, revealed: false, hit: null, ok: 0, n: 0 };
    const c = pool[spot.i % pool.length];
    const h = c.hotspot;
    const mark = spot.revealed ? `<span class="ring" style="left:${h.x}%;top:${h.y}%;width:${h.r * 2}%;height:${h.r * 2}%"></span>` : "";
    const click = spot.hit ? `<span class="dot" style="left:${spot.hit.x}%;top:${spot.hit.y}%"></span>` : "";
    let fb = "";
    if (spot.revealed) {
      fb = `<div class="feedback ${spot.lastOk ? "ok" : "bad"}"><b>${esc(spot.lastOk ? t("spotHit") : t("spotMiss"))}</b></div>
        <button class="btn primary" data-spot-next="1">${esc(t("next"))}</button>`;
    }
    return `<section><h1>${esc(t("spotTitle"))}</h1><p>${esc(t("spotLead"))}</p>
      <p class="kicker">${esc(t("spotPrompt"))} ${esc(h.label)}</p>
      <figure class="shot tap" data-spot="1">${imgTag(c)}${mark}${click}</figure>
      <p class="credit">${caption(c)}</p>
      ${fb}
      <p class="note">${spot.n ? (spot.ok + " " + t("of") + " " + spot.n + " " + t("right")) : ""}</p>
    </section>`;
  }

  function viewCompare() {
    const bank = D.COMPARES || [];
    if (!compare) compare = { i: 0, revealed: false };
    const item = bank[compare.i % bank.length];
    const A = byId(item.a), B = byId(item.b);
    const btn = (c) => {
      let cls = "choice";
      if (compare.revealed && c.id === item.answer) cls += " good";
      if (compare.revealed && compare.picked === c.id && c.id !== item.answer) cls += " bad";
      return `<button class="${cls}" data-compare="${c.id}" ${compare.revealed ? "disabled" : ""}>${esc(c.id)}</button>`;
    };
    return `<section><h1>${esc(t("compareTitle"))}</h1><p>${esc(t("compareLead"))}</p>
      <h2>${esc(field(item, "prompt"))}</h2>
      <div class="pair">${shot(A)}${shot(B)}</div>
      <div class="choices">${btn(A)}${btn(B)}</div>
      ${compare.revealed ? `<div class="feedback ${compare.picked === item.answer ? "ok" : "bad"}"><p>${esc(field(item, "note"))}</p></div>
        <button class="btn primary" data-compare-next="1">${esc(t("next"))}</button>` : ""}
    </section>`;
  }

  function viewRapid() {
    if (!rapid) {
      const best = S.rapidBest || 0;
      return `<section><h1>${esc(t("rapidTitle"))}</h1><p>${esc(t("rapidLead"))}</p>
        <p>${esc(t("rapidBest"))}: <b>${best}</b></p>
        <button class="btn primary" data-rapid-start="1">${esc(t("rapidGo"))}</button></section>`;
    }
    if (rapid.over) {
      return `<section><h1>${esc(t("rapidEnd"))}</h1>
        <p class="scorebig">${rapid.ok} ${esc(t("right"))}</p>
        <p>${esc(t("rapidBest"))}: <b>${S.rapidBest || 0}</b></p>
        <button class="btn primary" data-rapid-start="1">${esc(t("again"))}</button></section>`;
    }
    const c = byId(rapid.id);
    const left = Math.max(0, Math.ceil((rapid.end - Date.now()) / 1000));
    return `<section><h1>${esc(t("rapidTitle"))}</h1>
      <p class="kicker"><span id="secs">${left}</span> ${esc(t("left"))} · ${esc(t("streak"))} ${rapid.streak} · ${rapid.ok} ${esc(t("right"))}</p>
      ${shot(c)}
      <div class="choices big">
        <button class="choice" data-rapid="safe">${esc(t("rapidSafe"))}</button>
        <button class="choice" data-rapid="act">${esc(t("rapidAct"))}</button>
      </div>
      ${rapid.flash ? `<div class="feedback ${rapid.flash === "ok" ? "ok" : "bad"}"><b>${esc(rapid.flash === "ok" ? t("correct") : t("incorrect"))}</b></div>` : ""}
    </section>`;
  }

  function stopRapid() {
    if (rapidTimer) clearInterval(rapidTimer);
    rapidTimer = null;
  }
  function startRapid() {
    stopRapid();
    rapid = { end: Date.now() + 60000, ok: 0, streak: 0, n: 0, id: null, over: false, flash: null, used: [] };
    nextRapidImage();
    rapidTimer = setInterval(() => {
      if (!rapid || rapid.over) return;
      if (Date.now() >= rapid.end) {
        rapid.over = true;
        S.rapidBest = Math.max(S.rapidBest || 0, rapid.ok);
        save();
        stopRapid();
        render();
        return;
      }
      const el = $("#secs");
      if (el) el.textContent = String(Math.max(0, Math.ceil((rapid.end - Date.now()) / 1000)));
    }, 250);
  }
  function nextRapidImage() {
    const bank = quizCases();
    let pool = bank.filter(c => rapid.used.indexOf(c.id) < 0);
    if (!pool.length) { rapid.used = []; pool = bank; }
    const c = pool[Math.floor(Math.random() * pool.length)];
    rapid.id = c.id;
    rapid.used.push(c.id);
    rapid.flash = null;
  }

  function viewProgress() {
    const cases = quizCases();
    const rows = cases.map(c => recOf(c.id)).filter(Boolean);
    const missed = cases.filter(c => recOf(c.id) && recOf(c.id).wrong);
    const due = cases.filter(c => { const r = recOf(c.id); return r && r.due && r.due <= Date.now() && r.wrong; });
    const full = rows.filter(r => !r.wrong).length;
    const list = (arr, empty) => arr.length ? arr.map(c => `<button class="caserow" data-open="${c.id}"><img src="${esc(c.file)}" alt=""><span><b>${esc(c.diagnosis)}</b><small>${esc(c.id)}</small></span></button>`).join("") : `<p>${esc(empty)}</p>`;
    return `<section><h1>${esc(t("tabProgress"))}</h1><p>${esc(t("progressLead"))}</p>
      <ul class="stats">
        <li><b>${rows.length}</b> ${esc(t("done"))}</li>
        <li><b>${full}</b> ${esc(t("mastered"))}</li>
        <li><b>${missed.length}</b> ${esc(t("missed"))}</li>
        <li><b>${due.length}</b> ${esc(t("due"))}</li>
        <li><b>${S.rapidBest || 0}</b> ${esc(t("rapidBest"))}</li>
      </ul>
      <h2>${esc(t("missed"))}</h2>
      <div class="caselist">${list(missed, t("noneMissed"))}</div>
      <h2>${esc(t("due"))}</h2>
      ${due.length ? "" : `<p class="note">${esc(t("noneDue"))}</p>`}
      <div class="caselist">${due.length ? list(due, "") : ""}</div>
      <button class="btn" data-reset="1">${esc(t("reset"))}</button>
    </section>`;
  }

  function viewSheet() {
    const sheet = (D.SHEET && (lang() === "ar" ? D.SHEET.ar : D.SHEET.en)) || "";
    return `<section class="sheet">
      <h1>${esc(t("sheetTitle"))}</h1>
      <p class="noprint"><button class="btn primary" data-print="1">${esc(t("print"))}</button></p>
      <p>${esc(t("sheetNote"))}</p>
      <div class="sheetgrid">${sheet}</div>
    </section>`;
  }

  function viewRefs() {
    const items = (D.REFS || []).map(r => `<li><b>${esc(r.use)}</b> ${esc(r.cite)}</li>`).join("");
    return `<section><h1>${esc(t("refsTitle"))}</h1><ul class="prose refs">${items}</ul>
      <p class="note">Educational aid. Not a medical device and not a National Guard Hospital protocol.</p></section>`;
  }

  function licenceNote(c) {
    if (c.nc || String(c.license || "").indexOf("NC") >= 0) return t("ncFlag");
    if (c.license === "schematic") return tx("Original drawing. Not a photograph.", "رسم أصلي. ليست صورة.");
    if (c.license === "CC-0") return t("commercialOk");
    if (c.license === "CC-BY-SA") return tx("Attribution and share-alike stay with the image.", "تبقى النسبة والمشاركة بالمثل مع الصورة.");
    return t("commercialAttr");
  }
  function creditPool() { return all().concat(D.moduleCases || []); }
  function licenceTallies(list) {
    const seen = new Set();
    const counts = { "CC-0": 0, "CC-BY": 0, "CC-BY-SA": 0, schematic: 0, other: 0, nc: 0, darker: 0 };
    list.forEach(c => {
      const key = c.file || c.id;
      if (seen.has(key)) return;
      seen.add(key);
      if (c.nc || String(c.license || "").indexOf("NC") >= 0) counts.nc += 1;
      if (Object.prototype.hasOwnProperty.call(counts, c.license)) counts[c.license] += 1;
      else counts.other += 1;
      if (c.fitzpatrick === "IV" || c.fitzpatrick === "V" || c.fitzpatrick === "VI") counts.darker += 1;
    });
    counts.files = seen.size;
    return counts;
  }

  function viewCredits() {
    const pool = creditPool();
    const rows = pool.map(c => `<tr>
      <td>${esc(c.id)}</td>
      <td>${esc(c.role)}</td>
      <td><span class="lic ${c.license === "CC-BY" ? "by" : ""}">${esc(c.license)}</span></td>
      <td>${esc(licenceNote(c))}</td>
      <td>${esc(c.attribution)}</td>
      <td>${esc(c.fitzpatrick || "—")}</td>
      <td>${esc(c.confirm)}</td>
      <td><a href="${esc(c.sourceUrl)}">${esc(c.id)}</a></td>
    </tr>`).join("");
    const unused = (D.NOT_USED || []).map(r => `<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td><td>${esc(r[2])}</td><td>${esc(r[3])}</td></tr>`).join("");
    const m = licenceTallies(pool);
    return `<section><h1>${esc(t("creditsTitle"))}</h1>
      <p>${esc(t("creditsLead"))}</p>
      <ul class="stats">
        <li>CC-0 <b>${m["CC-0"]}</b></li>
        <li>CC-BY <b>${m["CC-BY"]}</b></li>
        <li>CC-BY-SA <b>${m["CC-BY-SA"]}</b></li>
        <li>${esc(tx("Schematic", "مخطط"))} <b>${m.schematic}</b></li>
        <li>CC-BY-NC <b>${m.nc}</b></li>
        <li>${esc(tx("Fitzpatrick IV–VI photographs", "صور فيتزباتريك ٤–٦"))} <b>${m.darker}</b></li>
      </ul>
      <div class="tablewrap"><table>
        <thead><tr><th>${esc(tx("Id", "المعرّف"))}</th><th>${esc(tx("Role", "الدور"))}</th><th>${esc(t("licence"))}</th><th></th><th>${esc(t("attribution"))}</th><th>${esc(t("fitz"))}</th><th>${esc(t("confirm"))}</th><th>${esc(t("source"))}</th></tr></thead>
        <tbody>${rows}</tbody>
      </table></div>
      <h2>Surveyed, not bundled</h2>
      <div class="tablewrap"><table>
        <thead><tr><th>Source</th><th>What it is</th><th>Licence found</th><th>Why it is not in the app</th></tr></thead>
        <tbody>${unused}</tbody>
      </table></div>
      <p class="note">ISIC Terms §4.2 put each image under the contributor licence (CC0, BY, or BY-NC). CC-BY here is the archive field “CC-BY”; ISIC’s own permissive challenge sets specify CC BY 4.0. Attribution is shown even for CC-0. This is not legal advice. Before any sale, have the licences re-read.</p>
      <p class="note">Fonts: Cairo, DM Sans and Lexend, SIL Open Font License, bundled as woff2. No network font request.</p>
      <p class="note">Code in this app is original. The POCUS simulator was the visual reference and was not copied. No login, payment, course or certificate.</p>
    </section>`;
  }

  function viewRoad() {
    const items = (D.ROADMAP || []).map(r => `<li><b>${esc(lang() === "ar" ? r.ar : r.en)}</b>${lang() === "ar" ? "" : ""}<br><span class="note">${esc(lang() === "ar" ? r.en : r.ar)}</span></li>`).join("");
    return `<section><h1>${esc(t("roadTitle"))}</h1><p>${esc(t("roadLead"))}</p><ol class="prose">${items}</ol></section>`;
  }

  function optionLabel(opt) { return lang() === "ar" && opt.ar ? opt.ar : opt.en; }

  function sameSet(a, b) {
    const left = (a || []).slice().sort().join("|");
    const right = (b || []).slice().sort().join("|");
    return left === right;
  }

  function startModule(id) {
    const c = moduleById(id);
    if (!c) return;
    msession = {
      id: id, step: 0, revealed: null,
      picks: {},
      scope: { z: 1.15, x: 0, y: 0, hair: false, gel: false, glare: false, blur: false, pressure: false, pol: false }
    };
  }

  function moduleCorrect(c, picks) {
    return (c.questions || []).every(q => {
      if (q.kind === "flags") return sameSet(picks[q.id] || [], q.answer || []);
      return picks[q.id] === q.answer;
    });
  }

  function viewModule(name) {
    const lesson = (D.moduleLessons || {})[name];
    const list = moduleCases(name);
    const rows = list.map(c => `<button class="caserow" data-open-module="${esc(c.id)}">
      <img src="${esc(c.file)}" alt="">
      <span><b>${esc(field(c, "title"))}</b><small>${esc(c.id)} · ${esc(c.license)}${c.fitzpatrick ? " · F" + esc(c.fitzpatrick) : ""}${c.schematic ? " · " + esc(t("schematicBadge")) : ""}</small></span>
    </button>`).join("");
    return `<section>
      <h1>${esc(field(lesson, "title"))}</h1>
      <article class="prose">${field(lesson, "html")}</article>
      <h2>${esc(t("tabCases"))}</h2>
      <p>${list.length} ${esc(t("caseCount"))}</p>
      <div class="caselist">${rows}</div>
    </section>`;
  }

  function viewModuleCase() {
    if (!msession) {
      const name = route === "nailcase" ? "nail" : "keratin";
      const first = moduleCases(name)[0];
      if (!first) return "";
      startModule(first.id);
    }
    const c = moduleById(msession.id);
    if (!c) return "";
    const questions = c.questions || [];
    const q = questions[msession.step];
    const badge = c.schematic
      ? `<p class="schematic-flag">${esc(t("schematicBadge"))}</p>`
      : (String(c.imageType || "").indexOf("clinical") === 0 ? `<p class="schematic-flag">${esc(t("clinicalBadge"))}</p>` : `<p class="schematic-flag">${esc(t("dermoBadge"))}</p>`);
    let body = "";
    if (!q) body = moduleDone(c);
    else if (q.kind === "flags") body = moduleFlags(c, q);
    else body = moduleChoice(c, q);
    const aside = c.aside ? `<figure class="figure"><img src="${esc(c.aside)}" alt=""><figcaption>${esc(t("asideLead"))}</figcaption></figure>` : "";
    return `<section class="player">
      <p class="kicker">${esc(field(c, "title"))} · ${esc(c.id)}</p>
      <div class="playergrid"><div class="scope-col">${badge}${scopeBlock(c, msession.scope)}${aside}</div>
      <div><article class="vignette"><b>${esc(t("vignetteTitle"))}</b><p>${esc(field(c, "stem"))}</p></article>${body}</div></div>
    </section>`;
  }

  function moduleChoice(c, q) {
    const picked = msession.picks[q.id];
    const revealed = msession.revealed === q.id;
    const buttons = (q.options || []).map(opt => {
      let cls = "choice";
      if (revealed && opt.id === q.answer) cls += " good";
      if (revealed && opt.id === picked && opt.id !== q.answer) cls += " bad";
      if (picked === opt.id) cls += " on";
      return `<button class="${cls}" data-mpick="${esc(q.id)}" data-mval="${esc(opt.id)}" ${revealed ? "disabled" : ""}>${esc(optionLabel(opt))}</button>`;
    }).join("");
    const last = questionsLast(c, q.id);
    let fb = "";
    if (revealed) {
      const ok = picked === q.answer;
      fb = `<div class="feedback ${ok ? "ok" : "bad"}"><b>${esc(ok ? t("correct") : t("incorrect"))}</b>
        <span>${esc(t("expected"))}: ${esc(optionLabel((q.options || []).find(o => o.id === q.answer) || { en: q.answer }))}</span></div>
        <button class="btn primary" data-madvance="1">${esc(last ? t("finish") : t("next"))}</button>`;
    }
    return `<h2>${esc(field(q, "en") ? (lang() === "ar" && q.ar ? q.ar : q.en) : "")}</h2><div class="choices">${buttons}</div>${fb}`;
  }

  function moduleFlags(c, q) {
    const picked = msession.picks[q.id] || [];
    const revealed = msession.revealed === q.id;
    const buttons = (q.options || []).map(opt => {
      const on = picked.indexOf(opt.id) >= 0;
      const want = (q.answer || []).indexOf(opt.id) >= 0;
      const bad = revealed && on !== want;
      return `<button class="toggle ${on ? "on" : ""} ${revealed && want ? "good" : ""} ${bad ? "bad" : ""}" data-mflag="${esc(opt.id)}" aria-pressed="${on}" ${revealed ? "disabled" : ""}>${esc(optionLabel(opt))}</button>`;
    }).join("");
    let fb = "";
    if (revealed) {
      const ok = sameSet(picked, q.answer || []);
      fb = `<div class="feedback ${ok ? "ok" : "bad"}"><b>${esc(ok ? t("correct") : t("incorrect"))}</b></div>
        <button class="btn primary" data-madvance="1">${esc(t("next"))}</button>`;
    } else {
      fb = `<button class="btn primary" data-mlock="${esc(q.id)}">${esc(t("lock"))}</button>`;
    }
    return `<h2>${esc(lang() === "ar" && q.ar ? q.ar : q.en)}</h2><div class="toggles">${buttons}</div>${fb}`;
  }

  function questionsLast(c, qid) {
    const qs = c.questions || [];
    return qs.length && qs[qs.length - 1].id === qid;
  }

  function moduleDone(c) {
    const ok = moduleCorrect(c, msession.picks);
    const lic = licenceNote(c);
    const back = c.module === "nail" ? "nail" : "keratin";
    return `<div class="feedback ${ok ? "ok" : "bad"}"><b>${esc(ok ? t("correct") : t("incorrect"))}</b></div>
      <h2>${esc(t("explanation"))}</h2>
      <p>${esc(explainOf(c))}</p>
      <p class="note">${esc(t("ticksNote"))}</p>
      <dl class="facts">
        <dt>${esc(t("ground"))}</dt><dd>${esc((c.diagnosisPath || [c.diagnosis]).join(" → "))}</dd>
        <dt>${esc(t("confirm"))}</dt><dd>${esc(c.confirm || t("notRecorded"))}</dd>
        <dt>${esc(t("fitz"))}</dt><dd>${esc(c.fitzpatrick || t("notRecorded"))}</dd>
        <dt>${esc(t("licence"))}</dt><dd><span class="lic">${esc(c.license)}</span> ${esc(c.licenseName || "")} ${esc(lic)}</dd>
        <dt>${esc(t("attribution"))}</dt><dd>${esc(c.attribution || "")}</dd>
        <dt>${esc(t("source"))}</dt><dd><a href="${esc(c.sourceUrl)}">${esc(c.sourceUrl)}</a></dd>
      </dl>
      <div class="row">
        <button class="btn" data-mretry="1">${esc(t("again"))}</button>
        <button class="btn primary" data-go="${back}">${esc(t("moduleBack"))}</button>
      </div>`;
  }

  document.addEventListener("click", (ev) => {
    const el = ev.target.closest("[data-go],[data-jump],[data-lesson],[data-filter],[data-open],[data-pick],[data-tick],[data-lock],[data-advance],[data-retry],[data-another],[data-pattern],[data-pattern-next],[data-pattern-reset],[data-spot-next],[data-compare],[data-compare-next],[data-rapid],[data-rapid-start],[data-reset],[data-print],[data-spot],[data-flag],[data-ugly],[data-scope],[data-zoom],[data-lab],[data-copy],[data-open-module],[data-mpick],[data-mflag],[data-mlock],[data-madvance],[data-mretry]");
    if (!el) return;
    if (el.hasAttribute("data-go")) { go(el.getAttribute("data-go")); return; }
    if (el.hasAttribute("data-open-module")) {
      const id = el.getAttribute("data-open-module");
      const c = moduleById(id);
      startModule(id);
      location.hash = c && c.module === "nail" ? "nailcase" : "keratincase";
      route = location.hash.slice(1);
      render();
      return;
    }
    if (el.hasAttribute("data-mpick")) {
      msession.picks[el.getAttribute("data-mpick")] = el.getAttribute("data-mval");
      msession.revealed = el.getAttribute("data-mpick");
      render();
      return;
    }
    if (el.hasAttribute("data-mflag")) {
      const id = el.getAttribute("data-mflag");
      const cur = msession.picks.flags || [];
      msession.picks.flags = cur.indexOf(id) >= 0 ? cur.filter(x => x !== id) : cur.concat([id]);
      render();
      return;
    }
    if (el.hasAttribute("data-mlock")) {
      msession.revealed = el.getAttribute("data-mlock");
      if (!msession.picks.flags) msession.picks.flags = [];
      render();
      return;
    }
    if (el.hasAttribute("data-madvance")) {
      msession.step += 1;
      msession.revealed = null;
      render();
      return;
    }
    if (el.hasAttribute("data-mretry")) { startModule(msession.id); render(); return; }
    if (el.hasAttribute("data-jump")) {
      const j = el.getAttribute("data-jump");
      if (el.hasAttribute("data-random") || j === "case" && el.hasAttribute("data-random")) {
        const bank = quizCases();
        startCase(bank[Math.floor(Math.random() * bank.length)].id);
        location.hash = "case";
        render();
        return;
      }
      if (j === "case") {
        startCase(quizCases()[0].id);
        location.hash = "case";
        render();
        return;
      }
      go(j);
      return;
    }
    if (el.hasAttribute("data-lesson")) { lessonId = el.getAttribute("data-lesson"); render(); return; }
    if (el.hasAttribute("data-filter")) { filter = el.getAttribute("data-filter"); render(); return; }
    if (el.hasAttribute("data-open")) {
      queue = [];
      startCase(el.getAttribute("data-open"));
      location.hash = "case";
      render();
      return;
    }
    if (el.hasAttribute("data-pick")) {
      const key = el.getAttribute("data-pick");
      const val = el.getAttribute("data-val");
      session.picks[key] = val;
      session.revealed = key;
      if (key === "adequacy") {
        if (val === "retake") {
          session.scope.hair = false;
          session.scope.gel = false;
          session.scope.glare = false;
          session.scope.blur = false;
          session.trapMiss = false;
        } else session.trapMiss = true;
      }
      render();
      return;
    }
    if (el.hasAttribute("data-tick")) {
      const k = el.getAttribute("data-tick");
      session.picks.three[k] = !session.picks.three[k];
      render();
      return;
    }
    if (el.hasAttribute("data-flag")) {
      const parts = el.getAttribute("data-flag").split(".");
      session.picks[parts[0]][parts[1]] = !session.picks[parts[0]][parts[1]];
      render();
      return;
    }
    if (el.hasAttribute("data-ugly")) {
      session.picks.ugly = !session.picks.ugly;
      render();
      return;
    }
    if (el.hasAttribute("data-scope") || el.hasAttribute("data-zoom")) {
      const sc = activeScope();
      if (!sc) return;
      if (el.hasAttribute("data-zoom")) {
        const z = el.getAttribute("data-zoom");
        if (z === "in") sc.z = Math.min(3.4, sc.z + 0.28);
        else if (z === "out") sc.z = Math.max(1, sc.z - 0.28);
        else { sc.z = 1.2; sc.x = 0; sc.y = 0; }
      } else {
        const k = el.getAttribute("data-scope");
        sc[k] = !sc[k];
      }
      render();
      return;
    }
    if (el.hasAttribute("data-lab")) {
      lab.id = el.getAttribute("data-lab");
      lab.scope = { z: 1.2, x: 0, y: 0, hair: false, gel: false, glare: false, blur: false, pressure: false, pol: false };
      render();
      return;
    }
    if (el.hasAttribute("data-copy")) {
      const ta = document.getElementById("letter");
      if (ta) {
        const done = () => { el.textContent = t("copied"); };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(ta.value).then(done).catch(() => {
            ta.focus(); ta.select();
            try { if (document.execCommand("copy")) done(); } catch (e) {}
          });
        } else {
          ta.focus(); ta.select();
          try { if (document.execCommand("copy")) done(); } catch (e) {}
        }
      }
      return;
    }
    if (el.hasAttribute("data-lock")) {
      session.revealed = el.getAttribute("data-lock") || "three";
      render();
      return;
    }
    if (el.hasAttribute("data-advance")) {
      const c = byId(session.id);
      if (stepList(c)[session.step] === "mgmt") gradeCase();
      session.step += 1;
      session.revealed = null;
      render();
      return;
    }
    if (el.hasAttribute("data-retry")) { startCase(session.id); render(); return; }
    if (el.hasAttribute("data-another")) {
      const bank = quizCases();
      const i = bank.findIndex(c => c.id === session.id);
      startCase(bank[(i + 1) % bank.length].id);
      render();
      return;
    }
    if (el.hasAttribute("data-pattern")) {
      pattern.picked = el.getAttribute("data-pattern");
      pattern.revealed = true;
      const item = D.PATTERN_QUIZ[pattern.i];
      if (pattern.picked === item.answer) pattern.ok += 1;
      render();
      return;
    }
    if (el.hasAttribute("data-pattern-next")) {
      pattern.i += 1;
      pattern.revealed = false;
      pattern.picked = null;
      if (pattern.i >= D.PATTERN_QUIZ.length) pattern.done = true;
      render();
      return;
    }
    if (el.hasAttribute("data-pattern-reset")) { pattern = { i: 0, done: false, ok: 0, picked: null, revealed: false }; render(); return; }
    if (el.hasAttribute("data-spot") && spot && !spot.revealed) {
      const img = el.querySelector("img");
      const r = img.getBoundingClientRect();
      const x = (ev.clientX - r.left) / r.width * 100;
      const y = (ev.clientY - r.top) / r.height * 100;
      const pool = spotPool();
      const c = pool[spot.i % pool.length];
      const h = c.hotspot;
      const dist = Math.hypot(x - h.x, y - h.y);
      spot.hit = { x, y };
      spot.revealed = true;
      spot.lastOk = dist <= h.r;
      spot.n += 1;
      if (spot.lastOk) spot.ok += 1;
      render();
      return;
    }
    if (el.hasAttribute("data-spot-next")) {
      spot.i += 1;
      spot.revealed = false;
      spot.hit = null;
      render();
      return;
    }
    if (el.hasAttribute("data-compare")) {
      compare.picked = el.getAttribute("data-compare");
      compare.revealed = true;
      render();
      return;
    }
    if (el.hasAttribute("data-compare-next")) {
      compare.i += 1;
      compare.revealed = false;
      compare.picked = null;
      render();
      return;
    }
    if (el.hasAttribute("data-rapid-start")) { startRapid(); render(); return; }
    if (el.hasAttribute("data-rapid") && rapid && !rapid.over && !rapid.flash) {
      const c = byId(rapid.id);
      const want = el.getAttribute("data-rapid") === "act";
      const ok = want === actionNeeded(c.mgmt);
      rapid.n += 1;
      if (ok) { rapid.ok += 1; rapid.streak += 1; rapid.flash = "ok"; }
      else { rapid.streak = 0; rapid.flash = "bad"; }
      render();
      setTimeout(() => {
        if (!rapid || rapid.over) return;
        nextRapidImage();
        render();
      }, 450);
      return;
    }
    if (el.hasAttribute("data-reset")) {
      if (confirm(t("resetConfirm"))) {
        S = { lang: lang() };
        save();
        render();
      }
      return;
    }
    if (el.hasAttribute("data-print")) { window.print(); }
  });

  function bindScope(scope) {
    const well = document.querySelector("[data-well]");
    const stage = document.querySelector("[data-stage]");
    if (!well || !stage || !scope) return;
    const apply = () => {
      stage.style.transform = "translate(" + scope.x + "px," + scope.y + "px) scale(" + scope.z + ")";
    };
    apply();
    let drag = null;
    const pts = new Map();
    well.addEventListener("pointerdown", (e) => {
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 1) drag = { x: e.clientX, y: e.clientY, ox: scope.x, oy: scope.y, oz: scope.z, dist: 0 };
      try { well.setPointerCapture(e.pointerId); } catch (err) {}
    });
    well.addEventListener("pointermove", (e) => {
      if (!pts.has(e.pointerId)) return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size >= 2 && drag) {
        const arr = Array.from(pts.values());
        const dist = Math.hypot(arr[0].x - arr[1].x, arr[0].y - arr[1].y);
        if (!drag.dist) drag.dist = dist || 1;
        scope.z = Math.min(3.4, Math.max(1, drag.oz * (dist / drag.dist)));
        apply();
        return;
      }
      if (drag && pts.size === 1) {
        scope.x = drag.ox + (e.clientX - drag.x);
        scope.y = drag.oy + (e.clientY - drag.y);
        apply();
      }
    });
    const end = (e) => { pts.delete(e.pointerId); if (!pts.size) drag = null; };
    well.addEventListener("pointerup", end);
    well.addEventListener("pointercancel", end);
    well.addEventListener("wheel", (e) => {
      e.preventDefault();
      scope.z = Math.min(3.4, Math.max(1, scope.z + (e.deltaY < 0 ? 0.12 : -0.12)));
      apply();
    }, { passive: false });
  }

  $("#btnLang").addEventListener("click", () => {
    S.lang = lang() === "ar" ? "en" : "ar";
    save();
    render();
  });

  window.addEventListener("hashchange", () => {
    const h = (location.hash || "#home").slice(1);
    if (h && h !== route) {
      if (h !== "rapid") leaveRapid();
      route = h;
      render();
    }
  });

  const initial = (location.hash || "#home").slice(1);
  if (initial) route = initial;
  if (!S.lang) S.lang = "en";
  render();
})();
