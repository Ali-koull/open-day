const request = require("supertest");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");

const HEADER = { "X-Requested-With": "portal" };
let mongod;
let app;
let adminAgent;
let managerAgent;
let dept1;
let dept2;
let managerProgramId;
let question;
let eventId;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongod.getUri("portail_jpo_test");
  await mongoose.connect(process.env.MONGODB_URI, { runtimeAdapters: { os: require("node:os") } });
  app = require("../src/app");

  const Department = require("../src/models/Department");
  const Program = require("../src/models/Program");
  const Event = require("../src/models/Event");
  const Question = require("../src/models/Question");
  const User = require("../src/models/User");
  const Faculty = require("../src/models/Faculty");

  dept1 = await Department.create({
    name: { fr: "Département Test 1", ar: "", en: "Test Department 1" },
    slug: "department-test-1",
    accentColor: "#1D4ED8",
    order: 1,
    domains: [{ fr: "Informatique", en: "Computer science" }],
    skills: [{ fr: "Programmation", en: "Programming" }],
    status: "published",
    publishedAt: new Date(),
  });
  dept2 = await Department.create({
    name: { fr: "Département Test 2", en: "Test Department 2" },
    slug: "department-test-2",
    accentColor: "#0F766E",
    order: 2,
    status: "published",
    publishedAt: new Date(),
  });
  await Department.create({
    name: { fr: "Département Brouillon" },
    slug: "department-draft",
    accentColor: "#B45309",
    order: 3,
    status: "draft",
  });

  await Program.create({
    title: { fr: "Licence publiée" },
    slug: "licence-publiee",
    department: dept1._id,
    level: "licence",
    status: "published",
    publishedAt: new Date(),
    accessConditions: { fr: "Baccalauréat" },
    accessConditionsUpdatedAt: new Date(),
    officialSourceUrl: "https://example.test/program",
    tags: ["demo"],
  });
  await Program.create({
    title: { fr: "Licence brouillon" },
    slug: "licence-brouillon",
    department: dept1._id,
    level: "licence",
    status: "draft",
  });
  await Program.create({
    title: { fr: "Master publié" },
    slug: "master-publie",
    department: dept2._id,
    level: "master",
    status: "published",
    publishedAt: new Date(),
  });

  question = await Question.create({
    text: { fr: "Quel domaine ?" },
    type: "single",
    order: 0,
    active: true,
    options: [
      {
        label: { fr: "Informatique" },
        weights: [{ department: dept1._id, tag: "numerique", points: 3 }],
      },
      {
        label: { fr: "Biologie" },
        weights: [{ department: dept2._id, tag: "sante", points: 2 }],
      },
    ],
  });

  await Faculty.create({
    name: { fr: "Faculté de test" },
    presentation: { fr: "Présentation de test" },
  });

  const event = await Event.create({
    title: { fr: "Conférence de test" },
    location: { fr: "Amphithéâtre" },
    type: "conference",
    date: new Date(),
    startTime: "09:00",
    endTime: "10:00",
    status: "published",
    publishedAt: new Date(),
  });
  eventId = event._id;

  const hash = await bcrypt.hash("Password12345", 4);
  await User.create({ name: "Admin Test", email: "admin@test.dz", passwordHash: hash, role: "admin", active: true });
  await User.create({
    name: "Manager Test",
    email: "manager@test.dz",
    passwordHash: hash,
    role: "manager",
    departmentId: dept1._id,
    active: true,
  });

  adminAgent = request.agent(app);
  managerAgent = request.agent(app);
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
});

