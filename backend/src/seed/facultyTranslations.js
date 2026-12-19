// Arabic and English translations for the official French seed content in
// facultyData.js. French remains the source of record; translations only mirror
// existing official facts (names, titles, published notices and their links).
// Missing official information (descriptions, objectives, contacts, etc.) stays
// empty in facultyData.js and is never filled here.

const mediaAlt = {
  "/brand/fs-mark.png": {
    ar: "شعار كلية العلوم",
    en: "Faculty of Sciences logo",
  },
  "/images/campus/campus-hero.jpg": {
    ar: "منظر لحرم كلية العلوم، جامعة محمد بوغرة ببومرداس",
    en: "View of the Faculty of Sciences campus, University M'Hamed Bougara of Boumerdès",
  },
  "/images/campus/campus-dean.jpg": {
    ar: "مبنى كلية العلوم، جامعة محمد بوغرة ببومرداس",
    en: "Faculty of Sciences building, University M'Hamed Bougara of Boumerdès",
  },
  "/images/news/calendrier.jpg": {
    ar: "الرزنامة الجامعية 2025/2026 السداسي الثاني",
    en: "University calendar 2025/2026 — Semester 2",
  },
  "/images/news/mobilite.jpg": {
    ar: "برنامج التنقل الدولي 2026",
    en: "International Mobility Programme 2026",
  },
  "/images/news/seminaire.jpg": {
    ar: "وقائع ندوة NSBH",
    en: "NSBH Seminar Proceedings",
  },
  "/images/news/examens.jpg": {
    ar: "رزنامة امتحانات الديون: SM/SNV/DS/MATH/INFO",
    en: "Resit exam schedule: SM/SNV/DS/MATH/INFO",
  },
  "/images/news/ats.jpg": {
    ar: "إعلان إلى أعوان ATS بكلية العلوم",
    en: "Notice to ATS staff of the Faculty of Sciences",
  },
  "/images/news/enseignants.jpg": {
    ar: "إعلان إلى أساتذة كلية العلوم",
    en: "Notice to teaching staff of the Faculty of Sciences",
  },
  "/images/news/etudiants.jpg": {
    ar: "إعلان إلى طلبة كلية العلوم",
    en: "Notice to students of the Faculty of Sciences",
  },
  "/images/departments/biologie-card.jpg": {
    fr: "Étudiants en blouse blanche observant des échantillons au microscope dans un laboratoire de biologie",
    ar: "طلبة بمعاطف بيضاء يراقبون عينات تحت المجهر في مختبر علوم الأحياء",
    en: "Students in white lab coats examining samples under microscopes in a biology laboratory",
  },
  "/images/departments/biologie-cover.jpg": {
    fr: "Étudiants en blouse blanche observant des échantillons au microscope dans un laboratoire de biologie",
    ar: "طلبة بمعاطف بيضاء يراقبون عينات تحت المجهر في مختبر علوم الأحياء",
    en: "Students in white lab coats examining samples under microscopes in a biology laboratory",
  },
  "/images/departments/agronomie-card.jpg": {
    fr: "Chercheur agronome dans une serre de blé",
    ar: "باحث في العلوم الزراعية داخل بيت محمي للقمح",
    en: "Agronomy researcher standing among wheat in a greenhouse",
  },
  "/images/departments/agronomie-cover.jpg": {
    fr: "Chercheur agronome dans une serre de blé",
    ar: "باحث في العلوم الزراعية داخل بيت محمي للقمح",
    en: "Agronomy researcher standing among wheat in a greenhouse",
  },
  "/images/departments/staps-card.jpg": {
    fr: "Laboratoire de physiologie de l'exercice équipé de vélos ergométriques et de tapis de course",
    ar: "مختبر فسيولوجيا الجهد مزوّد بدراجات ومداسات متحركة",
    en: "Exercise physiology laboratory equipped with stationary bikes and treadmills",
  },
  "/images/departments/staps-cover.jpg": {
    fr: "Laboratoire de physiologie de l'exercice équipé de vélos ergométriques et de tapis de course",
    ar: "مختبر فسيولوجيا الجهد مزوّد بدراجات ومداسات متحركة",
    en: "Exercise physiology laboratory equipped with stationary bikes and treadmills",
  },
  "/images/news/confia.jpg": {
    ar: "الطبعة الثالثة للمؤتمر الوطني حول تطبيقات الذكاء الاصطناعي — 15–16 أفريل 2026",
    en: "3rd National Conference on Applications of Artificial Intelligence — 15–16 April 2026",
  },
};

const departmentNames = {
  informatique: { ar: "قسم الإعلام الآلي", en: "Department of Computer Science" },
  mathematiques: { ar: "قسم الرياضيات", en: "Department of Mathematics" },
  "tronc-commun": { ar: "الجذع المشترك", en: "Common Core" },
  physique: { ar: "قسم الفيزياء", en: "Department of Physics" },
  chimie: { ar: "قسم الكيمياء", en: "Department of Chemistry" },
  biologie: { ar: "قسم علوم الأحياء", en: "Department of Biology" },
  agronomie: { ar: "قسم العلوم الزراعية", en: "Department of Agronomy" },
  staps: {
    ar: "قسم علوم وتقنيات النشاطات البدنية والرياضية",
    en: "Department of STAPS",
  },
};

const labs = {
  "Laboratoire Informatique de Modélisation d’Optimisation et des Systèmes Électroniques": {
    ar: "مختبر الإعلام الآلي للنمذجة والتحسين والأنظمة الإلكترونية",
    en: "Computer Science Laboratory for Modelling, Optimization and Electronic Systems",
  },
  "Laboratoire Bio-informatique et Microbiologie appliquée et Biomolécules": {
    ar: "مختبر المعلوماتية الحيوية والأحياء الدقيقة التطبيقية والجزيئات الحيوية",
    en: "Laboratory of Bioinformatics, Applied Microbiology and Biomolecules",
  },
  "Laboratoire Conservation et Valorisation des Ressources Biologiques": {
    ar: "مختبر حفظ واستثمار الموارد الحيوية",
    en: "Laboratory for Conservation and Valorization of Biological Resources",
  },
  "Laboratoire Biodiversité, Biotechnologie, Environnement et Développement durable": {
    ar: "مختبر التنوع البيولوجي والتكنولوجيا الحيوية والبيئة والتنمية المستدامة",
    en: "Laboratory of Biodiversity, Biotechnology, Environment and Sustainable Development",
  },
  "Laboratoire Technologies Douces, Valorisation, Physico-chimie des Matériaux Biologiques et Biodiversité": {
    ar: "مختبر التقنيات اللطيفة وتثمين المواد الحيوية والكيمياء الفيزيائية والتنوع البيولوجي",
    en: "Laboratory of Soft Technologies, Valorization, Physicochemistry of Biological Materials and Biodiversity",
  },
  "Laboratoire de Chimie Appliquée et Matériaux": {
    ar: "مختبر الكيمياء التطبيقية والمواد",
    en: "Laboratory of Applied Chemistry and Materials",
  },
};

