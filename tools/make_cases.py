#!/usr/bin/env python3
"""Download selected ISIC images and write assets/js/cases.js.

Dev-time only. The running app does not call this script or the network.
Images are kept only when copyright_license is CC-0 or CC-BY.
"""
import io, json, urllib.request
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
IMG = ROOT / "assets" / "img"
OUT = ROOT / "assets" / "js" / "cases.js"
IMG.mkdir(parents=True, exist_ok=True)

# Teaching reads for this MVP. Not ISIC annotations.
# step2 is benign/suspicious for melanocytic lesions, or sk/bcc/vascular/df/lentigo.
CASES = [
# --- Fitzpatrick IV, histopathology, CC-0 ---
dict(id="ISIC_5923557", role="quiz", group="melanoma", step1="melanocytic", step2="suspicious",
     pattern="multicomponent", asym=True, net=True, blue=False, mgmt="excise",
     tags=["melanoma","fitz-iv"],
     explain="Histopathology: invasive melanoma, Fitzpatrick IV. The teaching read is an asymmetric, multicomponent melanocytic lesion with an atypical network. Score 2 on the 3-point checklist, so the checklist and the two-step algorithm agree: do not monitor this in primary care. Definitive management is excision, arranged urgently."),
dict(id="ISIC_8907509", role="quiz", group="melanoma", step1="melanocytic", step2="suspicious",
     pattern="multicomponent", asym=True, net=True, blue=True, mgmt="excise",
     tags=["melanoma","fitz-iv"],
     explain="Histopathology: invasive melanoma on Fitzpatrick IV skin. Asymmetry, an atypical network and blue-white structure give a 3-point score of 3. Excise (urgent referral for excision from family medicine). Pigment can look less obvious on darker skin; do not require a jet-black colour before you refer."),
dict(id="ISIC_7236365", role="quiz", group="melanoma", step1="melanocytic", step2="suspicious",
     pattern="multicomponent", asym=True, net=True, blue=False, mgmt="excise",
     tags=["melanoma","fitz-iv"],
     explain="Histopathology: melanoma in situ, Fitzpatrick IV. Still an asymmetric melanocytic lesion with network atypia. In situ disease is managed by complete excision, not by reassurance. A score of 2 meets the referral threshold."),
dict(id="ISIC_3758135", role="quiz", group="naevus", step1="melanocytic", step2="benign",
     pattern="reticular", asym=False, net=False, blue=False, mgmt="monitor",
     tags=["naevus","fitz-iv"],
     explain="Histopathology: atypical (Clark/dysplastic) naevus, Fitzpatrick IV. The teaching read is a symmetric reticular pattern, so the 3-point score is 0 and step 2 is a benign pattern. 'Atypical' on the pathology report is not the same as dermoscopic chaos. With no recorded change, short-term monitoring and a photograph is a reasonable primary-care plan; refer if it changes or if you are unsure."),
dict(id="ISIC_1718882", role="quiz", group="naevus", step1="melanocytic", step2="benign",
     pattern="reticular", asym=False, net=False, blue=False, mgmt="reassure",
     tags=["naevus","fitz-iv"],
     explain="Histopathology: naevus, Fitzpatrick IV. One orderly reticular pattern, no blue-white structure. Step 2 benign. Reassure, and tell the patient to return if it changes. This is one of the few histopathology-confirmed dermoscopic naevi on Fitzpatrick IV skin in the CC-0 set."),
dict(id="ISIC_4403481", role="quiz", group="naevus", step1="melanocytic", step2="benign",
     pattern="reticular", asym=False, net=False, blue=False, mgmt="reassure",
     tags=["naevus","fitz-iv"],
     explain="Histopathology: naevus, Fitzpatrick IV. Symmetric reticular melanocytic pattern. 3-point score 0. Reassure."),
dict(id="ISIC_9611660", role="quiz", group="naevus", step1="melanocytic", step2="benign",
     pattern="homogeneous", asym=False, net=False, blue=False, mgmt="monitor",
     tags=["naevus","fitz-iv","blue"],
     hotspot=dict(x=50, y=48, r=22, label="Homogeneous blue pigmentation"),
     explain="Histopathology: blue naevus, Fitzpatrick IV. Homogeneous blue is a melanocytic pattern and, when uniform, is the benign pattern of a blue naevus. It is not the blue-white veil of melanoma, which is asymmetric and sits on other structures. No duration is recorded, so take a baseline photograph and monitor rather than a casual verbal reassurance. A new or changing blue nodule is referred."),
dict(id="ISIC_2343627", role="quiz", group="df", step1="non", step2="df",
     pattern="scar", asym=False, net=False, blue=False, mgmt="reassure",
     tags=["df","fitz-iv"],
     hotspot=dict(x=50, y=50, r=20, label="Central white scar-like patch"),
     explain="Histopathology: dermatofibroma, Fitzpatrick IV. Step 1 is non-melanocytic: a central white scar-like patch with a delicate peripheral network. That peripheral network is a dermatofibroma clue, not an atypical melanoma network, so the 3-point 'atypical network' box stays off. A classic, stable dermatofibroma can be reassured. Dimple sign on palpation supports it; this archive image cannot show palpation."),
dict(id="ISIC_8692144", role="quiz", group="sk", step1="non", step2="sk",
     pattern="cerebriform", asym=False, net=False, blue=False, mgmt="reassure",
     tags=["sk","fitz-iv"],
     hotspot=dict(x=50, y=48, r=24, label="Cerebriform surface and comedo-like openings"),
     explain="Histopathology: seborrhoeic keratosis, Fitzpatrick IV. Step 1 non-melanocytic, using seborrhoeic-keratosis criteria (fissures and ridges, comedo-like openings, milia-like cysts). The 3-point score is 0. A stereotypical seborrhoeic keratosis is reassured. If you cannot see those criteria, do not call it benign just because the score is low."),
dict(id="ISIC_9812976", role="quiz", group="lentigo", step1="non", step2="lentigo",
     pattern="reticular", asym=False, net=False, blue=False, mgmt="reassure",
     tags=["lentigo","fitz-iv"],
     explain="Histopathology: lentigo NOS, filed by ISIC under flat melanotic pigmentations that are not a melanocytic naevus. Fitzpatrick IV. Step 1 is non-melanocytic (lentigo: even brown, moth-eaten or fingerprint edges when present). Score 0. Reassure if it is flat and stable. A growing or solitary odd lentigo on the face is a different decision and is referred."),

# --- Acral, CC-0 ---
dict(id="ISIC_0000290", role="quiz", group="melanoma", step1="melanocytic", step2="suspicious",
     pattern="parallel-ridge", asym=True, net=False, blue=True, mgmt="excise",
     tags=["melanoma","acral"],
     hotspot=dict(x=48, y=46, r=24, label="Pigment on the ridges"),
     explain="Histopathology: invasive acral lentiginous melanoma, sole. The parallel ridge pattern (pigment on the ridges of the dermatoglyphics) is the dermoscopic clue to acral melanoma (Saida). There is no classic pigment network, which is expected on glabrous skin. Even a 3-point score under 2 would not make this safe: the checklist was not built for acral skin. Ridge pattern means urgent excision."),
dict(id="ISIC_0021341", role="quiz", group="melanoma", step1="melanocytic", step2="suspicious",
     pattern="parallel-ridge", asym=True, net=False, blue=False, mgmt="excise",
     tags=["melanoma","acral"],
     explain="Histopathology: melanoma in situ, sole. Asymmetric acral pigment without a pigment network, so the 3-point score can be only 1 (asymmetry). That is a known blind spot of the checklist. Parallel ridge pattern, or any chaotic acral pigment you cannot file as furrow, lattice or fibrillar, is referred for excision."),
dict(id="ISIC_0000282", role="quiz", group="melanoma", step1="melanocytic", step2="suspicious",
     pattern="multicomponent", asym=True, net=False, blue=True, mgmt="excise",
     tags=["melanoma","acral"],
     explain="Histopathology: melanoma NOS on acral skin (sole). Multicomponent, asymmetric, with blue-white structure. Step 2 suspicious. Excise. Do not apply a 'benign acral naevus' label unless you can see a furrow, lattice or fibrillar pattern."),
dict(id="ISIC_0011270", role="quiz", group="melanoma", step1="melanocytic", step2="suspicious",
     pattern="multicomponent", asym=True, net=False, blue=False, mgmt="excise",
     tags=["melanoma","acral"],
     explain="Histopathology: melanoma NOS, acral site. The archive special-site field is acral palms or soles. No licence-clear image in this build is tagged as fingernail or toenail, so this is not presented as a nail case. Chaotic acral pigment is excised, not monitored."),
dict(id="ISIC_0000257", role="quiz", group="naevus", step1="melanocytic", step2="benign",
     pattern="parallel-furrow", asym=False, net=False, blue=False, mgmt="reassure",
     tags=["naevus","acral"],
     hotspot=dict(x=50, y=50, r=22, label="Pigment in the furrows"),
     explain="Archive diagnosis: Benign only. No confirmation method and no finer diagnosis were stored. The dermoscopic pattern is parallel furrow (pigment in the furrows). That is the usual benign acral melanocytic pattern. 3-point score 0, and the checklist is a poor fit here anyway. Reassure a stable furrow-pattern lesion; refer if the ridges take up pigment."),
dict(id="ISIC_0010851", role="quiz", group="naevus", step1="melanocytic", step2="benign",
     pattern="parallel-furrow", asym=False, net=False, blue=False, mgmt="reassure",
     tags=["naevus","acral"],
     explain="Histopathology: naevus, acral. Parallel furrow pattern. Benign melanocytic pattern on glabrous skin. Reassure if stable."),
dict(id="ISIC_0001111", role="quiz", group="naevus", step1="melanocytic", step2="benign",
     pattern="parallel-furrow", asym=False, net=False, blue=False, mgmt="reassure",
     tags=["naevus","acral"],
     explain="Histopathology: naevus on the palm. Furrow pattern rather than a truncal pigment network. Benign acral pattern. Reassure if stable. Palms and soles are the right place to slow down and name the pattern out loud."),
dict(id="ISIC_0011980", role="quiz", group="naevus", step1="melanocytic", step2="benign",
     pattern="parallel-furrow", asym=False, net=False, blue=False, mgmt="reassure",
     tags=["naevus","acral"],
     explain="Histopathology: acral naevus, sole. Parallel furrow. This is the comparison case for the ridge-pattern melanomas in the bank. Furrow benign, ridge suspicious."),
dict(id="ISIC_0010656", role="quiz", group="naevus", step1="melanocytic", step2="benign",
     pattern="parallel-furrow", asym=False, net=False, blue=False, mgmt="reassure",
     tags=["naevus","acral"],
     explain="Histopathology: junctional naevus, acral. A small furrow-pattern lesion. Step 2 benign. 3-point score 0. Reassure."),
dict(id="ISIC_0011673", role="quiz", group="naevus", step1="melanocytic", step2="benign",
     pattern="parallel-furrow", asym=False, net=False, blue=False, mgmt="reassure",
     tags=["naevus","acral"],
     explain="Histopathology: compound naevus, sole. Benign acral melanocytic pattern dominated by furrow pigment. Reassure if nothing in the history says it is changing."),

# --- Other melanoma ---
dict(id="ISIC_0000076", role="quiz", group="melanoma", step1="melanocytic", step2="suspicious",
     pattern="multicomponent", asym=True, net=False, blue=True, mgmt="excise",
     tags=["melanoma","nodular"],
     explain="Histopathology: invasive nodular melanoma. Nodular melanoma often has no pigment network, so the 'atypical network' box is empty and the 3-point checklist can under-call it. Blue-white structure plus asymmetry still reaches 2 here, but ulceration, a new nodule, and polymorphic vessels would force excision even if the score were 1."),
dict(id="ISIC_0009894", role="quiz", group="melanoma", step1="melanocytic", step2="suspicious",
     pattern="multicomponent", asym=True, net=False, blue=True, mgmt="excise",
     tags=["melanoma","nodular"],
     explain="Histopathology: invasive nodular melanoma. Asymmetric nodule with blue-white structure and no orderly network. Step 2 suspicious. Excise. Do not wait for a pigment network that nodular melanoma may never grow."),
dict(id="ISIC_0010050", role="quiz", group="melanoma", step1="melanocytic", step2="suspicious",
     pattern="multicomponent", asym=True, net=True, blue=True, mgmt="excise",
     tags=["melanoma"],
     explain="Histopathology: invasive superficial spreading melanoma. Several patterns in one lesion (multicomponent), atypical network and blue-white structure. 3-point score 3. Excise."),
dict(id="ISIC_0010369", role="quiz", group="melanoma", step1="melanocytic", step2="suspicious",
     pattern="multicomponent", asym=True, net=True, blue=True, mgmt="excise",
     tags=["melanoma"],
     hotspot=dict(x=55, y=48, r=26, label="Atypical network and blue-white structure"),
     explain="Histopathology: invasive superficial spreading melanoma. Chaos of colour and structure, atypical network, blue-white structure. This is the pattern-analysis opposite of a one-pattern naevus. Excise."),

# --- Benign melanocytic, non-acral ---
dict(id="ISIC_0011612", role="quiz", group="naevus", step1="melanocytic", step2="benign",
     pattern="homogeneous", asym=False, net=False, blue=False, mgmt="monitor",
     tags=["naevus","blue"],
     explain="Histopathology: common blue naevus. Homogeneous blue pattern, symmetric. Not blue-white veil. Monitor with a baseline photo because duration is not in the file. Refer at once if it is new, firm, or growing."),
dict(id="ISIC_0000199", role="quiz", group="naevus", step1="melanocytic", step2="suspicious",
     pattern="starburst", asym=False, net=False, blue=False, mgmt="refer",
     tags=["naevus","spitz"],
     hotspot=dict(x=50, y=50, r=26, label="Regular streaks at the edge (starburst)"),
     explain="Archive diagnosis: Spitz naevus. Confirmation type was not stored. The global pattern is starburst (regular streaks around a symmetric lesion), which is the Spitz/Reed pattern. In a child a specialist may monitor a classic starburst lesion. This patient is about 20. In family medicine an adult starburst lesion is referred, not reassured. The 3-point score can be 0, another reason not to use the checklist alone."),

# --- Non-melanocytic ---
dict(id="ISIC_0001104", role="quiz", group="sk", step1="non", step2="sk",
     pattern="cerebriform", asym=False, net=False, blue=False, mgmt="reassure",
     tags=["sk"],
     hotspot=dict(x=50, y=48, r=24, label="Fissures, ridges and comedo-like openings"),
     explain="Histopathology: seborrhoeic keratosis. Cerebriform surface, comedo-like openings, milia-like cysts. Step 1 stops here: you do not push a clear seborrhoeic keratosis through the melanocytic benign-versus-suspicious branch. Reassure."),
dict(id="ISIC_0001144", role="quiz", group="sk", step1="non", step2="sk",
     pattern="cerebriform", asym=False, net=False, blue=False, mgmt="reassure",
     tags=["sk"],
     explain="Histopathology: seborrhoeic keratosis. Stuck-on architecture with horn cysts and a cerebriform surface. 3-point score 0. Reassure. Sharp borders and a 'pasted on' look support the diagnosis; they are not a melanoma clue by themselves."),
dict(id="ISIC_0011410", role="quiz", group="df", step1="non", step2="df",
     pattern="scar", asym=False, net=False, blue=False, mgmt="reassure",
     tags=["df"],
     explain="Histopathology: dermatofibroma. Central white scar-like area, faint peripheral pigment network. Step 1 dermatofibroma. The network is delicate and peripheral, so it is not ticked as an atypical network. Reassure a classic lesion. Refer if the centre is not scar-like or the lesion is growing."),
dict(id="ISIC_0001114", role="quiz", group="df", step1="non", step2="df",
     pattern="scar", asym=False, net=False, blue=False, mgmt="reassure",
     tags=["df"],
     explain="Histopathology: dermatofibroma. Same step-1 criteria: white scar-like centre, network only at the rim. Score 0 on the 3-point checklist. Reassure."),
dict(id="ISIC_0001115", role="quiz", group="vascular", step1="non", step2="vascular",
     pattern="lacunes", asym=False, net=False, blue=False, mgmt="reassure",
     tags=["vascular"],
     hotspot=dict(x=50, y=48, r=22, label="Red-blue lacunes"),
     explain="Histopathology: haemangioma. Red to red-blue lacunes separated by white septa. Step 1 vascular. No network. Reassure a stable haemangioma. A thrombosed lacune can look black; the rest of the lesion still shows lacunes."),
dict(id="ISIC_0011574", role="quiz", group="vascular", step1="non", step2="vascular",
     pattern="lacunes", asym=False, net=False, blue=False, mgmt="reassure",
     tags=["vascular"],
     explain="Histopathology: cherry haemangioma. Lacunes, sharply demarcated. Non-melanocytic vascular lesion. Reassure."),
dict(id="ISIC_0011592", role="quiz", group="vascular", step1="non", step2="vascular",
     pattern="lacunes", asym=True, net=False, blue=False, mgmt="reassure",
     tags=["vascular"],
     explain="Histopathology: angiokeratoma. Dark red or purple lacunes, sometimes with a scaly or thrombosed surface, which is why they are mistaken for melanoma. Step 1 is still vascular once you see lacunes. This one is reassured because the diagnosis is histologically benign and the structure is lacunes. If you only see a structureless black nodule, refer."),
dict(id="ISIC_0001159", role="quiz", group="bcc", step1="non", step2="bcc",
     pattern="arborising", asym=False, net=False, blue=False, mgmt="refer",
     tags=["bcc"],
     hotspot=dict(x=52, y=46, r=24, label="Arborising vessels"),
     explain="Histopathology: basal cell carcinoma. Arborising (tree-like) vessels in a pink nodule. Step 1 non-melanocytic, BCC. The 3-point score is 0 because there is no atypical network and no blue-white veil. A low score must not talk you out of BCC criteria. Refer for biopsy or excision. Family medicine does not usually excise facial BCC itself."),
dict(id="ISIC_0001149", role="quiz", group="bcc", step1="non", step2="bcc",
     pattern="arborising", asym=True, net=False, blue=False, mgmt="refer",
     tags=["bcc"],
     explain="Histopathology: superficial basal cell carcinoma. Pigment on a BCC often mimics a melanocytic lesion. Leaf-like areas, spoke-wheels and blue-grey nests are BCC criteria, not an atypical network and not melanoma blue-white veil, so those 3-point boxes stay off. Step 1 is BCC. Refer. A quiet checklist does not clear a lesion that already meets BCC criteria."),
dict(id="ISIC_0010515", role="quiz", group="bcc", step1="non", step2="bcc",
     pattern="arborising", asym=False, net=False, blue=False, mgmt="refer",
     tags=["bcc"],
     explain="Histopathology: basal cell carcinoma. Step 1 uses BCC criteria rather than a melanocytic pattern. Management is referral, even when the 3-point checklist is quiet. The checklist is a screen for pigmented lesions, not a clearance test for a lesion that already shows BCC structures."),

# --- Learn-only: darker skin dermoscopic, diagnosis not specific ---
dict(id="ISIC_4014815", role="learn", group="skin", step1="melanocytic", step2="benign",
     pattern="reticular", asym=False, net=False, blue=False, mgmt="monitor",
     tags=["fitz-v","unspecified"],
     explain="Fitzpatrick V, dermoscopic, CC-BY, Memorial Sloan Kettering. The archive diagnosis is only Benign, confirmed by a single contributor's clinical assessment, not by histopathology. Use it to see pigment on darker skin. Do not treat the label as a disease name."),
dict(id="ISIC_9765368", role="learn", group="skin", step1="melanocytic", step2="benign",
     pattern="reticular", asym=False, net=False, blue=False, mgmt="monitor",
     tags=["fitz-v","unspecified"],
     explain="Fitzpatrick V, dermoscopic, CC-BY. Diagnosis recorded only as Benign, single-contributor clinical assessment. Not a quiz ground truth."),
dict(id="ISIC_4021632", role="learn", group="skin", step1="melanocytic", step2="benign",
     pattern="homogeneous", asym=False, net=False, blue=False, mgmt="monitor",
     tags=["fitz-v","unspecified"],
     explain="Fitzpatrick V, dermoscopic, CC-BY. Diagnosis recorded only as Benign. Included so the skin-of-colour gallery is not limited to type IV."),
dict(id="ISIC_1826169", role="learn", group="skin", step1="melanocytic", step2="benign",
     pattern="homogeneous", asym=False, net=False, blue=False, mgmt="monitor",
     tags=["fitz-vi","unspecified"],
     explain="Fitzpatrick VI, dermoscopic, CC-BY. Diagnosis recorded only as Benign, single-contributor clinical assessment. Specific histology for type VI dermoscopic lesions was not available under a commercial-friendly licence."),
dict(id="ISIC_4895062", role="learn", group="skin", step1="melanocytic", step2="benign",
     pattern="reticular", asym=False, net=False, blue=False, mgmt="monitor",
     tags=["fitz-vi","unspecified"],
     explain="Fitzpatrick VI, dermoscopic, CC-BY. Benign, not further specified. Clinical assessment only."),
dict(id="ISIC_9986999", role="learn", group="skin", step1="melanocytic", step2="benign",
     pattern="homogeneous", asym=False, net=False, blue=False, mgmt="monitor",
     tags=["fitz-vi","unspecified"],
     explain="Fitzpatrick VI, dermoscopic, CC-BY. Benign, not further specified."),

# --- Learn-only clinical close-ups, histopathology, CC-BY, not dermoscopy ---
dict(id="ISIC_5903817", role="learn", group="bcc", step1="non", step2="bcc",
     pattern="clinical", asym=False, net=False, blue=False, mgmt="refer",
     tags=["fitz-v","clinical"],
     explain="CLINICAL close-up, not dermoscopy. Fitzpatrick V. Histopathology: basal cell carcinoma. Included because dermoscopic images of specified malignant diagnoses on type V–VI skin were not in the CC-0/CC-BY set. Do not score dermoscopic structures on this photograph."),
dict(id="ISIC_9498860", role="learn", group="naevus", step1="melanocytic", step2="benign",
     pattern="clinical", asym=False, net=False, blue=False, mgmt="monitor",
     tags=["fitz-v","clinical"],
     explain="CLINICAL close-up, not dermoscopy. Fitzpatrick V. Histopathology: naevus. Shows a pigmented lesion on darker skin when a dermoscopic frame of the same lesion was not published."),
dict(id="ISIC_2752010", role="learn", group="sk", step1="non", step2="sk",
     pattern="clinical", asym=False, net=False, blue=False, mgmt="reassure",
     tags=["fitz-v","clinical"],
     explain="CLINICAL close-up, not dermoscopy. Fitzpatrick V. Histopathology: seborrhoeic keratosis."),
dict(id="ISIC_1684376", role="learn", group="sk", step1="non", step2="sk",
     pattern="clinical", asym=False, net=False, blue=False, mgmt="reassure",
     tags=["fitz-vi","clinical"],
     explain="CLINICAL close-up, not dermoscopy. Fitzpatrick VI. Histopathology: seborrhoeic keratosis. This was the only histopathology-confirmed Fitzpatrick VI image with a specific diagnosis in the CC-BY search, and it is clinical rather than dermoscopic."),

# --- Polarized mode examples. Same patient id, not a published lesion_id ---
dict(id="ISIC_0020958", role="learn", group="naevus", step1="melanocytic", step2="benign",
     pattern="reticular", asym=False, net=False, blue=False, mgmt="reassure",
     tags=["polarized","pair"],
     explain="Histopathology: congenital naevus. ISIC dermoscopic_type: contact polarized. Matched in this app with ISIC_0020959 (same patient id, site and diagnosis, non-contact polarized). No shared lesion_id was published, so this is a metadata-matched pair, not a confirmed same-lesion pair."),
dict(id="ISIC_0020959", role="learn", group="naevus", step1="melanocytic", step2="benign",
     pattern="reticular", asym=False, net=False, blue=False, mgmt="reassure",
     tags=["polarized","pair"],
     explain="Histopathology: congenital naevus. ISIC dermoscopic_type: non-contact polarized. Pair with ISIC_0020958. Contact polarized needs liquid and touches the skin; non-contact polarized does not. Polarized light shows deeper structures and white shiny lines more readily; non-polarized contact light shows milia-like cysts and comedo-like openings of seborrhoeic keratoses more readily."),
dict(id="ISIC_0021056", role="learn", group="naevus", step1="melanocytic", step2="benign",
     pattern="reticular", asym=False, net=False, blue=False, mgmt="reassure",
     tags=["polarized","pair"],
     explain="Histopathology: junctional naevus. Contact polarized. Metadata-matched with ISIC_0021057."),
dict(id="ISIC_0021057", role="learn", group="naevus", step1="melanocytic", step2="benign",
     pattern="reticular", asym=False, net=False, blue=False, mgmt="reassure",
     tags=["polarized","pair"],
     explain="Histopathology: junctional naevus. Non-contact polarized. Metadata-matched with ISIC_0021056."),
]


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": "dermoscopy-sim-educational/1.0"})
    with urllib.request.urlopen(req, timeout=120) as r:
        return r.read()


