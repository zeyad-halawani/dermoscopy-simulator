# Dermoscopy Simulator

Offline trainer for family medicine residents learning pigmented-lesion dermoscopy. Written for Dr. Zeyad Halawani (Saudi Board family medicine, National Guard Hospital, Medina) and for primary-care doctors learning with him.

It is an educational MVP. It is not a medical device, not a hospital protocol, and not for diagnosis or patient care.

## Open it offline

1. Unzip the folder if you received a zip.
2. Double-click `index.html`. It runs from the `file://` protocol.
3. No install, no server, and no internet. Progress stays in this browser (`localStorage` key `dermoscopy-sim-v1`).

Arabic interface: the **ع** button. Layout switches to RTL. Clinical teaching paragraphs stay in English in this version. Buttons, navigation, scores and feedback labels switch.

Phone layout is the default. It also works on a desktop browser.

## Clinic realism

Cases open in a dermoscope ring: drag, pinch or zoom, and toggle gel, hair, glare, blur and a drawn pressure-blanch. Eight cases start dirty so you retake before you read. Two metadata-matched light pairs (same patient id, no shared lesion id) can switch polarised and non-polarised. Other images were published in one light only.

Each case has a constructed Medina clinic history (duration, change, risk, worry). Age, sex, site and Fitzpatrick type are used only when ISIC stored them. The history is not the archive record. Decisions add the NICE NG12 weighted 7-point checklist, ABCDE, the ugly-duckling sign, a 3-month photograph plan, and a copyable referral note. The two-step algorithm, 3-point checklist and pattern analysis stay.

## What is inside

- **Learn** — polarised versus non-polarised light, structures, the two-step algorithm, the 3-point checklist, acral patterns, and a skin-of-colour gap note.
- **Patterns** — global patterns (reticular, homogeneous, starburst, multicomponent, parallel furrow, parallel ridge, plus SK, dermatofibroma and BCC patterns) and a short quiz.
- **Cases** — 36 real ISIC cases. Each asks step 1, step 2, the 3-point score, and a family-medicine action (reassure, monitor, refer, excise), with immediate feedback.
- **Drills** — tap the structure, side-by-side compare, and a 60-second sort.
- **Progress** — missed cases and a simple spaced review (wrong answers are due immediately; a fully correct review waits 1 day, then 3, then longer).
- **Cheat sheet** — one page, printable.
- **Credits** — every image, with the exact ISIC `copyright_license` field.
- **Still to do** — the open list for the next round.

There is no login, payment, course, or certificate.

## Images in this build

