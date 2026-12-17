const { canTransition, applyTransition, STATUSES } = require("../src/utils/workflow");
const { normalizePath } = require("../src/services/stats.service");
const { pickLocalized, normalizeLang } = require("../src/utils/localize");
const slugify = require("../src/utils/slugify");

describe("workflow", () => {
  const admin = { _id: "a1", role: "admin" };
  const manager = { _id: "m1", role: "manager" };

  test("administrators can publish drafts", () => {
    expect(canTransition(admin, "draft", "published")).toBe(true);
    expect(canTransition(admin, "archived", "published")).toBe(true);
  });

  test("managers can submit but never publish", () => {
    expect(canTransition(manager, "draft", "pending_review")).toBe(true);
    expect(canTransition(manager, "draft", "published")).toBe(false);
    expect(canTransition(manager, "pending_review", "published")).toBe(false);
    expect(canTransition(manager, "archived", "draft")).toBe(false);
  });

  test("applyTransition records publication metadata", () => {
    const record = { status: "pending_review", publishedAt: null, updatedBy: null };
    const previous = applyTransition(record, admin, "published", "ok");
    expect(previous).toBe("pending_review");
    expect(record.status).toBe("published");
    expect(record.publishedAt).toBeInstanceOf(Date);
    expect(String(record.review.reviewedBy)).toBe("a1");
    expect(record.review.comment).toBe("ok");
    expect(STATUSES).toContain(record.status);
  });

  test("invalid transitions are rejected", () => {
    expect(() => applyTransition({ status: "draft" }, manager, "published")).toThrow();
    expect(() => applyTransition({ status: "published" }, admin, "draft")).not.toThrow();
  });
});

describe("localization helpers", () => {
  test("picks the requested language and falls back to French", () => {
    const value = { fr: "Bonjour", ar: "مرحبا", en: "Hello" };
    expect(pickLocalized(value, "ar")).toBe("مرحبا");
    expect(pickLocalized(value, "en")).toBe("Hello");
    expect(pickLocalized({ fr: "Seulement" }, "en")).toBe("Seulement");
  });

  test("normalizes unsupported languages", () => {
    expect(normalizeLang("ar-DZ,ar;q=0.9")).toBe("ar");
    expect(normalizeLang("de")).toBe("fr");
    expect(normalizeLang(undefined)).toBe("fr");
  });

  test("slugifies accented titles", () => {
    expect(slugify("Sciences de la Terre et de l'Univers")).toBe("sciences-de-la-terre-et-de-l-univers");
  });
});

describe("statistics path normalization", () => {
  test("strips locale, query and hash", () => {
    expect(normalizePath("/fr/programs/demo?x=1#top")).toBe("/programs/demo");
    expect(normalizePath("https://example.test/ar/contact")).toBe("/contact");
    expect(normalizePath("/en")).toBe("/");
  });

  test("rejects unknown paths", () => {
    expect(normalizePath("/admin/users")).toBeNull();
    expect(normalizePath("/../../etc/passwd")).toBeNull();
  });
});
