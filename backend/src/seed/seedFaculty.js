const path = require("node:path");
const { connectDB, disconnectDB } = require("../config/db");
const Media = require("../models/Media");
const Department = require("../models/Department");
const Program = require("../models/Program");
const Career = require("../models/Career");
const Event = require("../models/Event");
const Resource = require("../models/Resource");
const Faq = require("../models/Faq");
const News = require("../models/News");
const Faculty = require("../models/Faculty");
const Question = require("../models/Question");
const { localized, ensureAdmin } = require("./utils");
const data = require("./facultyData");
const logger = require("../config/logger");

const DEMO_DEPARTMENT_SLUGS = ["department-1", "department-2", "department-3", "department-4", "department-5", "department-6"];
const DEMO_PROGRAM_SLUGS = [
  "demo-licence-1",
  "demo-licence-2",
  "demo-licence-3",
  "demo-licence-4",
  "demo-licence-5",
  "demo-licence-6",
  "demo-master-1",
  "demo-master-2",
  "demo-master-3",
  "demo-master-4",
  "demo-master-5",
  "demo-master-6",
];
const DEMO_EVENT_TITLES = [
  "Stand du département 1",
  "Stand du département 2",
  "Stand du département 3",
  "Stand du département 4",
  "Stand du département 5",
  "Stand du département 6",
  "Conférence d'orientation (démonstration)",
];