describe("API surface", () => {
  test("health check is public and reports the database", async () => {
    const res = await request(app).get("/api/v1/health");
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual({ status: "ok", db: "up" });
  });

  test("mutating requests require the portal header", async () => {
    const res = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: "admin@test.dz", password: "Password12345" });
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe("FORBIDDEN");
  });

  test("public lists only published content and localizes it", async () => {
    const departments = await request(app).get("/api/v1/departments?lang=en");
    expect(departments.status).toBe(200);
    expect(departments.body.data).toHaveLength(2);
    expect(departments.body.data[0].name).toBe("Test Department 1");
    expect(departments.body.data[0].domains).toEqual(["Computer science"]);
    expect(departments.body.data[0].skills).toEqual(["Programming"]);
    expect(departments.headers["cache-control"]).toContain("max-age=60");

    const programs = await request(app).get("/api/v1/programs");
    expect(programs.status).toBe(200);
    expect(programs.body.data).toHaveLength(2);

    const faculty = await request(app).get("/api/v1/faculty");
    expect(faculty.status).toBe(200);
    expect(faculty.body.data.name).toBe("Faculté de test");
  });

  test("public detail, event and 404 responses", async () => {
    const detail = await request(app).get("/api/v1/departments/department-test-1");
    expect(detail.status).toBe(200);
    expect(detail.body.data.programs).toHaveLength(1);

    const event = await request(app).get(`/api/v1/events/${eventId}`);
    expect(event.status).toBe(200);
    expect(event.body.data.title).toBe("Conférence de test");

    const missing = await request(app).get("/api/v1/programs/does-not-exist");
    expect(missing.status).toBe(404);
    expect(missing.body.error.code).toBe("NOT_FOUND");
  });
});

describe("authentication", () => {
  test("rejects bad credentials and authenticates valid ones", async () => {
    const bad = await request(app)
      .post("/api/v1/auth/login")
      .set(HEADER)
      .send({ email: "admin@test.dz", password: "WrongPassword1" });
    expect(bad.status).toBe(401);

    const res = await adminAgent
      .post("/api/v1/auth/login")
      .set(HEADER)
      .send({ email: "admin@test.dz", password: "Password12345" });
    expect(res.status).toBe(200);
    expect(res.body.data.user.role).toBe("admin");
    expect(res.body.data.accessToken).toBeUndefined();
    const cookies = res.headers["set-cookie"].join(";");
    expect(cookies).toContain("access_token=");
    expect(cookies).toContain("refresh_token=");
    expect(cookies).toContain("HttpOnly");
  });

  test("unauthenticated admin access is rejected", async () => {
    const res = await request(app).get("/api/v1/admin/dashboard");
    expect(res.status).toBe(401);
  });

  test("manager can sign in", async () => {
    const res = await managerAgent
      .post("/api/v1/auth/login")
      .set(HEADER)
      .send({ email: "manager@test.dz", password: "Password12345" });
    expect(res.status).toBe(200);
    expect(res.body.data.user.role).toBe("manager");
    expect(res.body.data.user.departmentId).toBe(String(dept1._id));
  });
});

