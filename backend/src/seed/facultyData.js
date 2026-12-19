const { localized } = require("./utils");
const T = require("./facultyTranslations");
const MEDIA_META = require("./official-media-meta.json");

const OFFICIAL_URL = "https://fs.univ-boumerdes.dz/";
const OFFERS_URL = "https://fs.univ-boumerdes.dz/offres-de-formations-de-la-fs/";
const FACEBOOK_URL = "https://www.facebook.com/fs.faculte.des.sciences";
const LABS_PAGE_URL = "https://fs.univ-boumerdes.dz/laboratoires-de-recherches/";
const MAP_URL =
  "https://www.google.com/maps?ll=36.752325,3.470738&z=15&t=m&hl=fr&gl=DZ&mapclient=embed&cid=15687946850438289338";

const MEDIA_RIGHTS = {
  holder: "Université M'Hamed Bougara de Boumerdès — Faculté des Sciences",
  license: "Source officielle — droits à confirmer",
};

// Per-asset attribution/licence overrides for third-party photographs used on
// the portal. Wikimedia Commons CC BY-SA images are resized/cropped here and
// must keep their author, source and licence attribution.
const MEDIA_RIGHTS_OVERRIDES = {
  "/images/departments/biologie-card.jpg": {
    holder: "Sunday Orbih — « Veritas University.Biology Lab » (Wikimedia Commons)",
    license: "CC BY-SA 4.0 — https://creativecommons.org/licenses/by-sa/4.0",
  },
  "/images/departments/biologie-cover.jpg": {
    holder: "Sunday Orbih — « Veritas University.Biology Lab » (Wikimedia Commons)",
    license: "CC BY-SA 4.0 — https://creativecommons.org/licenses/by-sa/4.0",
  },
  "/images/departments/agronomie-card.jpg": {
    holder: "J.Owens / VOA — « Ali Shehadeh at ICARDA » (Wikimedia Commons)",
    license: "Public domain — Voice of America (VOA)",
  },
  "/images/departments/agronomie-cover.jpg": {
    holder: "J.Owens / VOA — « Ali Shehadeh at ICARDA » (Wikimedia Commons)",
    license: "Public domain — Voice of America (VOA)",
  },
  "/images/departments/staps-card.jpg": {
    holder: "Apfriesen — « Exercise physiology lab » (Wikimedia Commons)",
    license: "CC BY-SA 4.0 — https://creativecommons.org/licenses/by-sa/4.0",
  },
  "/images/departments/staps-cover.jpg": {
    holder: "Apfriesen — « Exercise physiology lab » (Wikimedia Commons)",
    license: "CC BY-SA 4.0 — https://creativecommons.org/licenses/by-sa/4.0",
  },
};

function mediaRights(url) {
  return MEDIA_RIGHTS_OVERRIDES[url] || MEDIA_RIGHTS;
}

function departmentName(fr, slug) {
  const translation = T.departmentNames[slug];
  return localized(fr, translation?.ar || "", translation?.en || "");
}

const FACULTY_NAME = T.faculty.name;

const DEPARTMENT_NAMES = {
  informatique: departmentName("Département Informatique", "informatique"),
  mathematiques: departmentName("Département de Mathématiques", "mathematiques"),
  "tronc-commun": departmentName("Tronc Commun", "tronc-commun"),
  physique: departmentName("Département de Physique", "physique"),
  chimie: departmentName("Département de Chimie", "chimie"),
  biologie: departmentName("Département de Biologie", "biologie"),
  agronomie: departmentName("Département Agronomie", "agronomie"),
  staps: departmentName("Département de STAPS", "staps"),
};

const NEWS_ALT = {
  "/images/news/calendrier.jpg": "Calendrier universitaire 2025/2026 S2",
  "/images/news/mobilite.jpg": "Programme de mobilité international 2026",
  "/images/news/seminaire.jpg": "Proceeding Séminaire NSBH",
  "/images/news/examens.jpg": "Planning des examens des dettes : SM/SNV/DS/MATH/INFO",
  "/images/news/ats.jpg": "Avis aux ATS de la faculté des sciences",
  "/images/news/enseignants.jpg": "Avis aux enseignants de la faculté des sciences",
  "/images/news/etudiants.jpg": "Avis aux étudiants de la faculté des sciences",
  "/images/news/confia.jpg":
    "3e édition de la conférence nationale sur les applications de l'intelligence artificielle — 15–16 avril 2026",
};

function mediaAlt(url) {
  const custom = T.mediaAlt[url];
  if (custom?.fr) {
    return localized(custom.fr, custom.ar || "", custom.en || "");
  }
  if (url === "/brand/fs-mark.png") {
    const alt = T.mediaAlt[url];
    return localized("Logo de la Faculté des Sciences", alt?.ar || "", alt?.en || "");
  }
  if (url === "/images/campus/campus-hero.jpg") {
    const alt = T.mediaAlt[url];
    return localized(
      "Vue du campus de la Faculté des Sciences, Université M'Hamed Bougara de Boumerdès",
      alt?.ar || "",
      alt?.en || ""
    );
  }
  if (url === "/images/campus/campus-dean.jpg") {
    const alt = T.mediaAlt[url];
    return localized(
      "Bâtiment de la Faculté des Sciences, Université M'Hamed Bougara de Boumerdès",
      alt?.ar || "",
      alt?.en || ""
    );
  }
  if (NEWS_ALT[url]) {
    const alt = T.mediaAlt[url];
    return localized(NEWS_ALT[url], alt?.ar || "", alt?.en || "");
  }
  const departmentMatch = /^\/images\/departments\/([a-z-]+)-(card|cover)\.jpg$/.exec(url);
  if (departmentMatch) {
    const slug = departmentMatch[1];
    const name = DEPARTMENT_NAMES[slug] || localized("Département");
    const translation = T.departmentNames[slug];
    if (translation) {
      return localized(
        `${name.fr} — Faculté des Sciences`,
        `${translation.ar} — ${FACULTY_NAME.ar}`,
        `${translation.en} — ${FACULTY_NAME.en}`
      );
    }
    return localized(`${name.fr} — Faculté des Sciences`);
  }
  return localized("Illustration de la Faculté des Sciences");
}

function labTitle(fr) {
  const translation = T.labs[fr];
  return localized(fr, translation?.ar || "", translation?.en || "");
}