const programs = {
  "Ingénierie des Systèmes d’Information et du Logiciel": {
    ar: "هندسة نظم المعلومات والبرمجيات",
    en: "Information Systems and Software Engineering",
  },
  "Systèmes Informatiques": {
    ar: "الأنظمة الإعلامية",
    en: "Computer Systems",
  },
  "Développement Web et Infographie": {
    ar: "تطوير الويب والتصميم الإعلامي",
    en: "Web Development and Computer Graphics",
  },
  "Ingénierie du Logiciel et Traitement de l’Information": {
    ar: "هندسة البرمجيات ومعالجة المعلومات",
    en: "Software Engineering and Information Processing",
  },
  "Systèmes d’Information Répartis": {
    ar: "أنظمة المعلومات الموزعة",
    en: "Distributed Information Systems",
  },
  "Technologie de l’Information": {
    ar: "تكنولوجيا المعلومات",
    en: "Information Technology",
  },
  "Intelligence artificielle appliquée (I2A)": {
    ar: "الذكاء الاصطناعي التطبيقي (I2A)",
    en: "Applied Artificial Intelligence (I2A)",
  },
  "Mathématiques": {
    ar: "الرياضيات",
    en: "Mathematics",
  },
  "Mathématiques Appliquées": {
    ar: "الرياضيات التطبيقية",
    en: "Applied Mathematics",
  },
  "Science des Données": {
    ar: "علم البيانات",
    en: "Data Science",
  },
  "Analyse Mathématique": {
    ar: "التحليل الرياضي",
    en: "Mathematical Analysis",
  },
  "Mathématiques Financières": {
    ar: "الرياضيات المالية",
    en: "Financial Mathematics",
  },
  "Modélisation Stochastique et Statistique": {
    ar: "النمذجة العشوائية والإحصائية",
    en: "Stochastic and Statistical Modelling",
  },
  "Recherche Opérationnelle : Optimisation et Management Stratégique": {
    ar: "بحوث العمليات: التحسين والإدارة الاستراتيجية",
    en: "Operations Research: Optimization and Strategic Management",
  },
  "Cryptographie et Cybersécurité": {
    ar: "التشفير والأمن السيبراني",
    en: "Cryptography and Cybersecurity",
  },
  "Physique des Matériaux": {
    ar: "فيزياء المواد",
    en: "Materials Physics",
  },
  "Physique des Rayonnements": {
    ar: "فيزياء الإشعاع",
    en: "Radiation Physics",
  },
  "Physique Énergétique": {
    ar: "الفيزياء الطاقوية",
    en: "Energy Physics",
  },
  "Physique Fondamentale": {
    ar: "الفيزياء الأساسية",
    en: "Fundamental Physics",
  },
  "Physique Énergétique et Énergies Renouvelables": {
    ar: "الفيزياء الطاقوية والطاقات المتجددة",
    en: "Energy Physics and Renewable Energies",
  },
  "Physique médicale": {
    ar: "الفيزياء الطبية",
    en: "Medical Physics",
  },
  "Chimie des Matériaux": {
    ar: "كيمياء المواد",
    en: "Materials Chemistry",
  },
  "Chimie Organique": {
    ar: "الكيمياء العضوية",
    en: "Organic Chemistry",
  },
  "Chimie Analytique": {
    ar: "الكيمياء التحليلية",
    en: "Analytical Chemistry",
  },
  "Chimie pharmaceutique": {
    ar: "الكيمياء الصيدلانية",
    en: "Pharmaceutical Chemistry",
  },
  "Chimie de l’Environnement": {
    ar: "كيمياء البيئة",
    en: "Environmental Chemistry",
  },
  "Biotechnologie et Santé": {
    ar: "التكنولوجيا الحيوية والصحة",
    en: "Biotechnology and Health",
  },
  "Biotechnologie Microbienne": {
    ar: "التكنولوجيا الحيوية الميكروبية",
    en: "Microbial Biotechnology",
  },
  "Biotechnologie Végétale et Amélioration des Plantes": {
    ar: "التكنولوجيا الحيوية النباتية وتحسين النباتات",
    en: "Plant Biotechnology and Plant Improvement",
  },
  "Technologie Agroalimentaire et Contrôle de Qualité": {
    ar: "التكنولوجيا الغذائية ومراقبة الجودة",
    en: "Food Technology and Quality Control",
  },
  "Biochimie": {
    ar: "الكيمياء الحيوية",
    en: "Biochemistry",
  },
  "Biologie des Organismes": {
    ar: "بيولوجيا الكائنات الحية",
    en: "Biology of Organisms",
  },
  "Biologie et Physiologie Animale": {
    ar: "بيولوجيا وفسيولوجيا الحيوان",
    en: "Animal Biology and Physiology",
  },
  "Biologie Moléculaire": {
    ar: "البيولوجيا الجزيئية",
    en: "Molecular Biology",
  },
  "Ecologie et Environnement": {
    ar: "الإيكولوجيا والبيئة",
    en: "Ecology and Environment",
  },
  "Biotechnologie et Pathologie Moléculaire": {
    ar: "التكنولوجيا الحيوية وعلم الأمراض الجزيئي",
    en: "Biotechnology and Molecular Pathology",
  },
  "Biotechnologie Végétale": {
    ar: "التكنولوجيا الحيوية النباتية",
    en: "Plant Biotechnology",
  },
  "Nutrition et Sciences des Aliments": {
    ar: "التغذية وعلوم الأغذية",
    en: "Nutrition and Food Sciences",
  },
  "Biochimie Appliquée": {
    ar: "الكيمياء الحيوية التطبيقية",
    en: "Applied Biochemistry",
  },
  "Biologie des Populations et des Organismes": {
    ar: "بيولوجيا التجمعات والكائنات الحية",
    en: "Population and Organism Biology",
  },
  "Génétique": {
    ar: "علم الوراثة",
    en: "Genetics",
  },
  "Physiologie Cellulaire et Physiopathologie": {
    ar: "فسيولوجيا الخلية والفيزيولوجيا المرضية",
    en: "Cell Physiology and Pathophysiology",
  },
  "Biologie Moléculaire et Cellulaire": {
    ar: "البيولوجيا الجزيئية والخلوية",
    en: "Molecular and Cellular Biology",
  },
  "Biodiversité et Environnement": {
    ar: "التنوع البيولوجي والبيئة",
    en: "Biodiversity and Environment",
  },
  "Ecologie et Microbienne": {
    ar: "الإيكولوجيا والميكروبيولوجيا",
    en: "Ecology and Microbiology",
  },
  "Protection des Végétaux": {
    ar: "حماية النباتات",
    en: "Plant Protection",
  },
  "Production Végétale": {
    ar: "الإنتاج النباتي",
    en: "Plant Production",
  },
  "Production Animale": {
    ar: "الإنتاج الحيواني",
    en: "Animal Production",
  },
  "Phytopharmacie et Protection des Végétaux": {
    ar: "المبيدات النباتية وحماية النباتات",
    en: "Phytopharmacy and Plant Protection",
  },
  "Production et nutrition animale": {
    ar: "الإنتاج والتغذية الحيوانية",
    en: "Animal Production and Nutrition",
  },
  "Production végétale": {
    ar: "الإنتاج النباتي",
    en: "Plant Production",
  },
  "Phytopathologie": {
    ar: "علم أمراض النبات",
    en: "Plant Pathology",
  },
  "Éducation et motricité": {
    ar: "التربية والتحكم الحركي",
    en: "Education and Motor Skills",
  },
  "Entraînement Sportif Compétitif": {
    ar: "التدريب الرياضي التنافسي",
    en: "Competitive Sports Training",
  },
  "Activité Physique et Sportive Scolaire": {
    ar: "النشاط البدني والرياضي المدرسي",
    en: "School Physical and Sports Activity",
  },
  "Entraînement Sportif d’Élite": {
    ar: "التدريب الرياضي النخبوي",
    en: "Elite Sports Training",
  },
};

const filieres = {
  Biotechnologie: { ar: "التكنولوجيا الحيوية", en: "Biotechnology" },
  "Sciences Alimentaires": { ar: "علوم الأغذية", en: "Food Sciences" },
  "Sciences Biologiques": { ar: "العلوم البيولوجية", en: "Biological Sciences" },
  "Ecologie et Environnement": { ar: "الإيكولوجيا والبيئة", en: "Ecology and Environment" },
  "Activité Physique et Sportive Educative": {
    ar: "النشاط البدني والرياضي التربوي",
    en: "Educational Physical and Sports Activity",
  },
  "Entrainement Sportif": { ar: "التدريب الرياضي", en: "Sports Training" },
};

