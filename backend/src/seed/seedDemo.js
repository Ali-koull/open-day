const bcrypt = require("bcryptjs");
const env = require("../config/env");
const { connectDB, disconnectDB } = require("../config/db");
const Department = require("../models/Department");
const Program = require("../models/Program");
const Career = require("../models/Career");
const Event = require("../models/Event");
const Resource = require("../models/Resource");
const Faq = require("../models/Faq");
const News = require("../models/News");
const Faculty = require("../models/Faculty");
const Question = require("../models/Question");
const User = require("../models/User");
const { localized, ensureAdmin, randomPassword } = require("./utils");
const logger = require("../config/logger");

const PUBLISHED = (admin) => ({
  status: "published",
  publishedAt: new Date(),
  review: { submittedAt: new Date(), reviewedBy: admin._id, comment: "Contenu de démonstration." },
});

const TAGS = ["numerique", "mathematiques", "physique", "chimie", "biologie", "geosciences"];

async function upsert(Model, filter, data) {
  const existing = await Model.findOne(filter);
  if (existing) return existing;
  return Model.create(data);
}

async function run() {
  if (env.isProd && process.env.ALLOW_DEMO_SEED !== "true") {
    throw new Error("Refusing to seed demonstration content in production. Set ALLOW_DEMO_SEED=true to override.");
  }
  await connectDB();
  const { admin } = await ensureAdmin();
  const departments = await Department.find({
    slug: { $in: ["department-1", "department-2", "department-3", "department-4", "department-5", "department-6"] },
  }).sort("order");
  if (departments.length !== 6) throw new Error("Run npm run seed:departments first.");

  const managerPassword = process.env.DEMO_MANAGER_PASSWORD || randomPassword();
  const managerCredentials = [];
  for (const [index, department] of departments.entries()) {
    const email = `manager-${index + 1}@umbb.dz`;
    let manager = await User.findOne({ email });
    if (!manager) {
      manager = await User.create({
        name: `Responsable Département ${index + 1}`,
        email,
        passwordHash: await bcrypt.hash(managerPassword, 12),
        role: "manager",
        departmentId: department._id,
        active: true,
        createdBy: admin._id,
      });
      managerCredentials.push({ email, password: managerPassword });
    }
    department.tagline = localized(
      `Explorez les formations du département ${index + 1}`,
      `اكتشف تكوينات القسم ${index + 1}`,
      `Explore the programs of department ${index + 1}`
    );
    department.description = localized(
      "Contenu de démonstration à remplacer par les informations officielles du département."
    );
    department.studyOrganization = localized("Organisation des études à compléter avec les données officielles.");
    department.domains = [localized(`Domaine de démonstration ${index + 1}`)];
    department.skills = [localized("Compétence de démonstration")];
    department.activities = [
      {
        type: "lab",
        title: localized(`Laboratoire ${index + 1}`),
        description: localized("Activité de démonstration."),
      },
    ];
    department.contacts = {
      email: `department-${index + 1}@umbb.dz`,
      phone: "+213 21 00 00 00",
      location: `Bloc ${"ABCDEF"[index]}`,
    };
    department.managerId = manager._id;
    department.status = "published";
    department.publishedAt = department.publishedAt || new Date();
    department.review = PUBLISHED(admin).review;
    await department.save();
  }

  const facultyData = {
    name: localized("Faculté des Sciences — Démonstration", "كلية العلوم — عرض", "Faculty of Sciences — Demo"),
    presentation: localized("Contenu de démonstration du portail des Journées Portes Ouvertes."),
    deanMessage: localized("Message du doyen de démonstration."),
    slogan: localized("Sciences et avenir"),
    studentLife: localized("Vie étudiante de démonstration."),
    contacts: {
      phone: "+213 21 00 00 00",
      email: "contact@umbb.dz",
      address: localized("Campus universitaire, Alger, Algérie"),
    },
    access: {
      directions: localized("Accès par l'entrée principale du campus."),
      transport: localized("Bus et navettes universitaires."),
      parking: localized("Parking disponible à proximité."),
      mapUrl: "https://maps.example.com",
    },
    socialLinks: [{ platform: "facebook", url: "https://facebook.com/umbb" }],
    publicUrl: env.PUBLIC_PORTAL_URL,
  };
  const faculty = await Faculty.findOne();
  if (faculty) {
    Object.assign(faculty, facultyData);
    await faculty.save();
  } else {
    await Faculty.create({ ...facultyData, createdBy: admin._id });
  }

  const careers = [];
  for (const [index, department] of departments.entries()) {
    const career = await upsert(Career, { "title.fr": `Métiers de démonstration ${index + 1}` }, {
      title: localized(`Métiers de démonstration ${index + 1}`),
      sector: localized("Sciences et technologies"),
      description: localized("Débouchés professionnels de démonstration."),
      furtherStudies: localized("Poursuite d'études de démonstration."),
      departments: [department._id],
      createdBy: admin._id,
      ...PUBLISHED(admin),
    });
    careers.push(career);
  }

  const eventDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  for (const [index, department] of departments.entries()) {
    const suffix = index + 1;
    await upsert(Program, { slug: `demo-licence-${suffix}` }, {
      title: localized(`Licence de démonstration ${suffix}`),
      slug: `demo-licence-${suffix}`,
      department: department._id,
      level: "licence",
      duration: { value: 3, unit: "years" },
      objectives: localized("Objectifs de démonstration."),
      accessConditions: localized("Baccalauréat ou équivalent (données de démonstration)."),
      accessConditionsUpdatedAt: new Date(),
      officialSourceUrl: "https://www.umbb.dz",
      outline: localized("<p>Programme de démonstration.</p>"),
      furtherStudies: localized("Poursuite d'études de démonstration."),
      skills: [localized("Compétence de démonstration")],
      careers: [careers[index]._id],
      tags: ["demo", TAGS[index]],
      createdBy: admin._id,
      ...PUBLISHED(admin),
    });
    await upsert(Program, { slug: `demo-master-${suffix}` }, {
      title: localized(`Master de démonstration ${suffix}`),
      slug: `demo-master-${suffix}`,
      department: department._id,
      level: "master",
      duration: { value: 2, unit: "years" },
      objectives: localized("Objectifs de démonstration."),
      accessConditions: localized("Licence ou équivalent (données de démonstration)."),
      accessConditionsUpdatedAt: new Date(),
      officialSourceUrl: "https://www.umbb.dz",
      outline: localized("<p>Programme de démonstration.</p>"),
      furtherStudies: localized("Poursuite d'études de démonstration."),
      skills: [localized("Compétence de démonstration")],
      careers: [careers[index]._id],
      tags: ["demo", TAGS[index]],
      createdBy: admin._id,
      ...PUBLISHED(admin),
    });
    await upsert(Event, { "title.fr": `Stand du département ${suffix}` }, {
      title: localized(`Stand du département ${suffix}`),
      description: localized("Présentation des formations et échanges avec les enseignants."),
      type: "presentation",
      date: eventDate,
      startTime: "09:00",
      endTime: "17:00",
      location: localized("Campus — Bloc A"),
      stand: localized(`Stand ${"ABCDEF"[index]}`),
      department: department._id,
      createdBy: admin._id,
      ...PUBLISHED(admin),
    });
    await upsert(Resource, { "title.fr": `Guide de démonstration ${suffix}` }, {
      title: localized(`Guide de démonstration ${suffix}`),
      type: "link",
      url: "https://www.umbb.dz",
      department: department._id,
      rights: { holder: "Faculté des Sciences", license: "Usage interne", notes: "" },
      updatedDate: new Date(),
      createdBy: admin._id,
      ...PUBLISHED(admin),
    });
  }

  await upsert(Event, { "title.fr": "Conférence d'orientation (démonstration)" }, {
    title: localized("Conférence d'orientation (démonstration)"),
    description: localized("Présentation des filières et des débouchés."),
    type: "conference",
    date: eventDate,
    startTime: "10:00",
    endTime: "12:00",
    location: localized("Amphithéâtre principal"),
    featured: true,
    createdBy: admin._id,
    ...PUBLISHED(admin),
  });

  const faqs = [
    ["Comment s'inscrire ?", "Les inscriptions se font via la plateforme officielle.", "new_students"],
    ["Quels sont les prérequis ?", "Les conditions d'accès sont précisées sur chaque fiche de formation.", "orientation"],
    ["Les cours sont-ils en français ?", "Les langues d'enseignement varient selon les formations.", "parents"],
    ["Y a-t-il des places disponibles ?", "Les capacités sont indiquées dans le guide officiel.", "practical"],
    ["Comment contacter un département ?", "Utilisez l'adresse électronique indiquée sur la page du département.", "practical"],
    ["L'établissement est-il accessible ?", "Les informations d'accessibilité sont disponibles sur le site.", "parents"],
  ];
  for (const [index, [question, answer, category]] of faqs.entries()) {
    await upsert(Faq, { "question.fr": question }, {
      question: localized(question),
      answer: localized(`${answer} (contenu de démonstration)`),
      category,
      order: index,
      createdBy: admin._id,
      ...PUBLISHED(admin),
    });
  }

  const newsItems = [
    ["Ouverture des Journées Portes Ouvertes (démonstration)", "Le programme des Journées Portes Ouvertes est disponible."],
    ["Nouvelle ressource d'orientation (démonstration)", "Un guide d'orientation est mis à disposition."],
  ];
  for (const [index, [title, summary]] of newsItems.entries()) {
    await upsert(News, { slug: `demo-news-${index + 1}` }, {
      title: localized(title),
      slug: `demo-news-${index + 1}`,
      summary: localized(summary),
      body: localized(`<p>${summary}</p><p>Ce contenu est destiné à la démonstration.</p>`),
      createdBy: admin._id,
      ...PUBLISHED(admin),
    });
  }

  const questionSpecs = [
    {
      text: "Quel domaine vous attire le plus ?",
      options: [
        ["Informatique et numérique", 0],
        ["Mathématiques", 1],
        ["Physique", 2],
        ["Chimie", 3],
        ["Biologie", 4],
        ["Sciences de la Terre", 5],
      ],
    },
    {
      text: "Quel type d'activité préférez-vous ?",
      options: [
        ["Résoudre des problèmes abstraits", 1],
        ["Réaliser des expériences", 3],
        ["Modéliser des phénomènes", 2],
        ["Travailler sur le terrain", 5],
        ["Contribuer à la santé", 4],
      ],
    },
    {
      text: "Dans quel secteur souhaitez-vous travailler ?",
      options: [
        ["Numérique", 0],
        ["Énergie", 2],
        ["Environnement", 5],
        ["Santé", 4],
        ["Recherche", 1],
        ["Industrie chimique", 3],
      ],
    },
    {
      text: "Quelle compétence souhaitez-vous développer ?",
      options: [
        ["Programmation", 0],
        ["Analyse mathématique", 1],
        ["Mesures physiques", 2],
        ["Synthèse chimique", 3],
        ["Observation du vivant", 4],
        ["Cartographie", 5],
      ],
    },
  ];
  for (const [index, spec] of questionSpecs.entries()) {
    await upsert(Question, { "text.fr": spec.text }, {
      text: localized(spec.text),
      type: "single",
      order: index,
      active: true,
      options: spec.options.map(([label, departmentIndex]) => ({
        label: localized(label),
        weights: [
          { department: departments[departmentIndex]._id, tag: TAGS[departmentIndex], points: 3 },
        ],
      })),
    });
  }

  logger.info(
    { managers: managerCredentials, note: "Demonstration content seeded. Replace all demo records before production." },
    "Demo seed completed"
  );
  await disconnectDB();
}

run().catch(async (error) => {
  logger.error({ err: error }, "Demo seeding failed");
  await disconnectDB().catch(() => {});
  process.exit(1);
});