// Official laboratories listed on https://fs.univ-boumerdes.dz/laboratoires-de-recherches/
// (the site navigation repeats the LIMOSE entry). Department affiliation is inferred
// from the laboratory name where the official page gives no explicit affiliation.
const LABS = [
  {
    title: labTitle(
      "Laboratoire Informatique de Modélisation d’Optimisation et des Systèmes Électroniques"
    ),
    url: "https://fs.univ-boumerdes.dz/laboratoire-informatique-de-modelisation-doptimisation-et-des-systemes-electroniques/",
    department: "informatique",
  },
  {
    title: labTitle("Laboratoire Bio-informatique et Microbiologie appliquée et Biomolécules"),
    url: "https://lbmab.univ-boumerdes.dz/about-us/",
    department: "biologie",
  },
  {
    title: labTitle("Laboratoire Conservation et Valorisation des Ressources Biologiques"),
    url: "https://fs.univ-boumerdes.dz/laboratoire-conservation-et-valorisation-des-ressources-biologiques/",
    department: "biologie",
  },
  {
    title: labTitle(
      "Laboratoire Biodiversité, Biotechnologie, Environnement et Développement durable"
    ),
    url: "https://fs.univ-boumerdes.dz/laboratoire-biodiversite-biotechnologie-environnement-et-developpement-durable/",
    department: "biologie",
  },
  {
    title: labTitle(
      "Laboratoire Technologies Douces, Valorisation, Physico-chimie des Matériaux Biologiques et Biodiversité"
    ),
    url: "https://fs.univ-boumerdes.dz/laboratoire-technologies-douces-valorisation-physico-chimie-des-materiaux-biologiques-et-biodiversite/",
    department: "biologie",
  },
  {
    title: labTitle("Laboratoire de Chimie Appliquée et Matériaux"),
    url: "https://fs.univ-boumerdes.dz/laboratoire-de-chimie-appliquee-et-materiaux/",
    department: "chimie",
  },
];

function labsFor(slug) {
  return LABS.filter((lab) => lab.department === slug).map((lab) => lab.title);
}

// Official order announced by the Faculty: 7 disciplinary departments + Tronc Commun.
const DEPARTMENTS = [
  {
    slug: "informatique",
    name: DEPARTMENT_NAMES.informatique,
    order: 1,
    accentColor: "#1E40AF",
    icon: "cpu",
    cardImage: "/images/departments/informatique-card.jpg",
    coverImage: "/images/departments/informatique-cover.jpg",
    pageUrl: "https://fs.univ-boumerdes.dz/departement-informatique/",
    offerUrl: "https://fs.univ-boumerdes.dz/offres-de-formations-informatique/",
    labs: labsFor("informatique"),
  },
  {
    slug: "mathematiques",
    name: DEPARTMENT_NAMES.mathematiques,
    order: 2,
    accentColor: "#5B21B6",
    icon: "sigma",
    cardImage: "/images/departments/mathematiques-card.jpg",
    coverImage: "/images/departments/mathematiques-cover.jpg",
    pageUrl: "https://fs.univ-boumerdes.dz/departement-de-mathematiques/",
    offerUrl:
      "https://fs.univ-boumerdes.dz/offres-de-formations-departement-mathematiques/",
    labs: labsFor("mathematiques"),
  },
  {
    slug: "tronc-commun",
    name: DEPARTMENT_NAMES["tronc-commun"],
    order: 3,
    accentColor: "#0F766E",
    icon: "layers",
    cardImage: "/images/departments/tronc-commun-card.jpg",
    coverImage: "/images/departments/tronc-commun-cover.jpg",
    pageUrl: "https://fs.univ-boumerdes.dz/programmes-detudes-tronc-commun/",
    offerUrl: "https://fs.univ-boumerdes.dz/programmes-detudes-tronc-commun/",
    labs: labsFor("tronc-commun"),
  },
  {
    slug: "physique",
    name: DEPARTMENT_NAMES.physique,
    order: 4,
    accentColor: "#B45309",
    icon: "atom",
    cardImage: "/images/departments/physique-card.jpg",
    coverImage: "/images/departments/physique-cover.jpg",
    pageUrl: "https://fs.univ-boumerdes.dz/departement-de-physique/",
    offerUrl: "https://fs.univ-boumerdes.dz/offres-de-formation-physique/",
    labs: labsFor("physique"),
  },
  {
    slug: "chimie",
    name: DEPARTMENT_NAMES.chimie,
    order: 5,
    accentColor: "#9D174D",
    icon: "flask",
    cardImage: "/images/departments/chimie-card.jpg",
    coverImage: "/images/departments/chimie-cover.jpg",
    pageUrl: "https://fs.univ-boumerdes.dz/departement-de-chimie/",
    offerUrl: "https://fs.univ-boumerdes.dz/offres-de-formations-chimie/",
    labs: labsFor("chimie"),
  },
  {
    slug: "biologie",
    name: DEPARTMENT_NAMES.biologie,
    order: 6,
    accentColor: "#166534",
    icon: "leaf",
    cardImage: "/images/departments/biologie-card.jpg",
    coverImage: "/images/departments/biologie-cover.jpg",
    pageUrl: "https://fs.univ-boumerdes.dz/departement-de-biologie/",
    offerUrl: "https://fs.univ-boumerdes.dz/offres-de-formations-biologie/",
    labs: labsFor("biologie"),
  },
  {
    slug: "agronomie",
    name: DEPARTMENT_NAMES.agronomie,
    order: 7,
    accentColor: "#4D7C0F",
    icon: "sprout",
    cardImage: "/images/departments/agronomie-card.jpg",
    coverImage: "/images/departments/agronomie-cover.jpg",
    pageUrl: "https://fs.univ-boumerdes.dz/departement-agronomie/",
    offerUrl: "https://fs.univ-boumerdes.dz/offres-de-formations-agronomie/",
    labs: labsFor("agronomie"),
  },
  {
    slug: "staps",
    name: DEPARTMENT_NAMES.staps,
    order: 8,
    accentColor: "#9A3412",
    icon: "dumbbell",
    cardImage: "/images/departments/staps-card.jpg",
    coverImage: "/images/departments/staps-cover.jpg",
    pageUrl: "https://fs.univ-boumerdes.dz/departement-de-staps/",
    offerUrl: "https://fs.univ-boumerdes.dz/offres-de-formations-departement-staps/",
    labs: labsFor("staps"),
  },
];

function program(department, level, title, options = {}) {
  const translation = T.programs[title];
  const filiere = options.filiere || "";
  const filiereTranslation = filiere ? T.filieres[filiere] : null;
  return {
    department,
    level,
    title: localized(title, translation?.ar || "", translation?.en || ""),
    accreditation: options.accreditation || "A",
    filiere: filiere
      ? localized(filiere, filiereTranslation?.ar || "", filiereTranslation?.en || "")
      : localized(""),
    filiereTag: options.filiereTag || "",
    national: Boolean(options.national),
  };
}