describe("manager scoping and publication workflow", () => {
  test("manager sees only their department content", async () => {
    const res = await managerAgent.get("/api/v1/admin/programs");
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeGreaterThan(0);
    for (const item of res.body.data) {
      expect(String(item.department?._id || item.department?.id || item.department)).toBe(String(dept1._id));
    }
  });

  test("manager cannot read another department program", async () => {
    const Program = require("../src/models/Program");
    const other = await Program.findOne({ slug: "master-publie" });
    const res = await managerAgent.get(`/api/v1/admin/programs/${other._id}`);
    expect(res.status).toBe(403);
  });

  test("manager creation is forced to their department and starts as draft", async () => {
    const res = await managerAgent
      .post("/api/v1/admin/programs")
      .set(HEADER)
      .send({
        title: { fr: "Programme créé par le responsable" },
        slug: "programme-responsable",
        department: String(dept2._id),
        level: "licence",
      });
    expect(res.status).toBe(201);
    expect(String(res.body.data.department)).toBe(String(dept1._id));
    expect(res.body.data.status).toBe("draft");
    managerProgramId = res.body.data._id;
  });

  test("manager cannot publish, only submit for review", async () => {
    const forbidden = await managerAgent
      .patch(`/api/v1/admin/programs/${managerProgramId}/status`)
      .set(HEADER)
      .send({ status: "published" });
    expect(forbidden.status).toBe(409);

    const submitted = await managerAgent
      .patch(`/api/v1/admin/programs/${managerProgramId}/status`)
      .set(HEADER)
      .send({ status: "pending_review", comment: "Merci de vérifier" });
    expect(submitted.status).toBe(200);
    expect(submitted.body.data.status).toBe("pending_review");
  });

  test("administrator cannot publish without the required fields", async () => {
    const res = await adminAgent
      .patch(`/api/v1/admin/programs/${managerProgramId}/status`)
      .set(HEADER)
      .send({ status: "published" });
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe("PUBLISH_REQUIREMENTS");
    expect(res.body.error.details[0].field).toBe("accessConditions.fr");
  });

  test("administrator completes the record and publishes it", async () => {
    const updated = await adminAgent
      .put(`/api/v1/admin/programs/${managerProgramId}`)
      .set(HEADER)
      .send({
        accessConditions: { fr: "Baccalauréat scientifique", ar: "", en: "" },
        officialSourceUrl: "https://example.test/official",
      });
    expect(updated.status).toBe(200);
    expect(updated.body.data.accessConditionsUpdatedAt).toBeTruthy();

    const published = await adminAgent
      .patch(`/api/v1/admin/programs/${managerProgramId}/status`)
      .set(HEADER)
      .send({ status: "published", comment: "Validé" });
    expect(published.status).toBe(200);
    expect(published.body.data.status).toBe("published");

    const publicList = await request(app).get("/api/v1/programs");
    expect(publicList.body.data).toHaveLength(3);
  });

  test("manager cannot write admin-only content or areas", async () => {
    const users = await managerAgent.get("/api/v1/admin/users");
    expect(users.status).toBe(403);
    const stats = await managerAgent.get("/api/v1/admin/stats/overview");
    expect(stats.status).toBe(403);
    const news = await managerAgent
      .post("/api/v1/admin/news")
      .set(HEADER)
      .send({ title: { fr: "Actualité" }, slug: "actualite", summary: { fr: "Résumé" }, body: { fr: "<p>Texte</p>" } });
    expect(news.status).toBe(403);
  });
});