function slugify(value) {
  return String(value)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

function programSlug(level, title) {
  return `${level}-${slugify(title)}`;
}

function programTags(item) {
  const tags = new Set([item.department, item.level]);
  if (item.filiereTag) tags.add(slugify(item.filiereTag));
  if (item.national) tags.add("recrutement-national");
  tags.add(item.accreditation === "P" ? "autorise" : "accredite");
  return [...tags].map((tag) => tag.slice(0, 40));
}

function publishOnInsert(admin, { includePublishedAt = true } = {}) {
  return {
    ...(includePublishedAt ? { publishedAt: new Date() } : {}),
    review: {
      submittedAt: new Date(),
      reviewedBy: admin._id,
      comment: "Contenu officiel publié via le seed.",
    },
  };
}

async function upsertMedia(admin) {
  const mediaByUrl = new Map();
  for (const [url, meta] of Object.entries(data.MEDIA_META)) {
    const media = await Media.findOneAndUpdate(
      { url },
      {
        $set: {
          filename: path.basename(url),
          url,
          mime: meta.mime,
          size: meta.size,
          width: meta.width,
          height: meta.height,
          alt: localized(data.mediaAlt(url)),
          rights: data.mediaRights(url),
          uploadedBy: admin._id,
          path: `seed/official${url}`,
        },
      },
      { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
    );
    mediaByUrl.set(url, media);
  }
  return mediaByUrl;
}

async function upsertDepartments(admin, mediaByUrl) {
  const bySlug = new Map();
  for (const item of data.DEPARTMENTS) {
    const department = await Department.findOneAndUpdate(
      { slug: item.slug },
      {
        $set: {
          slug: item.slug,
          name: localized(item.name),
          // Official department pages contain no taglines, descriptions, domains,
          // skills, contacts or manager names → left empty (TODO).
          tagline: localized(""),
          description: localized(""),
          studyOrganization: localized(""),
          accentColor: item.accentColor,
          coverImage: mediaByUrl.get(item.coverImage)?._id || null,
          cardImage: mediaByUrl.get(item.cardImage)?._id || null,
          domains: [],
          skills: [],
          activities: item.labs.map((title) => ({
            type: "lab",
            title: localized(title),
            description: localized(""),
          })),
          contacts: { email: "", phone: "", location: "" },
          managerId: null,
          order: item.order,
          status: "published",
          updatedBy: admin._id,
        },
        $setOnInsert: {
          createdBy: admin._id,
          ...publishOnInsert(admin),
        },
      },
      { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
    );
    bySlug.set(item.slug, department);
  }
  return bySlug;
}

async function upsertPrograms(admin, departmentsBySlug) {
  const ids = [];
  for (const item of data.PROGRAMS) {
    const department = departmentsBySlug.get(item.department);
    if (!department) throw new Error(`Unknown seed department "${item.department}".`);
    const slug = programSlug(item.level, item.title.fr);
    const program = await Program.findOneAndUpdate(
      { slug },
      {
        $set: {
          slug,
          title: localized(item.title),
          // Official offer pages do not publish objectives, access conditions,
          // outlines, skills, careers or further studies → left empty (TODO).
          objectives: localized(""),
          accessConditions: localized(""),
          accessConditionsUpdatedAt: null,
          outline: localized(""),
          furtherStudies: localized(""),
          skills: [],
          department: department._id,
          level: item.level,
          duration: item.level === "master" ? { value: 2, unit: "years" } : { value: 3, unit: "years" },
          officialSourceUrl: department.offerUrl || data.DEPARTMENTS.find((d) => d.slug === item.department).offerUrl,
          careers: [],
          tags: programTags(item),
          status: "published",
          updatedBy: admin._id,
        },
        $setOnInsert: {
          createdBy: admin._id,
          ...publishOnInsert(admin),
        },
      },
      { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
    );
    ids.push(program._id);
  }
  return ids;
}

async function upsertFaculty(admin, mediaByUrl) {
  const fields = {
    name: data.FACULTY.name,
    presentation: data.FACULTY.presentation,
    deanMessage: data.FACULTY.deanMessage,
    // No official slogan or student-life statement was found → left empty (TODO).
    slogan: localized(""),
    studentLife: localized(""),
    logo: mediaByUrl.get(data.FACULTY.logoUrl)?._id || null,
    heroImage: mediaByUrl.get(data.FACULTY.heroImageUrl)?._id || null,
    buildingImage: mediaByUrl.get(data.FACULTY.buildingImageUrl)?._id || null,
    infrastructures: data.LABS.map((lab) => ({
      title: localized(lab.title),
      description: localized(""),
      image: null,
    })),
    contacts: {
      phone: data.FACULTY.contacts.phone,
      // No official faculty e-mail address was found → left empty (TODO).
      email: "",
      address: data.FACULTY.contacts.address,
    },
    access: {
      // Directions, transport and parking are not published officially → empty (TODO).
      directions: localized(""),
      transport: localized(""),
      parking: localized(""),
      mapUrl: data.FACULTY.access.mapUrl,
    },
    socialLinks: data.FACULTY.socialLinks,
    publicUrl: data.OFFICIAL_URL,
    updatedBy: admin._id,
  };
  return Faculty.findOneAndUpdate(
    {},
    {
      $set: fields,
      $setOnInsert: { createdBy: admin._id },
    },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
  );
}

async function upsertResources(admin, departmentsBySlug) {
  let count = 0;
  for (const item of data.RESOURCES) {
    const department = item.department ? departmentsBySlug.get(item.department) : null;
    await Resource.findOneAndUpdate(
      { "title.fr": item.title.fr, url: item.url },
      {
        $set: {
          title: localized(item.title),
          type: "link",
          file: null,
          url: item.url,
          department: department?._id || null,
          rights: {
            holder: data.MEDIA_RIGHTS.holder,
            license: data.MEDIA_RIGHTS.license,
            notes: "",
          },
          status: "published",
          updatedBy: admin._id,
        },
        $setOnInsert: {
          updatedDate: new Date(),
          createdBy: admin._id,
          ...publishOnInsert(admin),
        },
      },
      { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
    );
    count += 1;
  }
  return count;
}

async function upsertNews(admin, mediaByUrl) {
  let count = 0;
  for (const item of data.NEWS) {
    const publishedAt = new Date(`${item.publishDate}T00:00:00.000Z`);
    await News.findOneAndUpdate(
      { slug: item.slug },
      {
        $set: {
          slug: item.slug,
          title: localized(item.title),
          summary: localized(item.summary),
          body: localized(item.body),
          coverImage: mediaByUrl.get(item.coverImage)?._id || null,
          status: "published",
          publishedAt,
          updatedBy: admin._id,
        },
        $setOnInsert: {
          createdBy: admin._id,
          ...publishOnInsert(admin, { includePublishedAt: false }),
        },
      },
      { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
    );
    count += 1;
  }
  return count;
}

async function upsertFaqs(admin) {
  let count = 0;
  for (const [index, item] of data.FAQS.entries()) {
    await Faq.findOneAndUpdate(
      { "question.fr": item.question.fr },
      {
        $set: {
          question: localized(item.question),
          answer: localized(item.answer),
          category: item.category,
          order: index,
          status: "published",
          updatedBy: admin._id,
        },
        $setOnInsert: {
          createdBy: admin._id,
          ...publishOnInsert(admin),
        },
      },
      { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
    );
    count += 1;
  }
  return count;
}

async function upsertQuestions(admin, departmentsBySlug) {
  let count = 0;
  for (const [index, spec] of data.QUESTION_SPECS.entries()) {
    const options = spec.options.map((option) => ({
      label: localized(option.label),
      weights: Object.entries(option.weights || {}).map(([slug, points]) => {
        const department = departmentsBySlug.get(slug);
        if (!department) throw new Error(`Unknown questionnaire department "${slug}".`);
        return { department: department._id, tag: slug.slice(0, 60), points };
      }),
    }));
    await Question.findOneAndUpdate(
      { "text.fr": spec.text.fr },
      {
        $set: {
          text: localized(spec.text),
          type: spec.type,
          order: index,
          active: true,
          options,
        },
      },
      { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
    );
    count += 1;
  }
  return count;
}

async function archiveLegacyDemo(admin) {
  const archived = {
    status: "archived",
    updatedBy: admin._id,
  };
  const notArchived = { status: { $ne: "archived" } };

  const results = {};
  results.departments = await Department.updateMany(
    { slug: { $in: DEMO_DEPARTMENT_SLUGS }, ...notArchived },
    { $set: archived }
  );
  results.programs = await Program.updateMany(
    { slug: { $in: DEMO_PROGRAM_SLUGS }, ...notArchived },
    { $set: archived }
  );
  results.careers = await Career.updateMany(
    { "title.fr": { $regex: /^Métiers de démonstration/ }, ...notArchived },
    { $set: archived }
  );
  results.events = await Event.updateMany(
    {
      $or: [
        { "title.fr": { $in: DEMO_EVENT_TITLES } },
        { "title.fr": { $regex: /^Stand du département \d+$/ } },
      ],
      ...notArchived,
    },
    { $set: archived }
  );
  results.resources = await Resource.updateMany(
    { "title.fr": { $regex: /^Guide de démonstration/ }, ...notArchived },
    { $set: archived }
  );
  results.news = await News.updateMany(
    { slug: { $in: ["demo-news-1", "demo-news-2"] }, ...notArchived },
    { $set: archived }
  );
  results.faqs = await Faq.updateMany(
    { "answer.fr": { $regex: /\(contenu de démonstration\)/ }, ...notArchived },
    { $set: archived }
  );
  results.legacyQuestionsDeactivated = await Question.updateMany(
    { "text.fr": { $in: data.LEGACY_DEMO_QUESTIONS }, active: true },
    { $set: { active: false } }
  );

  return Object.fromEntries(
    Object.entries(results).map(([key, value]) => [key, value.modifiedCount ?? value.nModified ?? 0])
  );
}

async function run(options = {}) {
  const connect = options.connect !== false;
  const disconnect = options.disconnect !== false;
  if (connect) await connectDB();

  try {
    const { admin } = await ensureAdmin();
    const mediaByUrl = await upsertMedia(admin);
    const departmentsBySlug = await upsertDepartments(admin, mediaByUrl);
    const programIds = await upsertPrograms(admin, departmentsBySlug);
    await upsertFaculty(admin, mediaByUrl);
    const resourceCount = await upsertResources(admin, departmentsBySlug);
    const newsCount = await upsertNews(admin, mediaByUrl);
    const faqCount = await upsertFaqs(admin);
    const questionCount = await upsertQuestions(admin, departmentsBySlug);
    const archived = await archiveLegacyDemo(admin);

    const summary = {
      media: mediaByUrl.size,
      departments: departmentsBySlug.size,
      programs: programIds.length,
      resources: resourceCount,
      news: newsCount,
      faqs: faqCount,
      questions: questionCount,
      archived,
    };
    logger.info(summary, "Official Faculty of Sciences content seeded");
    return summary;
  } finally {
    if (disconnect) await disconnectDB();
  }
}

if (require.main === module) {
  run().catch(async (error) => {
    logger.error({ err: error }, "Official faculty seeding failed");
    await disconnectDB().catch(() => {});
    process.exit(1);
  });
}

module.exports = { run };