// Official programme offers (A = accrédité, P = autorisé; source = department offer page).
// Tronc Commun has no verified programme listing yet → 0 seeded programmes + TODO.
const PROGRAMS = [
  // Informatique
  program("informatique", "licence", "Ingénierie des Systèmes d’Information et du Logiciel"),
  program("informatique", "licence", "Systèmes Informatiques"),
  program("informatique", "licence", "Développement Web et Infographie", {
    accreditation: "P",
    national: true,
  }),
  program("informatique", "master", "Ingénierie du Logiciel et Traitement de l’Information"),
  program("informatique", "master", "Systèmes d’Information Répartis", { accreditation: "P" }),
  program("informatique", "master", "Technologie de l’Information", { accreditation: "P" }),
  program("informatique", "master", "Intelligence artificielle appliquée (I2A)", {
    accreditation: "P",
  }),

  // Mathématiques
  program("mathematiques", "licence", "Mathématiques", { filiereTag: "mathematiques" }),
  program("mathematiques", "licence", "Mathématiques Appliquées", {
    filiereTag: "mathematiques-appliquees",
  }),
  program("mathematiques", "licence", "Science des Données", {
    accreditation: "P",
    filiereTag: "mathematiques-appliquees",
    national: true,
  }),
  program("mathematiques", "master", "Analyse Mathématique", {
    filiereTag: "mathematiques",
  }),
  program("mathematiques", "master", "Mathématiques Financières", {
    filiereTag: "mathematiques-appliquees",
  }),
  program("mathematiques", "master", "Modélisation Stochastique et Statistique", {
    filiereTag: "mathematiques-appliquees",
  }),
  program(
    "mathematiques",
    "master",
    "Recherche Opérationnelle : Optimisation et Management Stratégique",
    { filiereTag: "mathematiques-appliquees" },
  ),
  program("mathematiques", "master", "Cryptographie et Cybersécurité", {
    accreditation: "P",
    filiereTag: "mathematiques-appliquees",
  }),
  program("mathematiques", "master", "Science des Données", {
    accreditation: "P",
    filiereTag: "mathematiques-appliquees",
    national: true,
  }),

  // Physique
  program("physique", "licence", "Physique des Matériaux"),
  program("physique", "licence", "Physique des Rayonnements"),
  program("physique", "licence", "Physique Énergétique"),
  program("physique", "licence", "Physique Fondamentale"),
  program("physique", "master", "Physique des Matériaux"),
  program("physique", "master", "Physique Énergétique et Énergies Renouvelables"),
  program("physique", "master", "Physique médicale", { accreditation: "P" }),
  program("physique", "master", "Physique des Rayonnements"),

  // Chimie
  program("chimie", "licence", "Chimie des Matériaux"),
  program("chimie", "licence", "Chimie Organique"),
  program("chimie", "licence", "Chimie Analytique"),
  program("chimie", "master", "Chimie des Matériaux"),
  program("chimie", "master", "Chimie pharmaceutique"),
  program("chimie", "master", "Chimie de l’Environnement"),
  program("chimie", "master", "Chimie Analytique"),
  program("chimie", "master", "Chimie Organique"),

  // Biologie — Licence
  program("biologie", "licence", "Biotechnologie et Santé", {
    filiere: "Biotechnologie",
    filiereTag: "biotechnologie",
  }),
  program("biologie", "licence", "Biotechnologie Microbienne", {
    filiere: "Biotechnologie",
    filiereTag: "biotechnologie",
  }),
  program("biologie", "licence", "Biotechnologie Végétale et Amélioration des Plantes", {
    filiere: "Biotechnologie",
    filiereTag: "biotechnologie",
  }),
  program("biologie", "licence", "Technologie Agroalimentaire et Contrôle de Qualité", {
    filiere: "Sciences Alimentaires",
    filiereTag: "sciences-alimentaires",
  }),
  program("biologie", "licence", "Biochimie", {
    filiere: "Sciences Biologiques",
    filiereTag: "sciences-biologiques",
  }),
  program("biologie", "licence", "Biologie des Organismes", {
    filiere: "Sciences Biologiques",
    filiereTag: "sciences-biologiques",
  }),
  program("biologie", "licence", "Biologie et Physiologie Animale", {
    filiere: "Sciences Biologiques",
    filiereTag: "sciences-biologiques",
  }),
  program("biologie", "licence", "Biologie Moléculaire", {
    filiere: "Sciences Biologiques",
    filiereTag: "sciences-biologiques",
  }),
  program("biologie", "licence", "Ecologie et Environnement", {
    filiere: "Ecologie et Environnement",
    filiereTag: "ecologie-environnement",
  }),
  // Biologie — Master
  program("biologie", "master", "Biotechnologie et Pathologie Moléculaire", {
    filiere: "Biotechnologie",
    filiereTag: "biotechnologie",
  }),
  program("biologie", "master", "Biotechnologie Microbienne", {
    filiere: "Biotechnologie",
    filiereTag: "biotechnologie",
  }),
  program("biologie", "master", "Biotechnologie Végétale", {
    filiere: "Biotechnologie",
    filiereTag: "biotechnologie",
  }),
  program("biologie", "master", "Nutrition et Sciences des Aliments", {
    filiere: "Sciences Alimentaires",
    filiereTag: "sciences-alimentaires",
  }),
  program("biologie", "master", "Biochimie Appliquée", {
    filiere: "Sciences Biologiques",
    filiereTag: "sciences-biologiques",
  }),
  program("biologie", "master", "Biologie des Populations et des Organismes", {
    filiere: "Sciences Biologiques",
    filiereTag: "sciences-biologiques",
  }),
  program("biologie", "master", "Génétique", {
    filiere: "Sciences Biologiques",
    filiereTag: "sciences-biologiques",
  }),
  program("biologie", "master", "Physiologie Cellulaire et Physiopathologie", {
    filiere: "Sciences Biologiques",
    filiereTag: "sciences-biologiques",
  }),
  program("biologie", "master", "Biologie Moléculaire et Cellulaire", {
    filiere: "Sciences Biologiques",
    filiereTag: "sciences-biologiques",
  }),
  program("biologie", "master", "Biodiversité et Environnement", {
    filiere: "Ecologie et Environnement",
    filiereTag: "ecologie-environnement",
  }),
  program("biologie", "master", "Ecologie et Microbienne", {
    filiere: "Ecologie et Environnement",
    filiereTag: "ecologie-environnement",
  }),

  // Agronomie
  program("agronomie", "licence", "Protection des Végétaux"),
  program("agronomie", "licence", "Production Végétale"),
  program("agronomie", "licence", "Production Animale"),
  program("agronomie", "master", "Phytopharmacie et Protection des Végétaux"),
  program("agronomie", "master", "Production et nutrition animale"),
  program("agronomie", "master", "Production végétale"),
  program("agronomie", "master", "Phytopathologie"),

  // STAPS
  program("staps", "licence", "Éducation et motricité", {
    filiere: "Activité Physique et Sportive Educative",
    filiereTag: "activite-physique-et-sportive-educative",
  }),
  program("staps", "licence", "Entraînement Sportif Compétitif", {
    filiere: "Entrainement Sportif",
    filiereTag: "entrainement-sportif",
  }),
  program("staps", "master", "Activité Physique et Sportive Scolaire", {
    filiere: "Activité Physique et Sportive Educative",
    filiereTag: "activite-physique-et-sportive-educative",
  }),
  program("staps", "master", "Entraînement Sportif d’Élite", {
    filiere: "Entrainement Sportif",
    filiereTag: "entrainement-sportif",
  }),
];