const resources = {
  "https://fs.univ-boumerdes.dz/": {
    ar: "الموقع الرسمي لكلية العلوم",
    en: "Official website of the Faculty of Sciences",
  },
  "https://www.univ-boumerdes.dz/": {
    ar: "جامعة محمد بوغرة ببومرداس",
    en: "University M'Hamed Bougara of Boumerdès",
  },
  "https://fs.univ-boumerdes.dz/offres-de-formations-de-la-fs/": {
    ar: "العروض التكوينية لكلية العلوم",
    en: "Faculty of Sciences programme offerings",
  },
  "https://elearning.univ-boumerdes.dz/": {
    ar: "منصة التعليم الإلكتروني للجامعة",
    en: "University e-learning platform",
  },
  "https://dspace.univ-boumerdes.dz/home": {
    ar: "المستودع المؤسسي DSpace للجامعة",
    en: "University's DSpace institutional repository",
  },
  "https://ceil.univ-boumerdes.dz/": {
    ar: "مركز التعليم المكثف للغات (CEIL)",
    en: "Intensive Language Teaching Centre (CEIL)",
  },
  "https://gestion-diplome.univ-boumerdes.dz/": {
    ar: "إدارة الشهادات",
    en: "Degree management",
  },
  "https://crsic.univ-boumerdes.dz/": {
    ar: "مركز الشبكات ونظم الإعلام والاتصال (CRSIC)",
    en: "Networks and Information and Communication Systems Centre (CRSIC)",
  },
  "https://www.sndl.cerist.dz/": {
    ar: "النظام الوطني للتوثيق عبر الإنترنت (SNDL)",
    en: "National Online Documentation System (SNDL)",
  },
  "https://fs.univ-boumerdes.dz/2026-2027/EDT/index.html": {
    ar: "الجداول الزمنية للسداسي الأول 2026/2027",
    en: "Timetables — Semester 1, 2026/2027",
  },
  "https://fs.univ-boumerdes.dz/2026-2027/dettes-2026-2027/dettesS2.html": {
    ar: "رزنامة امتحانات الديون: SM/SNV/DS/MATH/INFO",
    en: "Resit exam schedule: SM/SNV/DS/MATH/INFO",
  },
  "https://fs.univ-boumerdes.dz/Menu/clubs%20scientifiques.html": {
    ar: "الأندية العلمية",
    en: "Scientific clubs",
  },
  "https://fs.univ-boumerdes.dz/laboratoires-de-recherches/": {
    ar: "مخابر البحث",
    en: "Research laboratories",
  },
  "https://fs.univ-boumerdes.dz/departement-informatique/": {
    ar: "الصفحة الرسمية — قسم الإعلام الآلي",
    en: "Official page — Department of Computer Science",
  },
  "https://fs.univ-boumerdes.dz/offres-de-formations-informatique/": {
    ar: "العروض التكوينية — قسم الإعلام الآلي",
    en: "Programme offerings — Department of Computer Science",
  },
  "https://fs.univ-boumerdes.dz/departement-de-mathematiques/": {
    ar: "الصفحة الرسمية — قسم الرياضيات",
    en: "Official page — Department of Mathematics",
  },
  "https://fs.univ-boumerdes.dz/offres-de-formations-departement-mathematiques/": {
    ar: "العروض التكوينية — قسم الرياضيات",
    en: "Programme offerings — Department of Mathematics",
  },
  "https://fs.univ-boumerdes.dz/departement-de-physique/": {
    ar: "الصفحة الرسمية — قسم الفيزياء",
    en: "Official page — Department of Physics",
  },
  "https://fs.univ-boumerdes.dz/offres-de-formation-physique/": {
    ar: "العروض التكوينية — قسم الفيزياء",
    en: "Programme offerings — Department of Physics",
  },
  "https://fs.univ-boumerdes.dz/departement-de-chimie/": {
    ar: "الصفحة الرسمية — قسم الكيمياء",
    en: "Official page — Department of Chemistry",
  },
  "https://fs.univ-boumerdes.dz/offres-de-formations-chimie/": {
    ar: "العروض التكوينية — قسم الكيمياء",
    en: "Programme offerings — Department of Chemistry",
  },
  "https://fs.univ-boumerdes.dz/departement-de-biologie/": {
    ar: "الصفحة الرسمية — قسم علوم الأحياء",
    en: "Official page — Department of Biology",
  },
  "https://fs.univ-boumerdes.dz/offres-de-formations-biologie/": {
    ar: "العروض التكوينية — قسم علوم الأحياء",
    en: "Programme offerings — Department of Biology",
  },
  "https://fs.univ-boumerdes.dz/departement-agronomie/": {
    ar: "الصفحة الرسمية — قسم العلوم الزراعية",
    en: "Official page — Department of Agronomy",
  },
  "https://fs.univ-boumerdes.dz/offres-de-formations-agronomie/": {
    ar: "العروض التكوينية — قسم العلوم الزراعية",
    en: "Programme offerings — Department of Agronomy",
  },
  "https://fs.univ-boumerdes.dz/departement-de-staps/": {
    ar: "الصفحة الرسمية — قسم علوم وتقنيات النشاطات البدنية والرياضية",
    en: "Official page — Department of STAPS",
  },
  "https://fs.univ-boumerdes.dz/offres-de-formations-departement-staps/": {
    ar: "العروض التكوينية — قسم علوم وتقنيات النشاطات البدنية والرياضية",
    en: "Programme offerings — Department of STAPS",
  },
  "https://fs.univ-boumerdes.dz/programmes-detudes-tronc-commun/": {
    ar: "البرامج الدراسية — الجذع المشترك",
    en: "Study programmes — Common Core",
  },
  "https://fs.univ-boumerdes.dz/tronc-commun-sm/": {
    ar: "الجذع المشترك SM",
    en: "Common Core SM",
  },
  "https://fs.univ-boumerdes.dz/tronc-commun-snv/": {
    ar: "الجذع المشترك SNV",
    en: "Common Core SNV",
  },
  "https://fs.univ-boumerdes.dz/tronc-commun-st/": {
    ar: "الجذع المشترك ST",
    en: "Common Core ST",
  },
  "https://fs.univ-boumerdes.dz/tronc/": {
    ar: "الجذع المشترك S.T.H (المحروقات)",
    en: "Common Core S.T.H (Hydrocarbons)",
  },
  "https://fs.univ-boumerdes.dz/laboratoire-informatique-de-modelisation-doptimisation-et-des-systemes-electroniques/": {
    ar: "مختبر الإعلام الآلي للنمذجة والتحسين والأنظمة الإلكترونية",
    en: "Computer Science Laboratory for Modelling, Optimization and Electronic Systems",
  },
  "https://lbmab.univ-boumerdes.dz/about-us/": {
    ar: "مختبر المعلوماتية الحيوية والأحياء الدقيقة التطبيقية والجزيئات الحيوية",
    en: "Laboratory of Bioinformatics, Applied Microbiology and Biomolecules",
  },
  "https://fs.univ-boumerdes.dz/laboratoire-conservation-et-valorisation-des-ressources-biologiques/": {
    ar: "مختبر حفظ واستثمار الموارد الحيوية",
    en: "Laboratory for Conservation and Valorization of Biological Resources",
  },
  "https://fs.univ-boumerdes.dz/laboratoire-biodiversite-biotechnologie-environnement-et-developpement-durable/": {
    ar: "مختبر التنوع البيولوجي والتكنولوجيا الحيوية والبيئة والتنمية المستدامة",
    en: "Laboratory of Biodiversity, Biotechnology, Environment and Sustainable Development",
  },
  "https://fs.univ-boumerdes.dz/laboratoire-technologies-douces-valorisation-physico-chimie-des-materiaux-biologiques-et-biodiversite/": {
    ar: "مختبر التقنيات اللطيفة وتثمين المواد الحيوية والكيمياء الفيزيائية والتنوع البيولوجي",
    en: "Laboratory of Soft Technologies, Valorization, Physicochemistry of Biological Materials and Biodiversity",
  },
  "https://fs.univ-boumerdes.dz/laboratoire-de-chimie-appliquee-et-materiaux/": {
    ar: "مختبر الكيمياء التطبيقية والمواد",
    en: "Laboratory of Applied Chemistry and Materials",
  },
};

