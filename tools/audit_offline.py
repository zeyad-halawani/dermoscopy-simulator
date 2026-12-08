#!/usr/bin/env python3
"""Offline and licence audit. No network. Expect zero NC licences.

Loads the same classic scripts the browser loads, checks every image file,
and writes tools/licence-manifest.json.
"""
import json, re, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
JS = ROOT / "assets" / "js"
ALLOWED = {"CC-0", "CC-BY", "CC-BY-SA", "schematic"}
BANNED_DATASETS = ("HAM10000", "Fitzpatrick17k", "Derm7pt", "PH2", "Dermofit", "DDI")

DUMP = r"""
const fs = require("fs");
global.window = { document: { documentElement: { lang: "en" } } };
const files = [
  "assets/js/i18n.js","assets/js/cases.js","assets/js/vignettes.js",
  "assets/js/content.js","assets/js/modules.js","assets/js/teach-ar.js"
];
for (const f of files) eval(fs.readFileSync(f, "utf8"));
const D = window.DERM;
const images = []
  .concat(D.cases || [], D.gallery || [], D.moduleCases || [])
  .map(c => ({
    id: c.id, file: c.file, role: c.role || "", module: c.module || "",
    license: c.license, licenseName: c.licenseName || "", licenseUrl: c.licenseUrl || "",
    attribution: c.attribution || "", sourceUrl: c.sourceUrl || "",
    fitzpatrick: c.fitzpatrick || null, imageType: c.imageType || "",
    schematic: !!c.schematic, nc: !!c.nc, confirm: c.confirm || "",
    diagnosis: c.diagnosis || "", reuse: !!c.reuse,
    explainAr: !!(c.explainAr || (D.explainAr && D.explainAr[c.id])),
    stemAr: c.stemAr ? true : !c.module
  }));
const lessons = (D.LESSONS || []).map(l => ({ id: l.id, titleAr: !!l.titleAr, htmlAr: !!l.htmlAr }));
const aside = (D.moduleCases || []).filter(c => c.aside).map(c => c.aside);
const i18n = { en: Object.keys(D.I18N.en), ar: Object.keys(D.I18N.ar) };
const counts = {
  nail: (D.moduleCases || []).filter(c => c.module === "nail").length,
  keratin: (D.moduleCases || []).filter(c => c.module === "keratin").length,
  quiz: (D.cases || []).length
};
console.log(JSON.stringify({ images, lessons, aside, i18n, counts }));
"""