const FACULTY = {
  name: localized("Faculté des Sciences", T.faculty.name.ar, T.faculty.name.en),
  presentation: localized(
    "La Faculté des Sciences de l’Université M’Hamed Bougara de Boumerdès propose des formations LMD (licence et master) à travers sept départements disciplinaires et un tronc commun, ainsi que six laboratoires de recherche.",
    T.faculty.presentation.ar,
    T.faculty.presentation.en,
  ),
  deanMessage: localized(
    [
      "Nous sommes conscients que la nouvelle génération, qualifiée de «digital native», utilise le numérique partout dans son quotidien et dans tous les axes de vie. Nous ne pouvons pas les interdire, ni les freiner, nous devons nous adapter pour pouvoir les booster à être la locomotive du développement du pays.",
      "Enseigner à l’aide du numérique et un levier de motivation et d’amélioration des apprentissages prouvé par des chercheurs, un facteur très important qui facilite l’accompagnement de cette génération. Depuis sa création, la Faculté des Sciences (FS) de l’Université de Boumerdes a fait des progrès remarquables tant dans le domaine de l’enseignement que dans celui de la recherche scientifique.",
      "Notre mission première est d’offrir à nos étudiants une formation de qualité qui leur permette de relever les défis technologiques modernes auxquels ils seront confrontés au cours de leur carrière.Pour mener à bien cette mission, la Faculté des sciences offre une gamme variée de programmes académiques et professionnel à travers (07+01) départements.",
      "En plus de ses programmes de premier cycle, la Faculté des sciences s’engage à fournir une formation doctorale de haute qualité dans les domaines des sciences. Nous abritons également des laboratoires de recherche spécialisés qui se concentrent sur des sujets technologiques novateurs.",
      "Nous sommes extrêmement fiers des réalisations de l’ensemble de notre corps enseignant, de notre personnel et de nos étudiants. Je tiens à exprimer ma sincère gratitude à chacun d’entre vous. Votre dévouement, votre expertise et votre travail acharné sont essentiels à notre réussite. Je remercie tout particulièrement tous les étudiants qui ont choisi de faire partie de notre faculté. Votre curiosité, votre enthousiasme et votre volonté d’apprendre nous poussent à continuer à innover et à offrir la meilleure expérience éducative possible. Dans notre Faculté, nous pensons que tous les membres de l’administration, le corps enseignants, les employés et les étudiants forment une famille unie par le respect, la convivialité, le travail, la sincérité, l’intégration et l’harmonie.",
      "Parce qu’ils croient que construire des générations est une noble mission et que le centre du processus éducatif est l’étudiant, ils ne ménagent aucun effort pour pousser les étudiants vers l’excellence, la créativité et être des étoiles brillantes dans le ciel de l’Algérie.Avec mes collaborateurs, on mettra non seulement en équilibre tout mais en plus l’harmonie y régnera, il y va de l’avenir de nos étudiants.",
      "Le Doyen de la faculté des Sciences\nLe Professeur Abdelhakim DAOUI",
    ].join("\n\n"),
    T.faculty.deanMessage.ar,
    T.faculty.deanMessage.en,
  ),
  // No official slogan or student-life description was found → left empty (TODO).
  slogan: localized(""),
  studentLife: localized(""),
  logoUrl: "/brand/fs-mark.png",
  heroImageUrl: "/images/campus/campus-hero.jpg",
  buildingImageUrl: "/images/campus/campus-dean.jpg",
  infrastructureTitles: LABS.map((lab) => lab.title),
  contacts: {
    phone: "024799005",
    email: "",
    address: localized("QF2C+W7H, Boumerdès", T.faculty.address.ar, T.faculty.address.en),
  },
  access: {
    // Directions, transport and parking are not published officially → empty (TODO).
    directions: localized(""),
    transport: localized(""),
    parking: localized(""),
    mapUrl: MAP_URL,
  },
  socialLinks: [{ platform: "facebook", url: FACEBOOK_URL }],
};

const RESOURCE_ITEMS = [
  { title: "Site officiel de la Faculté des Sciences", url: OFFICIAL_URL },
  { title: "Université M’Hamed Bougara de Boumerdès", url: "https://www.univ-boumerdes.dz/" },
  { title: "Offres de formations de la Faculté des Sciences", url: OFFERS_URL },
  { title: "Plateforme e-learning de l’Université", url: "https://elearning.univ-boumerdes.dz/" },
  {
    title: "Dépôt institutionnel DSpace de l’Université",
    url: "https://dspace.univ-boumerdes.dz/home",
  },
  {
    title: "Centre d’enseignement intensif des langues (CEIL)",
    url: "https://ceil.univ-boumerdes.dz/",
  },
  { title: "Gestion des diplômes", url: "https://gestion-diplome.univ-boumerdes.dz/" },
  {
    title: "Centre des réseaux et systèmes d’information et de communication (CRSIC)",
    url: "https://crsic.univ-boumerdes.dz/",
  },
  {
    title: "Système national de documentation en ligne (SNDL)",
    url: "https://www.sndl.cerist.dz/",
  },
  {
    title: "Emplois du temps S1 2026/2027",
    url: "https://fs.univ-boumerdes.dz/2026-2027/EDT/index.html",
  },
  {
    title: "Planning des examens des dettes : SM/SNV/DS/MATH/INFO",
    url: "https://fs.univ-boumerdes.dz/2026-2027/dettes-2026-2027/dettesS2.html",
  },
  {
    title: "Clubs scientifiques",
    url: "https://fs.univ-boumerdes.dz/Menu/clubs%20scientifiques.html",
  },
  { title: "Laboratoires de recherches", url: LABS_PAGE_URL },
  // Department & programme official pages
  ...DEPARTMENTS.filter((department) => department.slug !== "tronc-commun").flatMap(
    (department) => [
      {
        title: `Page officielle — ${department.name.fr}`,
        url: department.pageUrl,
        department: department.slug,
      },
      {
        title: `Offres de formations — ${department.name.fr}`,
        url: department.offerUrl,
        department: department.slug,
      },
    ],
  ),
  // Tronc Commun official pages (no dedicated department page exists on the site)
  {
    title: "Programmes d’études — Tronc Commun",
    url: "https://fs.univ-boumerdes.dz/programmes-detudes-tronc-commun/",
    department: "tronc-commun",
  },
  {
    title: "Tronc Commun SM",
    url: "https://fs.univ-boumerdes.dz/tronc-commun-sm/",
    department: "tronc-commun",
  },
  {
    title: "Tronc Commun SNV",
    url: "https://fs.univ-boumerdes.dz/tronc-commun-snv/",
    department: "tronc-commun",
  },
  {
    title: "Tronc Commun ST",
    url: "https://fs.univ-boumerdes.dz/tronc-commun-st/",
    department: "tronc-commun",
  },
  {
    title: "Tronc Commun S.T.H (Hydrocarbures)",
    url: "https://fs.univ-boumerdes.dz/tronc/",
    department: "tronc-commun",
  },
  // Official research laboratories
  ...LABS.map((lab) => ({
    title: lab.title.fr,
    url: lab.url,
    department: lab.department,
  })),
];