def site_of(cl):
    parts = []
    for k in ("anatom_site_1", "anatom_site_2", "anatom_site_3", "anatom_site_4", "anatom_site_special"):
        v = cl.get(k)
        if v and v not in parts:
            parts.append(str(v))
    return ", ".join(parts)


def history(cl, acq):
    age = cl.get("age_approx")
    sex = cl.get("sex")
    if age is not None and sex == "female":
        bit = f"About {age}-year-old woman."
    elif age is not None and sex == "male":
        bit = f"About {age}-year-old man."
    elif age is not None:
        bit = f"About {age} years old. Sex was not recorded."
    elif sex in ("female", "male"):
        bit = "Woman." if sex == "female" else "Man. Age was not recorded."
    else:
        bit = "Age and sex were not recorded."
    s = site_of(cl)
    loc = f" Site recorded as {s}." if s else " Site was not recorded."
    kind = acq.get("image_type") or "image"
    extra = acq.get("dermoscopic_type")
    mode = f" Image type: {kind}" + (f", {extra}." if extra else ".")
    return bit + loc + mode + " No symptom history is stored in the archive record."


def main():
    records = []
    for ann in CASES:
        iid = ann["id"]
        raw = json.loads(fetch(f"https://api.isic-archive.com/api/v2/images/{iid}/"))
        lic = raw["copyright_license"]
        if lic not in ("CC-0", "CC-BY"):
            raise SystemExit(f"Refusing {iid} licence {lic}")
        blob = fetch(raw["files"]["full"]["url"])
        im = Image.open(io.BytesIO(blob)).convert("RGB")
        im.thumbnail((860, 860), Image.Resampling.LANCZOS)
        dest = IMG / f"{iid}.jpg"
        im.save(dest, "JPEG", quality=78, optimize=True, progressive=True)
        cl = raw["metadata"].get("clinical") or {}
        acq = raw["metadata"].get("acquisition") or {}
        dx = [cl.get(f"diagnosis_{i}") for i in range(1, 6)]
        dx = [d for d in dx if d]
        lic_url = ("https://creativecommons.org/publicdomain/zero/1.0/" if lic == "CC-0"
                   else "https://creativecommons.org/licenses/by/4.0/")
        rec = {
            "id": iid,
            "role": ann["role"],
            "file": f"assets/img/{iid}.jpg",
            "group": ann["group"],
            "step1": ann["step1"],
            "step2": ann["step2"],
            "pattern": ann["pattern"],
            "three": {"asym": ann["asym"], "net": ann["net"], "blue": ann["blue"]},
            "mgmt": ann["mgmt"],
            "tags": ann["tags"],
            "explain": ann["explain"],
            "hotspot": ann.get("hotspot"),
            "sourceUrl": f"https://api.isic-archive.com/images/{iid}/",
            "attribution": raw.get("attribution") or "Attribution not recorded",
            "license": lic,
            "licenseName": "CC0 1.0" if lic == "CC-0" else "CC BY (ISIC contributor licence, recorded as CC-BY)",
            "licenseUrl": lic_url,
            "commercial": True,
            "nc": False,
            "diagnosis": dx[-1] if dx else "Not specified",
            "diagnosisPath": dx,
            "confirm": cl.get("diagnosis_confirm_type") or "Not recorded",
            "fitzpatrick": cl.get("fitzpatrick_skin_type"),
            "sex": cl.get("sex"),
            "age": cl.get("age_approx"),
            "site": site_of(cl),
            "imageType": acq.get("image_type"),
            "dermoscopicType": acq.get("dermoscopic_type"),
            "history": history(cl, acq),
            "bytes": dest.stat().st_size,
        }
        records.append(rec)
        print(f"{iid} {lic} {dest.stat().st_size//1024}KB {rec['diagnosis']} F{rec['fitzpatrick']}")

    quiz = [r for r in records if r["role"] == "quiz"]
    gallery = [r for r in records if r["role"] == "learn"]
    from collections import Counter
    lic_c = Counter(r["license"] for r in records)
    fitz_c = Counter((r["fitzpatrick"] or "unknown") for r in records)
    fitz_quiz = Counter((r["fitzpatrick"] or "unknown") for r in quiz)
    meta = {
        "quiz": len(quiz),
        "learn": len(gallery),
        "totalImages": len(records),
        "byLicense": dict(lic_c),
        "ccByNc": lic_c.get("CC-BY-NC", 0),
        "byFitzpatrick": dict(fitz_c),
        "quizByFitzpatrick": dict(fitz_quiz),
        "quizHistopathology": sum(1 for r in quiz if r["confirm"] == "histopathology"),
        "darkerQuiz": sum(1 for r in quiz if r["fitzpatrick"] in ("IV", "V", "VI")),
        "darkerAll": sum(1 for r in records if r["fitzpatrick"] in ("IV", "V", "VI")),
        "acralQuiz": sum(1 for r in quiz if "acral" in r["tags"]),
    }
    payload = "window.DERM = window.DERM || {};\n"
    payload += "window.DERM.cases = " + json.dumps(quiz, ensure_ascii=False, indent=2) + ";\n"
    payload += "window.DERM.gallery = " + json.dumps(gallery, ensure_ascii=False, indent=2) + ";\n"
    payload += "window.DERM.imageMeta = " + json.dumps(meta, ensure_ascii=False, indent=2) + ";\n"
    OUT.write_text(payload)
    (ROOT / "tools" / "image_meta.json").write_text(json.dumps({"meta": meta, "images": records}, indent=2))
    print(json.dumps(meta, indent=2))

if __name__ == "__main__":
    main()