const news = {
  "calendrier-universitaire-2025-2026-s2": {
    title: {
      ar: "الرزنامة الجامعية 2025/2026 السداسي الثاني",
      en: "University calendar 2025/2026 — Semester 2",
    },
    summary: {
      ar: "تم نشر الرزنامة الجامعية 2025/2026 للسداسي الثاني على الموقع الرسمي لكلية العلوم.",
      en: "The 2025/2026 university calendar for semester 2 is published on the official Faculty of Sciences website.",
    },
    body: {
      ar: `<p>تم نشر الرزنامة الجامعية 2025/2026 للسداسي الثاني على الموقع الرسمي لكلية العلوم.</p><p><a href="https://fs.univ-boumerdes.dz/calendrier-universitaire-2025-2026-s2/" target="_blank" rel="noopener noreferrer">المصدر الرسمي — الرزنامة الجامعية 2025/2026 السداسي الثاني</a></p>`,
      en: `<p>The 2025/2026 university calendar for semester 2 is published on the official Faculty of Sciences website.</p><p><a href="https://fs.univ-boumerdes.dz/calendrier-universitaire-2025-2026-s2/" target="_blank" rel="noopener noreferrer">Official source — University calendar 2025/2026 Semester 2</a></p>`,
    },
  },
  "programme-de-mobilite-international-2026": {
    title: {
      ar: "برنامج التنقل الدولي 2026",
      en: "International Mobility Programme 2026",
    },
    summary: {
      ar: "تم فتح منصة الترشح لبرنامج التنقل الدولي 2026 أمام الأساتذة وطلبة الدكتوراه غير الموظفين وأعوان المصالح الإدارية والتقنية والخدماتية (ATS) المؤهلين.",
      en: "The application platform for the 2026 international mobility programme is open to eligible teachers, non-salaried doctoral students and administrative, technical and service (ATS) staff.",
    },
    body: {
      ar: `<p>نعلم جميع الأساتذة وطلبة الدكتوراه غير الموظفين وأعوان المصالح الإدارية والتقنية والخدماتية (ATS) المؤهلين أن منصة الترشح لبرنامج التنقل الدولي 2026 أصبحت مفتوحة.</p><p>يجب تقديم الترشحات حصريًا عبر المنصة المخصصة: <a href="https://docs.google.com/forms/d/e/1FAIpQLSclcHc6ZVKANimsyof2_q9UIXVlUUWNL5ES1_LkG-DA9zxiKQ/viewform?usp=header" target="_blank" rel="noopener noreferrer">نموذج الترشح لبرنامج التنقل الدولي 2026</a>.</p><p><strong>هام:</strong> يُشترط استخدام البريد الإلكتروني المهني (@univ-boumerdes.dz) لإيداع الملف. سيتم تلقائيًا رفض أي ملف مُقدَّم من عنوان بريد آخر.</p><p><strong>أنواع التنقل:</strong> يمكن للمترشحين التقدم لأحد نوعي التنقل التاليين: <strong>تربص</strong> أو <strong>تظاهرة علمية</strong>. سيتم تأكيد الاختيار النهائي بعد نشر نتائج الترتيب. لن يُمنح أي تغيير في الوجهة، نظرًا للقيود الإدارية والمالية.</p><p><strong>التقرير النشاطي الإلزامي:</strong> يُطلب من كل مترشح تقديم تقرير بيداغوجي وعلمي يغطي الفترة المحددة حسب حالته:</p><ul><li>المترشحون الذين استفادوا من تنقل خلال سنة 2025: يجب أن يغطي التقرير الفترة من 2 فبراير 2025 إلى 28 فبراير 2026.</li><li>المترشحون الذين لم يستفيدوا من أي تنقل منذ ثلاث (03) سنوات على الأقل: يجب أن يغطي التقرير الفترة من 2 فبراير 2023 إلى 28 فبراير 2026.</li></ul><p>شبكات التقييم متاحة للتحميل على موقع الكلية:</p><ul><li><a href="https://fs.univ-boumerdes.dz/2025-2026/mobilit%C3%A9%20a%20l%27%C3%A9trang%C3%A9/Grille-devaluation_2025-Template.doc" target="_blank" rel="noopener noreferrer">شبكة التقييم 2025 — نموذج</a></li><li><a href="https://fs.univ-boumerdes.dz/2025-2026/mobilit%C3%A9%20a%20l%27%C3%A9trang%C3%A9/Grille-devaluation-Sejour-Scien-Haut-Niveau-SSNH.docx" target="_blank" rel="noopener noreferrer">شبكة تقييم الإقامة العلمية الرفيعة المستوى (SSNH)</a></li><li><a href="https://fs.univ-boumerdes.dz/2025-2026/mobilit%C3%A9%20a%20l%27%C3%A9trang%C3%A9/Grille-devaluation-Stage-de-perfectionnement-Doctorant.docx" target="_blank" rel="noopener noreferrer">شبكة تقييم تربص التكوين المتقدم لطلبة الدكتوراه</a></li><li><a href="https://fs.univ-boumerdes.dz/2025-2026/mobilit%C3%A9%20a%20l%27%C3%A9trang%C3%A9/Grille-devaluation-Manifestation-scientifique%20%282%29.docx" target="_blank" rel="noopener noreferrer">شبكة تقييم التظاهرة العلمية</a></li></ul><p><a href="https://fs.univ-boumerdes.dz/17698-2/" target="_blank" rel="noopener noreferrer">المصدر الرسمي — برنامج التنقل الدولي 2026</a></p>`,
      en: `<p>We inform all eligible teachers, non-salaried doctoral students and administrative, technical and service (ATS) staff that the application platform for the 2026 international mobility programme is now open.</p><p>Applications must be submitted exclusively through the dedicated platform: <a href="https://docs.google.com/forms/d/e/1FAIpQLSclcHc6ZVKANimsyof2_q9UIXVlUUWNL5ES1_LkG-DA9zxiKQ/viewform?usp=header" target="_blank" rel="noopener noreferrer">2026 international mobility programme application form</a>.</p><p><strong>Important:</strong> use of the professional e-mail address (@univ-boumerdes.dz) is mandatory when submitting the application. Any application submitted from another address will be automatically rejected.</p><p><strong>Mobility types:</strong> candidates may apply for one of the following two mobility types: <strong>Internship</strong> or <strong>Scientific event</strong>. The final choice will be confirmed after publication of the ranking results. No change of destination will be granted, due to administrative and financial constraints.</p><p><strong>Mandatory activity report:</strong> every candidate must provide a teaching and scientific report covering the period defined according to their situation:</p><ul><li>Candidates who benefited from a mobility during 2025: the report must cover the period from 2 February 2025 to 28 February 2026.</li><li>Candidates who have not benefited from any mobility for at least three (03) years: the report must cover the period from 2 February 2023 to 28 February 2026.</li></ul><p>The evaluation grids are available for download on the Faculty website:</p><ul><li><a href="https://fs.univ-boumerdes.dz/2025-2026/mobilit%C3%A9%20a%20l%27%C3%A9trang%C3%A9/Grille-devaluation_2025-Template.doc" target="_blank" rel="noopener noreferrer">2025 evaluation grid — template</a></li><li><a href="https://fs.univ-boumerdes.dz/2025-2026/mobilit%C3%A9%20a%20l%27%C3%A9trang%C3%A9/Grille-devaluation-Sejour-Scien-Haut-Niveau-SSNH.docx" target="_blank" rel="noopener noreferrer">High-level scientific stay (SSNH) evaluation grid</a></li><li><a href="https://fs.univ-boumerdes.dz/2025-2026/mobilit%C3%A9%20a%20l%27%C3%A9trang%C3%A9/Grille-devaluation-Stage-de-perfectionnement-Doctorant.docx" target="_blank" rel="noopener noreferrer">Doctoral advanced training internship evaluation grid</a></li><li><a href="https://fs.univ-boumerdes.dz/2025-2026/mobilit%C3%A9%20a%20l%27%C3%A9trang%C3%A9/Grille-devaluation-Manifestation-scientifique%20%282%29.docx" target="_blank" rel="noopener noreferrer">Scientific event evaluation grid</a></li></ul><p><a href="https://fs.univ-boumerdes.dz/17698-2/" target="_blank" rel="noopener noreferrer">Official source — International Mobility Programme 2026</a></p>`,
    },
  },
  "proceeding-seminaire-nsbh": {
    title: {
      ar: "وقائع ندوة NSBH",
      en: "NSBH Seminar Proceedings",
    },
    summary: {
      ar: "وثيقة وقائع ندوة NSBH متاحة للتحميل.",
      en: "The NSBH Seminar Proceedings document is available for download.",
    },
    body: {
      ar: `<p><a href="https://fs.univ-boumerdes.dz/2025-2026/S%C3%A9minaires/Final%20Proceeding%20with%20LAB-1.pdf" target="_blank" rel="noopener noreferrer">تحميل الوثيقة — وقائع ندوة NSBH (PDF)</a></p><p><a href="https://fs.univ-boumerdes.dz/18018-2/" target="_blank" rel="noopener noreferrer">المصدر الرسمي — وقائع ندوة NSBH</a></p>`,
      en: `<p><a href="https://fs.univ-boumerdes.dz/2025-2026/S%C3%A9minaires/Final%20Proceeding%20with%20LAB-1.pdf" target="_blank" rel="noopener noreferrer">Download the document — NSBH Seminar Proceedings (PDF)</a></p><p><a href="https://fs.univ-boumerdes.dz/18018-2/" target="_blank" rel="noopener noreferrer">Official source — NSBH Seminar Proceedings</a></p>`,
    },
  },
  "planning-des-examens-des-dettes-sm-snv-ds-math-info": {
    title: {
      ar: "رزنامة امتحانات الديون: SM/SNV/DS/MATH/INFO",
      en: "Resit exam schedule: SM/SNV/DS/MATH/INFO",
    },
    summary: {
      ar: "نشرت كلية العلوم رزنامة امتحانات الديون للشُعب SM/SNV/DS/MATH/INFO.",
      en: "The resit exam schedule for SM/SNV/DS/MATH/INFO has been published by the Faculty of Sciences.",
    },
    body: {
      ar: `<p>نشرت كلية العلوم رزنامة امتحانات الديون للشُعب SM/SNV/DS/MATH/INFO.</p><p><a href="https://fs.univ-boumerdes.dz/elementor-18444/" target="_blank" rel="noopener noreferrer">المصدر الرسمي — رزنامة امتحانات الديون: SM/SNV/DS/MATH/INFO</a></p>`,
      en: `<p>The resit exam schedule for SM/SNV/DS/MATH/INFO has been published by the Faculty of Sciences.</p><p><a href="https://fs.univ-boumerdes.dz/elementor-18444/" target="_blank" rel="noopener noreferrer">Official source — Resit exam schedule: SM/SNV/DS/MATH/INFO</a></p>`,
    },
  },
  "avis-aux-ats-de-la-faculte-des-sciences": {
    title: {
      ar: "إعلان إلى أعوان المصالح الإدارية والتقنية والخدماتية (ATS) بكلية العلوم",
      en: "Notice to ATS staff of the Faculty of Sciences",
    },
    summary: {
      ar: "في إطار التقييم الذاتي المؤسسي لجامعة بومرداس، يُدعى أعوان المصالح الإدارية والتقنية والخدماتية إلى الإجابة عن الاستبيان المخصص لهم.",
      en: "As part of the institutional self-evaluation of the University of Boumerdès, administrative, technical and service staff are invited to complete the questionnaire intended for them.",
    },
    body: {
      ar: `<p>في إطار التقييم الذاتي المؤسسي لجامعة بومرداس، ووفقًا للمرجعية الوطنية لضمان الجودة، ندعو جميع أعوان المصالح الإدارية والتقنية والخدماتية إلى المشاركة في هذا الاستبيان الخاص بالكلية.</p><p><strong>استبيان أعوان ATS:</strong> <a href="https://docs.google.com/forms/d/1iuUKDJaAWxfjZ1WvSyg9rVBACvBOEYrY1nAFCDHAITI/preview" target="_blank" rel="noopener noreferrer">ملء الاستمارة</a></p><p><a href="https://fs.univ-boumerdes.dz/%F0%9D%97%94%F0%9D%98%83%F0%9D%97%B6%F0%9D%98%80-%F0%9D%97%AE%F0%9D%98%82%F0%9D%98%85-ats-%F0%9D%97%B1%F0%9D%97%B2-%F0%9D%97%B9%F0%9D%97%AE-%F0%9D%97%B3%F0%9D%97%AE-%F0%9D%97%B0%F0%9D%98%82%F0%9D%97%B9/" target="_blank" rel="noopener noreferrer">المصدر الرسمي — إعلان إلى أعوان ATS بكلية العلوم</a></p>`,
      en: `<p>As part of the institutional self-evaluation of the University of Boumerdès, and in accordance with the national quality assurance framework, we invite all administrative, technical and service staff to take part in this Faculty questionnaire.</p><p><strong>Questionnaire for ATS staff:</strong> <a href="https://docs.google.com/forms/d/1iuUKDJaAWxfjZ1WvSyg9rVBACvBOEYrY1nAFCDHAITI/preview" target="_blank" rel="noopener noreferrer">fill in the form</a></p><p><a href="https://fs.univ-boumerdes.dz/%F0%9D%97%94%F0%9D%98%83%F0%9D%97%B6%F0%9D%98%80-%F0%9D%97%AE%F0%9D%98%82%F0%9D%98%85-ats-%F0%9D%97%B1%F0%9D%97%B2-%F0%9D%97%B9%F0%9D%97%AE-%F0%9D%97%B3%F0%9D%97%AE-%F0%9D%97%B0%F0%9D%98%82%F0%9D%97%B9/" target="_blank" rel="noopener noreferrer">Official source — Notice to ATS staff of the Faculty of Sciences</a></p>`,
    },
  },
  "avis-aux-enseignants-de-la-faculte-des-sciences": {
    title: {
      ar: "إعلان إلى أساتذة كلية العلوم",
      en: "Notice to teaching staff of the Faculty of Sciences",
    },
    summary: {
      ar: "في إطار التقييم الذاتي المؤسسي لجامعة بومرداس، يُدعى أساتذة الكلية إلى ملء الاستمارة المخصصة لهم.",
      en: "As part of the institutional self-evaluation of the University of Boumerdès, the Faculty's teachers are invited to complete the form intended for them.",
    },
    body: {
      ar: `<p>في إطار التقييم الذاتي المؤسسي لجامعة بومرداس، ووفقًا للمرجعية الوطنية لضمان الجودة، ندعو جميع أساتذة الكلية إلى ملء الاستمارة.</p><p><strong>استبيان الأساتذة:</strong> <a href="https://docs.google.com/forms/u/0/d/1-Rrxen834ETxKUlgESv3xoseXdESQ28PATyMd4tIWzA/preview" target="_blank" rel="noopener noreferrer">ملء الاستمارة</a></p><p><a href="https://fs.univ-boumerdes.dz/%F0%9D%97%94%F0%9D%98%83%F0%9D%97%B6%F0%9D%98%80-%F0%9D%97%AE%F0%9D%98%82%F0%9D%98%85-%F0%9D%97%98%F0%9D%97%BB%F0%9D%98%80%F0%9D%97%B2%F0%9D%97%B6%F0%9D%97%B4%F0%9D%97%BB%F0%9D%97%AE%F0%9D%97%BB/" target="_blank" rel="noopener noreferrer">المصدر الرسمي — إعلان إلى أساتذة كلية العلوم</a></p>`,
      en: `<p>As part of the institutional self-evaluation of the University of Boumerdès, and in accordance with the national quality assurance framework, we invite all teaching staff of the Faculty to complete the form.</p><p><strong>Questionnaire for teaching staff:</strong> <a href="https://docs.google.com/forms/u/0/d/1-Rrxen834ETxKUlgESv3xoseXdESQ28PATyMd4tIWzA/preview" target="_blank" rel="noopener noreferrer">fill in the form</a></p><p><a href="https://fs.univ-boumerdes.dz/%F0%9D%97%94%F0%9D%98%83%F0%9D%97%B6%F0%9D%98%80-%F0%9D%97%AE%F0%9D%98%82%F0%9D%98%85-%F0%9D%97%98%F0%9D%97%BB%F0%9D%98%80%F0%9D%97%B2%F0%9D%97%B6%F0%9D%97%B4%F0%9D%97%BB%F0%9D%97%AE%F0%9D%97%BB/" target="_blank" rel="noopener noreferrer">Official source — Notice to teaching staff of the Faculty of Sciences</a></p>`,
    },
  },
  "avis-aux-etudiants-de-la-faculte-des-sciences": {
    title: {
      ar: "إعلان إلى طلبة كلية العلوم",
      en: "Notice to students of the Faculty of Sciences",
    },
    summary: {
      ar: "في إطار التقييم الذاتي المؤسسي لجامعة بومرداس، يُدعى الطلبة الجزائريون والدوليون إلى ملء الاستمارة المخصصة لهم.",
      en: "As part of the institutional self-evaluation of the University of Boumerdès, Algerian and international students are invited to complete the form intended for them.",
    },
    body: {
      ar: `<p>في إطار التقييم الذاتي المؤسسي لجامعة بومرداس، ووفقًا للمرجعية الوطنية لضمان الجودة، ندعو جميع طلبة الكلية إلى ملء الاستمارة.</p><p><strong>استبيان الطلبة الجزائريين والدوليين:</strong> <a href="https://docs.google.com/forms/d/1fa3JlzlmhN2xdKcvafub1_U7T7Fxj6-vhJ3fLy8eDo8/preview" target="_blank" rel="noopener noreferrer">ملء الاستمارة</a></p><p><a href="https://fs.univ-boumerdes.dz/%F0%9D%97%94%F0%9D%98%83%F0%9D%97%B6%F0%9D%98%80-%F0%9D%97%AE%F0%9D%98%82%F0%9D%98%85-%F0%9D%97%B2%F0%9D%98%81%F0%9D%98%82%F0%9D%97%B1%F0%9D%97%B6%F0%9D%97%AE%F0%9D%97%BB%F0%9D%98%81%F0%9D%98%80/" target="_blank" rel="noopener noreferrer">المصدر الرسمي — إعلان إلى طلبة كلية العلوم</a></p>`,
      en: `<p>As part of the institutional self-evaluation of the University of Boumerdès, and in accordance with the national quality assurance framework, we invite all students of the Faculty to complete the form.</p><p><strong>Questionnaire for Algerian and international students:</strong> <a href="https://docs.google.com/forms/d/1fa3JlzlmhN2xdKcvafub1_U7T7Fxj6-vhJ3fLy8eDo8/preview" target="_blank" rel="noopener noreferrer">fill in the form</a></p><p><a href="https://fs.univ-boumerdes.dz/%F0%9D%97%94%F0%9D%98%83%F0%9D%97%B6%F0%9D%98%80-%F0%9D%97%AE%F0%9D%98%82%F0%9D%98%85-%F0%9D%97%B2%F0%9D%98%81%F0%9D%98%82%F0%9D%97%B1%F0%9D%97%B6%F0%9D%97%AE%F0%9D%97%BB%F0%9D%98%81%F0%9D%98%80/" target="_blank" rel="noopener noreferrer">Official source — Notice to students of the Faculty of Sciences</a></p>`,
    },
  },
  "3rd-national-conference-on-applications-of-artificial-intelligence": {
    title: {
      ar: "الطبعة الثالثة للمؤتمر الوطني حول تطبيقات الذكاء الاصطناعي / 15–16 أفريل 2026",
      en: "The 3rd Edition of National Conference on Applications of Artificial Intelligence / 15–16 April 2026",
    },
    summary: {
      ar: "أُعلن عن الطبعة الثالثة للمؤتمر الوطني حول تطبيقات الذكاء الاصطناعي يومي 15 و16 أفريل 2026 بجامعة محمد بوغرة ببومرداس.",
      en: "The 3rd edition of the national conference on applications of artificial intelligence is announced for 15 and 16 April 2026 at the University M'Hamed Bougara of Boumerdès.",
    },
    body: {
      ar: `<p>ستُعقد الطبعة الثالثة للمؤتمر الوطني حول تطبيقات الذكاء الاصطناعي يومي 15–16 أفريل 2026 بجامعة محمد بوغرة ببومرداس، الجزائر. ويهدف الحدث إلى جمع الباحثين وطلبة الدكتوراه لعرض حلول الذكاء الاصطناعي التي تعالج التحديات المجتمعية في مجالات الصحة والزراعة والطاقة والتنمية الحضرية والمالية والتجارة الإلكترونية وأمن المعلومات. ومن خلال تشجيع الحوار بين التخصصات، يسعى المؤتمر إلى تعزيز التطبيقات المبتكرة التي تحسّن جودة الحياة. والدعوة موجهة للمشاركين للمساهمة في النهوض بالمجتمع المدعوم بالذكاء الاصطناعي.</p><p><strong>محاور المؤتمر</strong><br>تشمل على سبيل المثال لا الحصر:</p><ul><li>تطبيقات الذكاء الاصطناعي في التنمية المستدامة والمجتمع</li><li>الذكاء الاصطناعي للأنظمة الذكية وإنترنت الأشياء والأمن السيبراني</li><li>أسس الذكاء الاصطناعي وأنظمة التعلم</li><li>الأنظمة المستقلة والروبوتات والوكلاء الأذكياء</li><li>معالجة اللغات الطبيعية والذكاء الاصطناعي التوليدي</li><li>الرؤية والوسائط المتعددة والإدراك الذكي</li></ul><p><strong>رسوم التسجيل:</strong> 3000 دج (للطلبة)، وتشمل رسوم النشر والمشاركة في البرنامج العلمي والغداء (يوم واحد) وفترات الاستراحة وشهادة المشاركة.</p><p><strong>مواعيد مهمة</strong></p><ul><li>10 مارس 2026: تقديم الأوراق</li><li>01 أفريل 2026: إشعار قبول الأوراق</li><li>10 أفريل 2026: النسخة النهائية</li><li>16–17 أفريل 2026: تاريخ المؤتمر</li></ul><p><a href="https://fs.univ-boumerdes.dz/elementor-18489/" target="_blank" rel="noopener noreferrer">المصدر الرسمي — الطبعة الثالثة للمؤتمر الوطني حول تطبيقات الذكاء الاصطناعي</a></p>`,
      en: `<p>The third edition of the national conference on Applications of Artificial Intelligence will be held on April 15–16, 2026, at the University M’Hamed BOUGARA Boumerdes, Algeria. The event aims to bring together researchers and PhD students to present AI solutions addressing societal challenges in healthcare, agriculture, energy, urban development, finance, e-commerce, and information security. By fostering interdisciplinary dialogue, the conference seeks to promote innovative applications that enhance quality of life. Participants are invited to contribute to AI-driven societal advancement.</p><p><strong>Scope of Topics</strong><br>Including but not limited to:</p><ul><li>AI Applications for Sustainable Development and Society</li><li>AI for Smart Systems, IoT, and Cybersecurity</li><li>AI Foundations and Learning Systems</li><li>Autonomous Systems, Robotics, and Intelligent Agents</li><li>Natural Language Processing and Generative AI</li><li>Vision, Multimedia, and Intelligent Perception</li></ul><p><strong>Registration fee:</strong> 3000 DA (For students), including publication fees, participation in the technical program, lunch (1 day), coffee breaks, and participation certificate.</p><p><strong>Important Dates</strong></p><ul><li>10th March, 2026: Paper Submission</li><li>01th April, 2026: Paper acceptance notification</li><li>10th April, 2026: Camera Ready</li><li>16–17 April, 2026: Conference Dates</li></ul><p><a href="https://fs.univ-boumerdes.dz/elementor-18489/" target="_blank" rel="noopener noreferrer">Official source — The 3rd Edition of National Conference on Applications of Artificial Intelligence</a></p>`,
    },
  },
};