const RESOURCES = RESOURCE_ITEMS.map((item) => {
  const translation = T.resources[item.url];
  return {
    ...item,
    title: localized(item.title, translation?.ar || "", translation?.en || ""),
  };
});

const NEWS_ITEMS = [
  {
    slug: "calendrier-universitaire-2025-2026-s2",
    title: "Calendrier universitaire 2025/2026 S2",
    summary:
      "Le calendrier universitaire 2025/2026 du semestre 2 est publié sur le site officiel de la Faculté des Sciences.",
    body: `<p>Le calendrier universitaire 2025/2026 du semestre 2 est publié sur le site officiel de la Faculté des Sciences.</p><p><a href="https://fs.univ-boumerdes.dz/calendrier-universitaire-2025-2026-s2/" target="_blank" rel="noopener noreferrer">Source officielle — Calendrier universitaire 2025/2026 S2</a></p>`,
    publishDate: "2026-02-22",
    coverImage: "/images/news/calendrier.jpg",
  },
  {
    slug: "programme-de-mobilite-international-2026",
    title: "Programme de mobilité international 2026",
    summary:
      "La plateforme de candidatures au programme de mobilité internationale 2026 est ouverte pour les enseignants, doctorants non salariés et personnels ATS éligibles.",
    body: `<p>Nous informons l’ensemble des enseignants, doctorants non salariés et personnels administratifs, techniques et de service (ATS) éligibles que la plateforme de candidatures au programme de mobilité internationale 2026 est désormais ouverte.</p><p>Les candidatures sont à soumettre exclusivement via la plateforme dédiée : <a href="https://docs.google.com/forms/d/e/1FAIpQLSclcHc6ZVKANimsyof2_q9UIXVlUUWNL5ES1_LkG-DA9zxiKQ/viewform?usp=header" target="_blank" rel="noopener noreferrer">formulaire de candidature au programme de mobilité internationale 2026</a>.</p><p><strong>Important :</strong> l’utilisation de l’adresse e-mail professionnelle (@univ-boumerdes.dz) est obligatoire pour la soumission du dossier. Tout dossier soumis depuis une autre adresse sera automatiquement rejeté.</p><p><strong>Types de mobilité :</strong> les candidats peuvent postuler pour l’un des deux types de mobilité suivants : <strong>Stage</strong> ou <strong>Manifestation scientifique</strong>. Le choix définitif sera confirmé après publication des résultats du classement. Aucun changement de destination ne sera accordé, en raison des contraintes administratives et financières.</p><p><strong>Bilan d’activité obligatoire :</strong> tout candidat est tenu de fournir un bilan pédagogique et scientifique couvrant la période définie selon sa situation :</p><ul><li>Candidats ayant bénéficié d’une mobilité au cours de l’année 2025 : le bilan doit couvrir la période allant du 2 février 2025 au 28 février 2026.</li><li>Candidats n’ayant bénéficié d’aucune mobilité depuis au moins trois (03) ans : le bilan doit couvrir la période allant du 2 février 2023 au 28 février 2026.</li></ul><p>Les grilles d’évaluation sont disponibles en téléchargement sur le site de la faculté :</p><ul><li><a href="https://fs.univ-boumerdes.dz/2025-2026/mobilit%C3%A9%20a%20l%27%C3%A9trang%C3%A9/Grille-devaluation_2025-Template.doc" target="_blank" rel="noopener noreferrer">Grille d’évaluation 2025 — modèle</a></li><li><a href="https://fs.univ-boumerdes.dz/2025-2026/mobilit%C3%A9%20a%20l%27%C3%A9trang%C3%A9/Grille-devaluation-Sejour-Scien-Haut-Niveau-SSNH.docx" target="_blank" rel="noopener noreferrer">Grille d’évaluation séjour scientifique haut niveau (SSNH)</a></li><li><a href="https://fs.univ-boumerdes.dz/2025-2026/mobilit%C3%A9%20a%20l%27%C3%A9trang%C3%A9/Grille-devaluation-Stage-de-perfectionnement-Doctorant.docx" target="_blank" rel="noopener noreferrer">Grille d’évaluation stage de perfectionnement doctorant</a></li><li><a href="https://fs.univ-boumerdes.dz/2025-2026/mobilit%C3%A9%20a%20l%27%C3%A9trang%C3%A9/Grille-devaluation-Manifestation-scientifique%20%282%29.docx" target="_blank" rel="noopener noreferrer">Grille d’évaluation manifestation scientifique</a></li></ul><p><a href="https://fs.univ-boumerdes.dz/17698-2/" target="_blank" rel="noopener noreferrer">Source officielle — Programme de mobilité international 2026</a></p>`,
    publishDate: "2026-03-10",
    coverImage: "/images/news/mobilite.jpg",
  },
  {
    slug: "proceeding-seminaire-nsbh",
    title: "PROCEEDING SEMINAIRE NSBH",
    summary: "Le document PROCEEDING SEMINAIRE NSBH est disponible au téléchargement.",
    body: `<p><a href="https://fs.univ-boumerdes.dz/2025-2026/S%C3%A9minaires/Final%20Proceeding%20with%20LAB-1.pdf" target="_blank" rel="noopener noreferrer">Télécharger le document — PROCEEDING SEMINAIRE NSBH (PDF)</a></p><p><a href="https://fs.univ-boumerdes.dz/18018-2/" target="_blank" rel="noopener noreferrer">Source officielle — PROCEEDING SEMINAIRE NSBH</a></p>`,
    publishDate: "2026-03-10",
    coverImage: "/images/news/seminaire.jpg",
  },
  {
    slug: "planning-des-examens-des-dettes-sm-snv-ds-math-info",
    title: "Planning des examens des dettes : SM/SNV/DS/MATH/INFO",
    summary:
      "Le planning des examens des dettes pour SM/SNV/DS/MATH/INFO est publié par la Faculté des Sciences.",
    body: `<p>Le planning des examens des dettes pour SM/SNV/DS/MATH/INFO est publié par la Faculté des Sciences.</p><p><a href="https://fs.univ-boumerdes.dz/elementor-18444/" target="_blank" rel="noopener noreferrer">Source officielle — Planning des examens des dettes : SM/SNV/DS/MATH/INFO</a></p>`,
    publishDate: "2026-03-08",
    coverImage: "/images/news/examens.jpg",
  },
  {
    slug: "avis-aux-ats-de-la-faculte-des-sciences",
    title: "Avis aux ATS de la faculté des sciences",
    summary:
      "Dans le cadre de l’auto-évaluation institutionnelle de l’Université de Boumerdès, les personnels administratifs, techniques et agents de service sont invités à répondre au questionnaire qui leur est destiné.",
    body: `<p>Dans le cadre de l’auto-évaluation institutionnelle de l’Université de Boumerdès, et conformément au référentiel national d’assurance qualité, nous invitons l’ensemble des personnels administratifs, techniques et des agents de service à participer à ce questionnaire de la faculté.</p><p><strong>Questionnaire pour les ATS :</strong> <a href="https://docs.google.com/forms/d/1iuUKDJaAWxfjZ1WvSyg9rVBACvBOEYrY1nAFCDHAITI/preview" target="_blank" rel="noopener noreferrer">remplir le formulaire</a></p><p><a href="https://fs.univ-boumerdes.dz/%F0%9D%97%94%F0%9D%98%83%F0%9D%97%B6%F0%9D%98%80-%F0%9D%97%AE%F0%9D%98%82%F0%9D%98%85-ats-%F0%9D%97%B1%F0%9D%97%B2-%F0%9D%97%B9%F0%9D%97%AE-%F0%9D%97%B3%F0%9D%97%AE-%F0%9D%97%B0%F0%9D%98%82%F0%9D%97%B9/" target="_blank" rel="noopener noreferrer">Source officielle — Avis aux ATS de la faculté des sciences</a></p>`,
    publishDate: "2026-03-08",
    coverImage: "/images/news/ats.jpg",
  },
  {
    slug: "avis-aux-enseignants-de-la-faculte-des-sciences",
    title: "Avis aux enseignants de la faculté des sciences",
    summary:
      "Dans le cadre de l’auto-évaluation institutionnelle de l’Université de Boumerdès, les enseignants de la faculté sont invités à remplir le formulaire qui leur est destiné.",
    body: `<p>Dans le cadre de l’auto-évaluation institutionnelle de l’Université de Boumerdès, et conformément au référentiel national d’assurance qualité, nous invitons l’ensemble des enseignants de la faculté à remplir le formulaire.</p><p><strong>Questionnaire pour les enseignants :</strong> <a href="https://docs.google.com/forms/u/0/d/1-Rrxen834ETxKUlgESv3xoseXdESQ28PATyMd4tIWzA/preview" target="_blank" rel="noopener noreferrer">remplir le formulaire</a></p><p><a href="https://fs.univ-boumerdes.dz/%F0%9D%97%94%F0%9D%98%83%F0%9D%97%B6%F0%9D%98%80-%F0%9D%97%AE%F0%9D%98%82%F0%9D%98%85-%F0%9D%97%98%F0%9D%97%BB%F0%9D%98%80%F0%9D%97%B2%F0%9D%97%B6%F0%9D%97%B4%F0%9D%97%BB%F0%9D%97%AE%F0%9D%97%BB/" target="_blank" rel="noopener noreferrer">Source officielle — Avis aux enseignants de la faculté des sciences</a></p>`,
    publishDate: "2026-03-08",
    coverImage: "/images/news/enseignants.jpg",
  },
  {
    slug: "avis-aux-etudiants-de-la-faculte-des-sciences",
    title: "Avis aux étudiants de la faculté des sciences",
    summary:
      "Dans le cadre de l’auto-évaluation institutionnelle de l’Université de Boumerdès, les étudiants algériens et internationaux sont invités à remplir le formulaire qui leur est destiné.",
    body: `<p>Dans le cadre de l’auto-évaluation institutionnelle de l’Université de Boumerdès, et conformément au référentiel national d’assurance qualité, nous invitons l’ensemble des étudiants de la faculté à remplir le formulaire.</p><p><strong>Questionnaire pour les étudiants Algériens et Internationaux :</strong> <a href="https://docs.google.com/forms/d/1fa3JlzlmhN2xdKcvafub1_U7T7Fxj6-vhJ3fLy8eDo8/preview" target="_blank" rel="noopener noreferrer">remplir le formulaire</a></p><p><a href="https://fs.univ-boumerdes.dz/%F0%9D%97%94%F0%9D%98%83%F0%9D%97%B6%F0%9D%98%80-%F0%9D%97%AE%F0%9D%98%82%F0%9D%98%85-%F0%9D%97%B2%F0%9D%98%81%F0%9D%98%82%F0%9D%97%B1%F0%9D%97%B6%F0%9D%97%AE%F0%9D%97%BB%F0%9D%98%81%F0%9D%98%80/" target="_blank" rel="noopener noreferrer">Source officielle — Avis aux étudiants de la faculté des sciences</a></p>`,
    publishDate: "2026-03-08",
    coverImage: "/images/news/etudiants.jpg",
  },
  {
    slug: "3rd-national-conference-on-applications-of-artificial-intelligence",
    title:
      "The 3rd Edition of National Conference on Applications of Artificial Intelligence / 15–16 April 2026",
    summary:
      "La 3e édition de la conférence nationale sur les applications de l’intelligence artificielle est annoncée pour les 15 et 16 avril 2026 à l’Université M’Hamed Bougara de Boumerdès.",
    body: `<p>The third edition of the national conference on Applications of Artificial Intelligence will be held on April 15–16, 2026, at the University M’Hamed BOUGARA Boumerdes, Algeria. The event aims to bring together researchers and PhD students to present AI solutions addressing societal challenges in healthcare, agriculture, energy, urban development, finance, e-commerce, and information security. By fostering interdisciplinary dialogue, the conference seeks to promote innovative applications that enhance quality of life. Participants are invited to contribute to AI-driven societal advancement.</p><p><strong>Scope of Topics</strong><br>Including but not limited to:</p><ul><li>AI Applications for Sustainable Development and Society</li><li>AI for Smart Systems, IoT, and Cybersecurity</li><li>AI Foundations and Learning Systems</li><li>Autonomous Systems, Robotics, and Intelligent Agents</li><li>Natural Language Processing and Generative AI</li><li>Vision, Multimedia, and Intelligent Perception</li></ul><p><strong>Registration fee:</strong> 3000 DA (For students), including publication fees, participation in the technical program, lunch (1 day), coffee breaks, and participation certificate.</p><p><strong>Important Dates</strong></p><ul><li>10th March, 2026: Paper Submission</li><li>01th April, 2026: Paper acceptance notification</li><li>10th April, 2026: Camera Ready</li><li>16–17 April, 2026: Conference Dates</li></ul><p><a href="https://fs.univ-boumerdes.dz/elementor-18489/" target="_blank" rel="noopener noreferrer">Official source — The 3rd Edition of National Conference on Applications of Artificial Intelligence</a></p>`,
    publishDate: "2026-03-08",
    coverImage: "/images/news/confia.jpg",
  },
];