All 50 photographs are from the [ISIC Archive](https://www.isic-archive.com/). Each file is named with its ISIC id. The per-image licence is the archive field `copyright_license`. Full rows (attribution, confirmation, Fitzpatrick type, source URL) are on the Credits screen and in `tools/image_meta.json`.

| Licence field | Images | Commercial use |
| --- | ---: | --- |
| CC-0 | 40 | Allowed. Attribution is not required by CC0; it is shown anyway. |
| CC-BY | 10 | Allowed if the attribution stays with the image. |
| CC-BY-NC | 0 | None included, so a later paid edition does not have to swap these out. |

| | Count |
| --- | ---: |
| Quiz cases | 36 |
| Of those, histopathology in the archive | 34 |
| Quiz cases on Fitzpatrick IV | 10 (all CC-0, all histopathology) |
| Acral quiz cases | 10 |
| Extra learn-only images | 14 |
| Fitzpatrick V–VI images | 10 (6 dermoscopic “Benign, not further specified”; 4 clinical close-ups with histopathology) |
| Images on Fitzpatrick IV–VI in total | 20 |

Two quiz cases do not have a confirmation method stored: `ISIC_0000257` (diagnosis recorded only as Benign; parallel furrow) and `ISIC_0000199` (Spitz naevus; starburst). They are labelled that way in the case.

ISIC Terms §4.2 licence each image under the contributor’s choice (CC0, BY, or BY-NC). The field in the API is `CC-0` or `CC-BY` with no version number. ISIC’s own permissive challenge bundles specify CC BY 4.0. This README is not legal advice. Before any sale, have the licences read again.

Source page for an image: `https://api.isic-archive.com/images/ISIC_#######/`

Images were resized to a longest side of about 860 pixels, JPEG quality 78. The whole image folder is about 2.8 MB.

## Skin of colour — the gap

Fitzpatrick labels are used only when ISIC recorded `fitzpatrick_skin_type`. Nothing was guessed from the photograph.

- Type IV dermoscopy with a real diagnosis and histopathology is in the quiz (melanoma, melanoma in situ, naevus, blue naevus, dermatofibroma, seborrhoeic keratosis, lentigo), all CC-0.
- Type V and VI **dermoscopy** under CC-BY exists in large numbers, but in this search the diagnosis is only “Benign”, from one contributor’s clinical assessment, not histopathology. Six of those are in the learn gallery and are not quiz ground truth.
- Type V–VI images with histopathology and a specific diagnosis under CC-BY were **clinical close-ups**, not dermoscopy (BCC, naevus, seborrhoeic keratosis). They are badged “Clinical photograph — not dermoscopy”.
- No CC-0 or CC-BY dermoscopic image of a specified malignant diagnosis on Fitzpatrick V or VI was found to include.
- Nail unit: ISIC `anatom_site_special` fingernail and toenail returned **zero** images under CC-0, CC-BY and CC-BY-NC. Nail melanoma is described in the lesson and is not illustrated.

## Datasets and projects surveyed

| Source | What it is | Licence found | Commercial use | Decision |
| --- | --- | --- | --- | --- |
| ISIC Archive, per image | Dermoscopy and some clinical close-ups | CC-0, CC-BY, or CC-BY-NC, chosen per image ([terms](https://www.isic-archive.com/terms-conditions) §4.2) | CC-0 and CC-BY yes; CC-BY-NC no | **Used.** Only CC-0 and CC-BY. |
| HAM10000 | 10,015 dermoscopic images | CC BY-NC 4.0 (Harvard Dataverse; Tschandl, Rosendahl, Kittler, Sci Data 2018) | No | Rejected. Many of the same files are also in ISIC under non-commercial terms. The per-image ISIC field was the filter. |
| Fitzpatrick17k | 16,577 clinical atlas photos, not dermoscopy | CC BY-NC-SA 3.0, as stated in the [mattgroh/fitzpatrick17k](https://github.com/mattgroh/fitzpatrick17k) README. Images are from DermaAmin and Atlas Dermatologico. | No | Rejected. |
| DDI (Stanford Diverse Dermatology Images) | 656 clinical photos, not dermoscopy, pathology-proven, Fitzpatrick I–VI | Stanford research use agreement: personal non-commercial research, no redistribution, no derivatives | No | Rejected. |
| PAD-UFES-20 | 2,298 smartphone clinical photos, not dermoscopy, with Fitzpatrick type | CC BY 4.0, as stated for the Mendeley record (doi:10.17632/zr7vgbcyr2.1) by the dataset paper and its mirrors | Yes, with attribution | Not bundled. Right licence, wrong modality. ISIC already supplied CC-BY clinical close-ups with Fitzpatrick labels. |
| Derm7pt | Dermoscopic and clinical pairs with 7-point labels | CC BY-NC-SA 4.0 ([jeremykawahara/derm7pt](https://github.com/jeremykawahara/derm7pt) `LICENSE.txt`) | No | Rejected. The 7-point paper is cited. Images and that code were not reused. |
| PH² | 200 dermoscopic images with criteria | Research and education only. The [ADDI page](https://www.fc.up.pt/addi/ph2%20database.html) prohibits redistribution and commercial use. | No | Rejected. |
| Dermofit | 1,300 clinical photographs | Paid academic licence from the University of Edinburgh. That licence excludes educational and commercial use. | No, without a separate commercial licence | Rejected. |
| POCUS simulator | Sister project for look and navigation | No licence file in [zeyad-halawani/pocus-simulator](https://github.com/zeyad-halawani/pocus-simulator) | Not established | Look and navigation matched. Source was not copied. |
| thelynchlab/dermoscopy-app | MIT desktop scorer for an adversarial study | MIT code; no teaching set | Code yes, nothing to reuse for this curriculum | Not reused. |
| tmfreiberg/human-against-machine | MIT browser demo | MIT code; images would be HAM10000 (CC BY-NC) and are not in the repo | Images no | Not reused. Needs a downloaded model, which breaks offline `file://`. |
| DermaChallenge, YouDermoscopy | Hosted teaching games | Proprietary | No | Not reused. |
| Derma-Sim | Case prototype | No licence found; fictional cases, aiming at HAM10000 | No | Not reused. |

## What was reused, and why

- ISIC CC-0 and CC-BY photographs and their metadata (diagnosis, confirmation, site, age, sex, Fitzpatrick type, dermoscopic type, attribution). This is the only image source.
- Published methods, cited on the References screen: pattern analysis (Pehamberger 1987), the two-step consensus (Argenziano 2003; revised form, Marghoob and Braun 2010), the 3-point checklist (Soyer 2004; Zalaudek 2006), chaos and clues (Rosendahl 2012), the parallel ridge pattern (Saida 2004), and IDS terminology (Kittler 2016).
- Cairo, DM Sans and Lexend, SIL Open Font License, stored as woff2 so Arabic and Latin render offline.

The application code is original. Nothing is fetched at runtime.

## Standout features in this MVP

- Tap-the-structure drills on lesions where the target is central and obvious (furrow, ridge, lacunes, scar-like centre, arborising vessels, cerebriform surface, starburst, blue-white area).
- Side-by-side compare: furrow versus ridge, seborrhoeic keratosis versus melanoma, haemangioma versus nodular melanoma, dermatofibroma versus melanoma, and a metadata-matched polarised pair. That pair shares a patient id, site and diagnosis. ISIC did not publish a shared lesion id, and the screen says so.
- 60-second reassure/monitor versus refer/excise sort.
- Missed-case list plus a small spaced-repetition queue in `localStorage`.
- Acral set (10 quiz cases) with the explicit teaching point that the 3-point checklist can score under 2 on a ridge-pattern melanoma.
- Printable one-page card.
- Arabic UI with RTL, and a licence badge on every case. CC-BY-NC count is zero and is shown.

## Still to do

- A dermatologist should sign off every 3-point tick, hotspot and management key. Those ticks are a teaching read for this MVP, not an ISIC annotation.
- Fitzpatrick V–VI dermoscopy with a specific histology and a commercial-friendly licence.
- A nail module, once a licence-clear set exists.
- True same-lesion polarised / non-polarised pairs with a published lesion id.
- Arabic translation of the teaching paragraphs.
- Globular, lattice and fibrillar frames chosen by a second reader. Globular was not assigned to a case, because that call was not secure.
- SCC, actinic keratosis, Merkel cell carcinoma, mucosa.
- An Arabic pocket card after the wording is agreed.

## GitHub Pages

Dr. Zeyad has approved a public site on the same pattern as the POCUS simulator.

- Repository: https://github.com/zeyad-halawani/dermoscopy-simulator
- Pages URL, once the repo exists and Pages is enabled from `main` / root: https://zeyad-halawani.github.io/dermoscopy-simulator/
- `.nojekyll` is in the root so GitHub Pages serves the files as-is, the same way the POCUS simulator does.
- The app code is intentionally unlicensed, matching `zeyad-halawani/pocus-simulator` (`license: null`). Image licences are separate and are listed above and on the Credits page. A code licence is not required for GitHub Pages.

The repository still has to be created and Pages turned on from the `main` branch (folder `/`). Until then the Pages URL above will 404.