const faqs = [
  {
    question: { ar: "أين يقع مقر كلية العلوم؟", en: "Where is the Faculty of Sciences located?" },
    answer: {
      ar: "تقع كلية العلوم ببومرداس: QF2C+W7H، بومرداس (الإحداثيات: 36.752325، 3.470738).",
      en: "The Faculty of Sciences is located in Boumerdès: QF2C+W7H, Boumerdès (coordinates: 36.752325, 3.470738).",
    },
  },
  {
    question: {
      ar: "ما هي أوقات عمل كلية العلوم؟",
      en: "What are the opening hours of the Faculty of Sciences?",
    },
    answer: {
      ar: "كلية العلوم مفتوحة من السبت إلى الخميس، من 08:00 إلى 18:00.",
      en: "The Faculty of Sciences is open Saturday to Thursday, from 08:00 to 18:00.",
    },
  },
  {
    question: {
      ar: "كيف يمكن الاتصال بكلية العلوم؟",
      en: "How can I contact the Faculty of Sciences?",
    },
    answer: {
      ar: "رقم الهاتف والفاكس لكلية العلوم هو 024799005.",
      en: "The Faculty of Sciences telephone and fax number is 024799005.",
    },
  },
  {
    question: {
      ar: "من هو عميد كلية العلوم؟",
      en: "Who is the Dean of the Faculty of Sciences?",
    },
    answer: {
      ar: "عميد كلية العلوم هو الأستاذ عبد الحكيم داوي.",
      en: "The Dean of the Faculty of Sciences is Professor Abdelhakim DAOUI.",
    },
  },
  {
    question: {
      ar: "كم عدد الأقسام في كلية العلوم؟",
      en: "How many departments does the Faculty of Sciences have?",
    },
    answer: {
      ar: "تضم كلية العلوم ثمانية أقسام: الإعلام الآلي، الرياضيات، الجذع المشترك، الفيزياء، الكيمياء، علوم الأحياء، العلوم الزراعية وSTAPS.",
      en: "The Faculty of Sciences has eight departments: Computer Science, Mathematics, Common Core, Physics, Chemistry, Biology, Agronomy and STAPS.",
    },
  },
  {
    question: {
      ar: "ما هي التكوينات المقترحة في كلية العلوم؟",
      en: "What programmes are offered at the Faculty of Sciences?",
    },
    answer: {
      ar: "تقدم كلية العلوم تكوينات نظام ل.م.د (ليسانس وماستر) في أقسامها. العروض التكوينية الرسمية منشورة على موقع الكلية: https://fs.univ-boumerdes.dz/offres-de-formations-de-la-fs/.",
      en: "The Faculty of Sciences offers LMD programmes (licence and master) in its departments. The official programme offerings are published on the Faculty website: https://fs.univ-boumerdes.dz/offres-de-formations-de-la-fs/.",
    },
  },
  {
    question: {
      ar: "متى تأسست كلية العلوم؟",
      en: "When was the Faculty of Sciences founded?",
    },
    answer: {
      ar: "تأسست كلية العلوم سنة 1998 بموجب المرسوم رقم 98-189 المؤرخ في 2 جوان 1998.",
      en: "The Faculty of Sciences was founded in 1998 by Decree No. 98-189 of 2 June 1998.",
    },
  },
  {
    question: {
      ar: "كيف يمكن الوصول إلى الدروس عبر الإنترنت والجداول الزمنية؟",
      en: "How can I access online courses and timetables?",
    },
    answer: {
      ar: "الدروس عبر الإنترنت متاحة على https://elearning.univ-boumerdes.dz/ والجداول الزمنية على https://fs.univ-boumerdes.dz/2026-2027/EDT/index.html.",
      en: "Online courses are available at https://elearning.univ-boumerdes.dz/ and timetables at https://fs.univ-boumerdes.dz/2026-2027/EDT/index.html.",
    },
  },
  {
    question: {
      ar: "أين يمكن العثور على قائمة مخابر البحث؟",
      en: "Where can I find the list of research laboratories?",
    },
    answer: {
      ar: "قائمة مخابر البحث متاحة على الموقع الرسمي للكلية: https://fs.univ-boumerdes.dz/laboratoires-de-recherches/.",
      en: "The list of research laboratories is available on the official Faculty website: https://fs.univ-boumerdes.dz/laboratoires-de-recherches/.",
    },
  },
];