const NEWS = NEWS_ITEMS.map((item) => {
  const translation = T.news[item.slug];
  return {
    ...item,
    title: localized(item.title, translation?.title.ar || "", translation?.title.en || ""),
    summary: localized(item.summary, translation?.summary.ar || "", translation?.summary.en || ""),
    body: localized(item.body, translation?.body.ar || "", translation?.body.en || ""),
  };
});

const FAQ_ITEMS = [
  {
    question: "Où se situe la Faculté des Sciences ?",
    answer:
      "La Faculté des Sciences est située à Boumerdès : QF2C+W7H, Boumerdès (coordonnées : 36.752325, 3.470738).",
    category: "practical",
  },
  {
    question: "Quels sont les horaires d’ouverture de la Faculté des Sciences ?",
    answer: "La Faculté des Sciences est ouverte du samedi au jeudi, de 08:00 à 18:00.",
    category: "practical",
  },
  {
    question: "Comment contacter la Faculté des Sciences ?",
    answer: "Le numéro de téléphone et de fax de la Faculté des Sciences est le 024799005.",
    category: "parents",
  },
  {
    question: "Qui est le doyen de la Faculté des Sciences ?",
    answer: "Le doyen de la Faculté des Sciences est le Professeur Abdelhakim DAOUI.",
    category: "orientation",
  },
  {
    question: "Combien de départements compte la Faculté des Sciences ?",
    answer:
      "La Faculté des Sciences compte huit départements : Informatique, Mathématiques, Tronc Commun, Physique, Chimie, Biologie, Agronomie et STAPS.",
    category: "orientation",
  },
  {
    question: "Quelles formations sont proposées à la Faculté des Sciences ?",
    answer:
      "La Faculté des Sciences propose des formations LMD (licence et master) dans ses départements. Les offres de formation officielles sont publiées sur le site de la Faculté : https://fs.univ-boumerdes.dz/offres-de-formations-de-la-fs/.",
    category: "new_students",
  },
  {
    question: "Quand la Faculté des Sciences a-t-elle été créée ?",
    answer:
      "La Faculté des Sciences a été créée en 1998 par le décret n° 98-189 du 2 juin 1998.",
    category: "new_students",
  },
  {
    question: "Comment accéder aux cours en ligne et aux emplois du temps ?",
    answer:
      "Les cours en ligne sont accessibles sur https://elearning.univ-boumerdes.dz/ et les emplois du temps sur https://fs.univ-boumerdes.dz/2026-2027/EDT/index.html.",
    category: "practical",
  },
  {
    question: "Où trouver la liste des laboratoires de recherche ?",
    answer:
      "La liste des laboratoires de recherche est disponible sur le site officiel de la Faculté : https://fs.univ-boumerdes.dz/laboratoires-de-recherches/.",
    category: "orientation",
  },
];