describe("public contributions", () => {
  test("contact accepts a valid message and silently drops honeypot spam", async () => {
    const valid = await request(app)
      .post("/api/v1/contact")
      .set(HEADER)
      .send({
        name: "Visiteur Test",
        email: "visiteur@example.com",
        departmentId: String(dept1._id),
        message: "Bonjour, je souhaite connaître les conditions d'inscription.",
      });
    expect(valid.status).toBe(201);
    expect(valid.body.data.received).toBe(true);

    const spam = await request(app)
      .post("/api/v1/contact")
      .set(HEADER)
      .send({ message: "Achetez maintenant des produits incroyables.", website: "http://spam.test" });
    expect(spam.status).toBe(201);
    expect(spam.body.data.received).toBe(true);
  });

  test("orientation questionnaire hides weights and scores answers", async () => {
    const questions = await request(app).get("/api/v1/orientation/questionnaire?lang=fr");
    expect(questions.status).toBe(200);
    expect(questions.body.data.questions).toHaveLength(1);
    expect(JSON.stringify(questions.body.data)).not.toContain("weights");

    const item = questions.body.data.questions[0];
    const optionId = item.options[0].id;
    const res = await request(app)
      .post("/api/v1/orientation/submit")
      .set(HEADER)
      .send({ answers: [{ questionId: item.id, optionIds: [optionId] }] });
    expect(res.status).toBe(201);
    expect(res.body.data.departments[0].slug).toBe("department-test-1");
    expect(res.body.data.departments[0].score).toBe(100);
    expect(res.body.data.disclaimer).toMatch(/informative/);
    expect(res.body.data.answeredAt).toBeUndefined();
  });

  test("orientation accepts empty answers and returns the default departments", async () => {
    const res = await request(app).post("/api/v1/orientation/submit").set(HEADER).send({ answers: [] });
    expect(res.status).toBe(201);
    expect(res.body.data.departments).toHaveLength(2);
    expect(res.body.data.departments.every((item) => item.score === 0)).toBe(true);
    expect(res.body.data.programs).toEqual([]);
  });

  test("anonymous statistics accept allow-listed paths only", async () => {
    const valid = await request(app)
      .post("/api/v1/stats/pageview")
      .set(HEADER)
      .send({ path: "/fr/programs/demo-1", locale: "fr", device: "mobile" });
    expect(valid.status).toBe(204);

    const invalid = await request(app)
      .post("/api/v1/stats/pageview")
      .set(HEADER)
      .send({ path: "/admin/users", locale: "fr" });
    expect(invalid.status).toBe(204);

    const qr = await request(app).get("/api/v1/qr?src=qr");
    expect(qr.status).toBe(200);

    const overview = await adminAgent.get("/api/v1/admin/stats/overview");
    expect(overview.status).toBe(200);
    expect(overview.body.data.visits).toBeGreaterThanOrEqual(1);
    expect(overview.body.data.qrScans).toBeGreaterThanOrEqual(1);

    const pages = await adminAgent.get("/api/v1/admin/stats/pages");
    expect(pages.status).toBe(200);
    expect(pages.body.data.items[0].path).toBe("/programs/demo-1");

    const breakdown = await adminAgent.get("/api/v1/admin/stats/breakdown?by=device");
    expect(breakdown.status).toBe(200);
    expect(breakdown.body.data.items[0].key).toBe("mobile");

    const csv = await adminAgent.get("/api/v1/admin/stats/export");
    expect(csv.status).toBe(200);
    expect(csv.headers["content-type"]).toContain("text/csv");
  });

  test("QR code is generated as PNG or SVG", async () => {
    const png = await request(app).get("/api/v1/qr");
    expect(png.status).toBe(200);
    expect(png.headers["content-type"]).toContain("image/png");
    expect(png.body.length).toBeGreaterThan(100);

    const svg = await request(app).get("/api/v1/qr?format=svg&size=256");
    expect(svg.status).toBe(200);
    expect(svg.headers["content-type"]).toContain("image/svg+xml");
    expect(svg.headers["x-qr-target"]).toContain("?src=qr");
  });
});

describe("media, audit and session lifecycle", () => {
  test("media upload rejects unsupported file types", async () => {
    const res = await adminAgent
      .post("/api/v1/admin/media")
      .set(HEADER)
      .attach("file", Buffer.from("not an image"), { filename: "test.txt", contentType: "text/plain" });
    expect(res.status).toBe(415);
  });

  test("media upload requires French alternative text", async () => {
    const png = Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
      "base64"
    );
    const res = await adminAgent
      .post("/api/v1/admin/media")
      .set(HEADER)
      .attach("file", png, { filename: "pixel.png", contentType: "image/png" })
      .field("alt[fr]", "");
    expect(res.status).toBe(400);
  });

  test("administrator actions are written to the audit trail", async () => {
    await new Promise((resolve) => setTimeout(resolve, 200));
    const res = await adminAgent.get("/api/v1/admin/audit-logs");
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeGreaterThan(0);
    const actions = res.body.data.map((entry) => entry.action);
    expect(actions).toEqual(expect.arrayContaining(["create", "status_change"]));
  });

  test("refresh rotates the session", async () => {
    const res = await adminAgent.post("/api/v1/auth/refresh").set(HEADER).send({});
    expect(res.status).toBe(200);
    expect(res.body.data.user.role).toBe("admin");
    expect(res.headers["set-cookie"].join(";")).toContain("refresh_token=");
  });

  test("logout clears the session", async () => {
    const res = await adminAgent.post("/api/v1/auth/logout").set(HEADER).send({});
    expect(res.status).toBe(200);
    const dashboard = await adminAgent.get("/api/v1/admin/dashboard");
    expect(dashboard.status).toBe(401);
  });
});