const questions = [
  {
    text: {
      ar: "ما هو المجال العلمي الذي يجذبك أكثر؟",
      en: "Which scientific field attracts you most?",
    },
    options: [
      {
        ar: "الإعلام الآلي — هندسة نظم المعلومات والبرمجيات، الأنظمة الإعلامية، تطوير الويب والتصميم الإعلامي",
        en: "Computer Science — Information Systems and Software Engineering, Computer Systems, Web Development and Computer Graphics",
      },
      {
        ar: "الرياضيات — الرياضيات، الرياضيات التطبيقية، علم البيانات",
        en: "Mathematics — Mathematics, Applied Mathematics, Data Science",
      },
      {
        ar: "الفيزياء — فيزياء المواد، فيزياء الإشعاع، الفيزياء الطاقوية، الفيزياء الأساسية",
        en: "Physics — Materials Physics, Radiation Physics, Energy Physics, Fundamental Physics",
      },
      {
        ar: "الكيمياء — كيمياء المواد، الكيمياء العضوية، الكيمياء التحليلية",
        en: "Chemistry — Materials Chemistry, Organic Chemistry, Analytical Chemistry",
      },
      {
        ar: "علوم الأحياء — التكنولوجيا الحيوية، علوم الأغذية، العلوم البيولوجية، الإيكولوجيا والبيئة",
        en: "Biology — Biotechnology, Food Sciences, Biological Sciences, Ecology and Environment",
      },
      {
        ar: "العلوم الزراعية — حماية النباتات، الإنتاج النباتي، الإنتاج الحيواني",
        en: "Agronomy — Plant Protection, Plant Production, Animal Production",
      },
      {
        ar: "STAPS — التربية والتحكم الحركي، التدريب الرياضي التنافسي",
        en: "STAPS — Education and Motor Skills, Competitive Sports Training",
      },
      {
        ar: "الجذع المشترك — الجذع المشترك SM، الجذع المشترك SNV، الجذع المشترك ST",
        en: "Common Core — Common Core SM, Common Core SNV, Common Core ST",
      },
    ],
  },
  {
    text: {
      ar: "أي بيئة عمل تناسبك أكثر؟",
      en: "Which work environment suits you best?",
    },
    options: [
      {
        ar: "تصميم البرمجيات وأنظمة المعلومات",
        en: "Designing software and information systems",
      },
      {
        ar: "نمذجة وتحليل البيانات العلمية",
        en: "Modelling and analysing scientific data",
      },
      {
        ar: "إجراء تجارب فيزيائية",
        en: "Carrying out physics experiments",
      },
      {
        ar: "العمل في مخبر للكيمياء",
        en: "Working in a chemistry laboratory",
      },
      {
        ar: "دراسة الكائنات الحية: التكنولوجيا الحيوية، الكيمياء الحيوية، علم الوراثة",
        en: "Studying living organisms: biotechnology, biochemistry, genetics",
      },
      {
        ar: "العمل على الإنتاج النباتي والحيواني",
        en: "Working on plant and animal production",
      },
      {
        ar: "تأطير الأنشطة البدنية والرياضية",
        en: "Supervising physical and sports activities",
      },
      {
        ar: "اتباع جذع مشترك في العلوم (SM أو SNV أو ST)",
        en: "Following a common science core (SM, SNV or ST)",
      },
    ],
  },
  {
    text: {
      ar: "أي تكوين ليسانس يهمك أكثر؟",
      en: "Which licence programme interests you most?",
    },
    options: [
      {
        ar: "ليسانس في الإعلام الآلي — هندسة نظم المعلومات والبرمجيات، الأنظمة الإعلامية، تطوير الويب والتصميم الإعلامي",
        en: "Licence in Computer Science — Information Systems and Software Engineering, Computer Systems, Web Development and Computer Graphics",
      },
      {
        ar: "ليسانس في الرياضيات — الرياضيات، الرياضيات التطبيقية، علم البيانات",
        en: "Licence in Mathematics — Mathematics, Applied Mathematics, Data Science",
      },
      {
        ar: "ليسانس في الفيزياء — فيزياء المواد، فيزياء الإشعاع، الفيزياء الطاقوية، الفيزياء الأساسية",
        en: "Licence in Physics — Materials Physics, Radiation Physics, Energy Physics, Fundamental Physics",
      },
      {
        ar: "ليسانس في الكيمياء — كيمياء المواد، الكيمياء العضوية، الكيمياء التحليلية",
        en: "Licence in Chemistry — Materials Chemistry, Organic Chemistry, Analytical Chemistry",
      },
      {
        ar: "ليسانس في علوم الأحياء — التكنولوجيا الحيوية، علوم الأغذية، العلوم البيولوجية، الإيكولوجيا والبيئة",
        en: "Licence in Biology — Biotechnology, Food Sciences, Biological Sciences, Ecology and Environment",
      },
      {
        ar: "ليسانس في العلوم الزراعية — حماية النباتات، الإنتاج النباتي، الإنتاج الحيواني",
        en: "Licence in Agronomy — Plant Protection, Plant Production, Animal Production",
      },
      {
        ar: "ليسانس في STAPS — التربية والتحكم الحركي، التدريب الرياضي التنافسي",
        en: "Licence in STAPS — Education and Motor Skills, Competitive Sports Training",
      },
      {
        ar: "الجذع المشترك — الجذع المشترك SM، الجذع المشترك SNV، الجذع المشترك ST",
        en: "Common Core — Common Core SM, Common Core SNV, Common Core ST",
      },
    ],
  },
  {
    text: {
      ar: "أي ماستر يهمك أكثر؟",
      en: "Which master's programme interests you most?",
    },
    options: [
      {
        ar: "ماستر في الإعلام الآلي — هندسة البرمجيات ومعالجة المعلومات، أنظمة المعلومات الموزعة، تكنولوجيا المعلومات، الذكاء الاصطناعي التطبيقي (I2A)",
        en: "Master's in Computer Science — Software Engineering and Information Processing, Distributed Information Systems, Information Technology, Applied Artificial Intelligence (I2A)",
      },
      {
        ar: "ماستر في الرياضيات — التحليل الرياضي، الرياضيات المالية، النمذجة العشوائية والإحصائية، بحوث العمليات: التحسين والإدارة الاستراتيجية، التشفير والأمن السيبراني، علم البيانات",
        en: "Master's in Mathematics — Mathematical Analysis, Financial Mathematics, Stochastic and Statistical Modelling, Operations Research: Optimization and Strategic Management, Cryptography and Cybersecurity, Data Science",
      },
      {
        ar: "ماستر في الفيزياء — فيزياء المواد، الفيزياء الطاقوية والطاقات المتجددة، الفيزياء الطبية، فيزياء الإشعاع",
        en: "Master's in Physics — Materials Physics, Energy Physics and Renewable Energies, Medical Physics, Radiation Physics",
      },
      {
        ar: "ماستر في الكيمياء — كيمياء المواد، الكيمياء الصيدلانية، كيمياء البيئة، الكيمياء التحليلية، الكيمياء العضوية",
        en: "Master's in Chemistry — Materials Chemistry, Pharmaceutical Chemistry, Environmental Chemistry, Analytical Chemistry, Organic Chemistry",
      },
      {
        ar: "ماستر في علوم الأحياء — التكنولوجيا الحيوية وعلم الأمراض الجزيئي، التكنولوجيا الحيوية الميكروبية، التكنولوجيا الحيوية النباتية، التغذية وعلوم الأغذية، الكيمياء الحيوية التطبيقية، بيولوجيا التجمعات والكائنات الحية، علم الوراثة، فسيولوجيا الخلية والفيزيولوجيا المرضية، البيولوجيا الجزيئية والخلوية، التنوع البيولوجي والبيئة، الإيكولوجيا والميكروبيولوجيا",
        en: "Master's in Biology — Biotechnology and Molecular Pathology, Microbial Biotechnology, Plant Biotechnology, Nutrition and Food Sciences, Applied Biochemistry, Population and Organism Biology, Genetics, Cell Physiology and Pathophysiology, Molecular and Cellular Biology, Biodiversity and Environment, Ecology and Microbiology",
      },
      {
        ar: "ماستر في العلوم الزراعية — المبيدات النباتية وحماية النباتات، الإنتاج والتغذية الحيوانية، الإنتاج النباتي، علم أمراض النبات",
        en: "Master's in Agronomy — Phytopharmacy and Plant Protection, Animal Production and Nutrition, Plant Production, Plant Pathology",
      },
      {
        ar: "ماستر في STAPS — النشاط البدني والرياضي المدرسي، التدريب الرياضي النخبوي",
        en: "Master's in STAPS — School Physical and Sports Activity, Elite Sports Training",
      },
      {
        ar: "لا شيء حاليًا — أرغب أولًا في متابعة الجذع المشترك",
        en: "None for now — I would first like to follow the Common Core",
      },
    ],
  },
];