const FAQS = FAQ_ITEMS.map((item, index) => {
  const translation = T.faqs[index];
  return {
    ...item,
    question: localized(
      item.question,
      translation?.question.ar || "",
      translation?.question.en || ""
    ),
    answer: localized(item.answer, translation?.answer.ar || "", translation?.answer.en || ""),
  };
});

// Legacy demonstration questionnaire texts (seedDemo.js) → deactivated, never deleted.
const LEGACY_DEMO_QUESTIONS = [
  "Quel domaine vous attire le plus ?",
  "Quel type d'activité préférez-vous ?",
  "Dans quel secteur souhaitez-vous travailler ?",
  "Quelle compétence souhaitez-vous développer ?",
];

// Portal-authored orientation aid (NOT an official Faculty statement). Options only use
// official department and programme names; weights target the 8 published department slugs.
const QUESTION_ITEM_SPECS = [
  {
    text: "Quel domaine scientifique vous attire le plus ?",
    type: "single",
    options: [
      {
        label:
          "Informatique — Ingénierie des Systèmes d’Information et du Logiciel, Systèmes Informatiques, Développement Web et Infographie",
        weights: { informatique: 3, mathematiques: 1 },
      },
      {
        label:
          "Mathématiques — Mathématiques, Mathématiques Appliquées, Science des Données",
        weights: { mathematiques: 3, informatique: 1, physique: 1 },
      },
      {
        label:
          "Physique — Physique des Matériaux, Physique des Rayonnements, Physique Énergétique, Physique Fondamentale",
        weights: { physique: 3, chimie: 1 },
      },
      {
        label: "Chimie — Chimie des Matériaux, Chimie Organique, Chimie Analytique",
        weights: { chimie: 3, physique: 1, biologie: 1 },
      },
      {
        label:
          "Biologie — Biotechnologie, Sciences Alimentaires, Sciences Biologiques, Écologie et Environnement",
        weights: { biologie: 3, agronomie: 1, chimie: 1 },
      },
      {
        label: "Agronomie — Protection des Végétaux, Production Végétale, Production Animale",
        weights: { agronomie: 3, biologie: 1 },
      },
      {
        label: "STAPS — Éducation et motricité, Entraînement Sportif Compétitif",
        weights: { staps: 3, biologie: 1 },
      },
      {
        label: "Tronc Commun — Tronc Commun SM, Tronc Commun SNV, Tronc Commun ST",
        weights: { "tronc-commun": 3 },
      },
    ],
  },
  {
    text: "Quel environnement de travail vous correspond le mieux ?",
    type: "multiple",
    options: [
      {
        label: "Concevoir des logiciels et des systèmes d’information",
        weights: { informatique: 2, mathematiques: 1 },
      },
      {
        label: "Modéliser et analyser des données scientifiques",
        weights: { mathematiques: 2, informatique: 1, physique: 1 },
      },
      {
        label: "Réaliser des expériences de physique",
        weights: { physique: 2, chimie: 1 },
      },
      {
        label: "Travailler dans un laboratoire de chimie",
        weights: { chimie: 2, biologie: 1 },
      },
      {
        label: "Étudier le vivant : biotechnologie, biochimie, génétique",
        weights: { biologie: 2, chimie: 1 },
      },
      {
        label: "Travailler sur les productions végétales et animales",
        weights: { agronomie: 2, biologie: 1 },
      },
      {
        label: "Encadrer des activités physiques et sportives",
        weights: { staps: 2, biologie: 1 },
      },
      {
        label: "Suivre un socle commun en sciences (SM, SNV ou ST)",
        weights: { "tronc-commun": 2 },
      },
    ],
  },
  {
    text: "Quelle formation de licence vous intéresse le plus ?",
    type: "single",
    options: [
      {
        label:
          "Licence en Informatique — Ingénierie des Systèmes d’Information et du Logiciel, Systèmes Informatiques, Développement Web et Infographie",
        weights: { informatique: 3 },
      },
      {
        label:
          "Licence en Mathématiques — Mathématiques, Mathématiques Appliquées, Science des Données",
        weights: { mathematiques: 3 },
      },
      {
        label:
          "Licence en Physique — Physique des Matériaux, Physique des Rayonnements, Physique Énergétique, Physique Fondamentale",
        weights: { physique: 3 },
      },
      {
        label: "Licence en Chimie — Chimie des Matériaux, Chimie Organique, Chimie Analytique",
        weights: { chimie: 3 },
      },
      {
        label:
          "Licence en Biologie — Biotechnologie, Sciences Alimentaires, Sciences Biologiques, Écologie et Environnement",
        weights: { biologie: 3 },
      },
      {
        label: "Licence en Agronomie — Protection des Végétaux, Production Végétale, Production Animale",
        weights: { agronomie: 3 },
      },
      {
        label: "Licence en STAPS — Éducation et motricité, Entraînement Sportif Compétitif",
        weights: { staps: 3 },
      },
      {
        label: "Tronc Commun — Tronc Commun SM, Tronc Commun SNV, Tronc Commun ST",
        weights: { "tronc-commun": 3 },
      },
    ],
  },
  {
    text: "Quel master vous intéresse le plus ?",
    type: "single",
    options: [
      {
        label:
          "Master en Informatique — Ingénierie du Logiciel et Traitement de l’Information, Systèmes d’Information Répartis, Technologie de l’Information, Intelligence artificielle appliquée (I2A)",
        weights: { informatique: 3 },
      },
      {
        label:
          "Master en Mathématiques — Analyse Mathématique, Mathématiques Financières, Modélisation Stochastique et Statistique, Recherche Opérationnelle : Optimisation et Management Stratégique, Cryptographie et Cybersécurité, Science des Données",
        weights: { mathematiques: 3 },
      },
      {
        label:
          "Master en Physique — Physique des Matériaux, Physique Énergétique et Énergies Renouvelables, Physique médicale, Physique des Rayonnements",
        weights: { physique: 3 },
      },
      {
        label:
          "Master en Chimie — Chimie des Matériaux, Chimie pharmaceutique, Chimie de l’Environnement, Chimie Analytique, Chimie Organique",
        weights: { chimie: 3 },
      },
      {
        label:
          "Master en Biologie — Biotechnologie et Pathologie Moléculaire, Biotechnologie Microbienne, Biotechnologie Végétale, Nutrition et Sciences des Aliments, Biochimie Appliquée, Biologie des Populations et des Organismes, Génétique, Physiologie Cellulaire et Physiopathologie, Biologie Moléculaire et Cellulaire, Biodiversité et Environnement, Écologie et Microbienne",
        weights: { biologie: 3 },
      },
      {
        label:
          "Master en Agronomie — Phytopharmacie et Protection des Végétaux, Production et nutrition animale, Production végétale, Phytopathologie",
        weights: { agronomie: 3 },
      },
      {
        label:
          "Master en STAPS — Activité Physique et Sportive Scolaire, Entraînement Sportif d’Élite",
        weights: { staps: 3 },
      },
      {
        label: "Aucun pour l’instant — je souhaite d’abord suivre le Tronc Commun",
        weights: { "tronc-commun": 3 },
      },
    ],
  },
];