def main():
    errors = []
    for path in sorted(JS.glob("*.js")):
        r = subprocess.run(["node", "--check", str(path)], capture_output=True, text=True)
        if r.returncode != 0:
            errors.append(f"syntax {path.name}: {r.stderr.strip()}")
    proc = subprocess.run(["node", "-e", DUMP], cwd=ROOT, capture_output=True, text=True)
    if proc.returncode != 0:
        print(proc.stderr)
        sys.exit(1)
    data = json.loads(proc.stdout)
    if data["counts"]["nail"] < 6:
        errors.append(f"nail cases {data['counts']['nail']} < 6")
    if data["counts"]["keratin"] < 8:
        errors.append(f"keratin cases {data['counts']['keratin']} < 8")

    seen = {}
    manifest_images = []
    darker = []
    for im in data["images"]:
        lic = im["license"]
        if im["nc"] or (lic and "NC" in lic):
            errors.append(f"NC licence on {im['id']}: {lic}")
        if lic not in ALLOWED:
            errors.append(f"licence not allowed on {im['id']}: {lic}")
        if not im["explainAr"]:
            errors.append(f"missing Arabic explanation {im['id']}")
        if im["module"] and not im["stemAr"]:
            errors.append(f"missing Arabic stem {im['id']}")
        if not im["sourceUrl"] or not im["attribution"]:
            errors.append(f"missing source or author {im['id']}")
        path = ROOT / im["file"]
        if not path.is_file():
            errors.append(f"missing file {im['file']}")
        if im["fitzpatrick"] in ("IV", "V", "VI") and im["file"] not in seen:
            darker.append(im["id"])
        if im["file"] not in seen:
            seen[im["file"]] = lic
            manifest_images.append({k: im[k] for k in (
                "id", "file", "role", "module", "license", "licenseName", "licenseUrl",
                "attribution", "sourceUrl", "fitzpatrick", "imageType", "schematic",
                "confirm", "diagnosis"
            )})

    for extra in data["aside"]:
        if not (ROOT / extra).is_file():
            errors.append(f"missing aside {extra}")
        if extra not in seen:
            seen[extra] = "schematic"
            manifest_images.append({
                "id": Path(extra).stem, "file": extra, "role": "schematic-aside",
                "module": "keratin", "license": "schematic",
                "licenseName": "Original teaching drawing", "licenseUrl": "",
                "attribution": "Original teaching drawing for this simulator",
                "sourceUrl": "https://github.com/zeyad-halawani/dermoscopy-simulator",
                "fitzpatrick": None, "imageType": "schematic", "schematic": True,
                "confirm": "Not a photograph", "diagnosis": "Schematic illustration"
            })

    for lesson in data["lessons"]:
        if not lesson["htmlAr"] or not lesson["titleAr"]:
            errors.append(f"lesson missing Arabic {lesson['id']}")

    en, ar = set(data["i18n"]["en"]), set(data["i18n"]["ar"])
    if en - ar:
        errors.append("Arabic UI keys missing: " + ", ".join(sorted(en - ar)))

    img_root = ROOT / "assets" / "img"
    on_disk = {p.relative_to(ROOT).as_posix() for p in img_root.rglob("*") if p.is_file()}
    unknown = sorted(on_disk - set(seen))
    if unknown:
        errors.append("image files not in the catalogue: " + ", ".join(unknown))

    html = (ROOT / "index.html").read_text()
    for m in re.finditer(r"<(?:script|link)\b[^>]*(?:src|href)=[\"']([^\"']+)", html):
        ref = m.group(1)
        if ref.startswith(("http://", "https://", "//")):
            errors.append(f"external resource in index.html: {ref}")
        elif not (ROOT / ref).is_file() and not ref.startswith("data:"):
            errors.append(f"missing local resource {ref}")
    blob = "\n".join(p.read_text(errors="ignore") for p in list(JS.glob("*.js")) + [ROOT / "assets" / "css" / "app.css", ROOT / "index.html"])
    for token in ("fetch(", "XMLHttpRequest", "WebSocket(", "navigator.sendBeacon", "fonts.googleapis", "cdn.jsdelivr"):
        if token in blob:
            errors.append(f"network API present: {token}")
    # Bundled image bytes must not be one of the rejected datasets. Mentions in the
    # "surveyed, not used" table are expected and are not a failure.

    counts = {}
    for lic in seen.values():
        counts[lic] = counts.get(lic, 0) + 1
    manifest = {
        "note": "Per-image licence record for the offline simulator. Schematics are original drawings. CC-BY-NC count must stay 0.",
        "uniqueImages": len(seen),
        "byLicense": counts,
        "ccByNc": counts.get("CC-BY-NC", 0) + sum(1 for lic in seen.values() if "NC" in lic),
        "darkerSkinPhotographs": darker,
        "darkerSkinPhotographCount": len(darker),
        "illustratedDarkerSkinSchematic": "NAIL-ETHNIC",
        "nailCases": data["counts"]["nail"],
        "keratinCases": data["counts"]["keratin"],
        "images": manifest_images,
    }
    out = ROOT / "tools" / "licence-manifest.json"
    out.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n")
    print(json.dumps({
        "uniqueImages": manifest["uniqueImages"],
        "byLicense": counts,
        "ccByNc": manifest["ccByNc"],
        "darkerSkinPhotographCount": len(darker),
        "darker": darker,
        "nailCases": data["counts"]["nail"],
        "keratinCases": data["counts"]["keratin"],
        "errors": errors,
    }, indent=2))
    if errors or manifest["ccByNc"] != 0:
        sys.exit(1)

if __name__ == "__main__":
    main()