const figures = {
  "Spécialités": { ar: "التخصصات", en: "Specialities" },
  "Étudiants (2025)": { ar: "الطلبة (2025)", en: "Students (2025)" },
  "Enseignants": { ar: "الأساتذة", en: "Teaching staff" },
  "Diplômes délivrés": { ar: "الشهادات المُسلَّمة", en: "Degrees awarded" },
  "Doctorants": { ar: "طلبة الدكتوراه", en: "Doctoral students" },
};

const faculty = {
  name: { ar: "كلية العلوم", en: "Faculty of Sciences" },
  presentation: {
    ar: "تقدم كلية العلوم بجامعة محمد بوغرة ببومرداس تكوينات نظام ل.م.د (ليسانس وماستر) عبر سبعة أقسام علمية وجذع مشترك، إضافة إلى ستة مخابر للبحث.",
    en: "The Faculty of Sciences of the University M'Hamed Bougara of Boumerdès offers LMD programmes (licence and master) across seven disciplinary departments and a common core, as well as six research laboratories.",
  },
  deanMessage: {
    ar: [
      "ندرك أن الجيل الجديد، الموصوف بأنه «جيل رقمي»، يستخدم التكنولوجيا الرقمية في كل مكان من حياته اليومية وفي جميع مناحي حياته. لا يمكننا منعهم أو تثبيطهم، بل يجب علينا التكيّف معهم لدفعهم نحو أن يكونوا قاطرة تنمية البلاد.",
      "يُعدّ التعليم باستخدام الوسائل الرقمية رافعةً للتحفيز وتحسين التعلّم أثبتها الباحثون، وعاملاً مهمًا جدًا يسهّل مواكبة هذا الجيل. ومنذ إنشائها، حقّقت كلية العلوم (FS) بجامعة بومرداس تقدمًا ملحوظًا في مجال التعليم وكذلك في مجال البحث العلمي.",
      "مهمتنا الأولى هي تقديم تكوين عالي الجودة لطلبتنا يمكّنهم من رفع التحديات التكنولوجية الحديثة التي سيواجهونها خلال مسيرتهم المهنية. ولتحقيق هذه المهمة، تقدم كلية العلوم مجموعة متنوعة من البرامج الأكاديمية والمهنية عبر (07+01) أقسام.",
      "إضافة إلى برامجها في الطور الأول، تلتزم كلية العلوم بتوفير تكوين دكتورال عالي الجودة في المجالات العلمية. كما نستضيف مخابر بحث متخصصة تركّز على مواضيع تكنولوجية مبتكرة.",
      "نحن فخورون للغاية بإنجازات جميع أساتذتنا وموظفينا وطلبتنا. وأودّ أن أعرب عن خالص امتناني لكل واحد منكم؛ فتفانيكم وخبرتكم وعملكم الدؤوب أساس نجاحنا. وأشكر بشكل خاص جميع الطلبة الذين اختاروا الانتماء إلى كليتنا؛ ففضولكم وحماسكم ورغبتكم في التعلم تدفعنا إلى مواصلة الابتكار وتقديم أفضل تجربة تعليمية ممكنة. نؤمن في كليتنا بأن جميع أعضاء الإدارة والأساتذة والموظفين والطلبة أسرة واحدة تجمعها الاحترام والودّ والعمل والصدق والتكامل والانسجام.",
      "لإيماننا بأن بناء الأجيال رسالة نبيلة وأن الطالب هو محور العملية التعليمية، فإننا لا نبذل أي جهد في دفع الطلبة نحو التميز والإبداع ليكونوا نجومًا ساطعة في سماء الجزائر. ومع زملائي، سنعمل ليس فقط على تحقيق التوازن بل أيضًا على بثّ الانسجام، فالأمر يتعلق بمستقبل طلبتنا.",
      "عميد كلية العلوم\nالأستاذ عبد الحكيم داوي",
    ].join("\n\n"),
    en: [
      "We are aware that the new generation, described as 'digital natives', uses digital technology everywhere in its daily life and in all areas of life. We cannot forbid or hold them back; we must adapt so as to encourage them to become the engine of the country's development.",
      "Teaching with digital tools is a lever for motivation and improved learning proven by researchers, and a very important factor that facilitates supporting this generation. Since its creation, the Faculty of Sciences (FS) of the University of Boumerdès has made remarkable progress both in teaching and in scientific research.",
      "Our primary mission is to provide our students with high-quality training that enables them to meet the modern technological challenges they will face during their careers. To fulfil this mission, the Faculty of Sciences offers a varied range of academic and professional programmes across (07+01) departments.",
      "In addition to its undergraduate programmes, the Faculty of Sciences is committed to providing high-quality doctoral training in the sciences. We also host specialised research laboratories focusing on innovative technological topics.",
      "We are extremely proud of the achievements of all our teaching staff, employees and students. I would like to express my sincere gratitude to each of you; your dedication, expertise and hard work are essential to our success. I especially thank all the students who chose to be part of our Faculty; your curiosity, enthusiasm and willingness to learn drive us to keep innovating and to offer the best possible educational experience. In our Faculty, we believe that all members of the administration, teaching staff, employees and students form one family united by respect, friendliness, work, sincerity, integration and harmony.",
      "Because we believe that building generations is a noble mission and that the student is at the heart of the educational process, we spare no effort to drive students towards excellence and creativity so that they become bright stars in Algeria's sky. Together with my colleagues, we will not only establish balance but also foster harmony, for the future of our students is at stake.",
      "The Dean of the Faculty of Sciences\nProfessor Abdelhakim DAOUI",
    ].join("\n\n"),
  },
  address: {
    ar: "QF2C+W7H، بومرداس",
    en: "QF2C+W7H, Boumerdès",
  },
};

module.exports = {
  mediaAlt,
  departmentNames,
  labs,
  programs,
  filieres,
  resources,
  news,
  faqs,
  questions,
  figures,
  faculty,
};