const QUESTION_SPECS = QUESTION_ITEM_SPECS.map((spec, specIndex) => {
  const translation = T.questions[specIndex];
  return {
    ...spec,
    text: localized(spec.text, translation?.text.ar || "", translation?.text.en || ""),
    options: spec.options.map((option, optionIndex) => {
      const optionTranslation = translation?.options?.[optionIndex];
      return {
        ...option,
        label: localized(
          option.label,
          optionTranslation?.ar || "",
          optionTranslation?.en || ""
        ),
      };
    }),
  };
});

const FIGURE_ITEMS = [
  { label: "Spécialités", value: "59" },
  { label: "Étudiants (2025)", value: "12 819" },
  { label: "Enseignants", value: "475" },
  { label: "Diplômes délivrés", value: "2 483" },
  { label: "Doctorants", value: "213" },
];

const OFFICIAL_FIGURES = FIGURE_ITEMS.map((figure) => {
  const translation = T.figures[figure.label];
  return {
    ...figure,
    label: localized(figure.label, translation?.ar || "", translation?.en || ""),
  };
});

module.exports = {
  OFFICIAL_URL,
  OFFERS_URL,
  FACEBOOK_URL,
  LABS_PAGE_URL,
  MAP_URL,
  MEDIA_META,
  MEDIA_RIGHTS,
  MEDIA_RIGHTS_OVERRIDES,
  mediaRights,
  mediaAlt,
  OFFICIAL_FIGURES,
  FACULTY,
  DEPARTMENTS,
  LABS,
  PROGRAMS,
  RESOURCES,
  NEWS,
  FAQS,
  QUESTION_SPECS,
  LEGACY_DEMO_QUESTIONS,
  DEPARTMENT_NAMES,
};
