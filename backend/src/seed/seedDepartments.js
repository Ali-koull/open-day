const { connectDB, disconnectDB } = require("../config/db");
const Department = require("../models/Department");
const { localized, ensureAdmin } = require("./utils");
const logger = require("../config/logger");

const DEPARTMENTS = [
  { slug: "department-1", name: localized("Département 1", "القسم 1", "Department 1"), accentColor: "#1D4ED8" },
  { slug: "department-2", name: localized("Département 2", "القسم 2", "Department 2"), accentColor: "#0F766E" },
  { slug: "department-3", name: localized("Département 3", "القسم 3", "Department 3"), accentColor: "#7C3AED" },
  { slug: "department-4", name: localized("Département 4", "القسم 4", "Department 4"), accentColor: "#B45309" },
  { slug: "department-5", name: localized("Département 5", "القسم 5", "Department 5"), accentColor: "#047857" },
  { slug: "department-6", name: localized("Département 6", "القسم 6", "Department 6"), accentColor: "#BE123C" },
];

async function run() {
  await connectDB();
  const { admin } = await ensureAdmin();
  const results = [];
  for (const [index, department] of DEPARTMENTS.entries()) {
    const result = await Department.updateOne(
      { slug: department.slug },
      {
        $setOnInsert: {
          ...department,
          tagline: localized("Découvrez le domaine", "اكتشف المجال", "Discover the field"),
          description: localized("Description à compléter par le responsable du département."),
          studyOrganization: localized(""),
          order: index + 1,
          status: "draft",
          createdBy: admin._id,
        },
      },
      { upsert: true }
    );
    results.push({ slug: department.slug, created: result.upsertedCount === 1 });
  }
  logger.info({ departments: results }, "Departments seeded (draft status)");
  await disconnectDB();
}

run().catch(async (error) => {
  logger.error({ err: error }, "Department seeding failed");
  await disconnectDB().catch(() => {});
  process.exit(1);
});
