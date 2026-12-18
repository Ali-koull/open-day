const Question = require("../models/Question");
const Department = require("../models/Department");
const Program = require("../models/Program");
const ApiError = require("../utils/ApiError");
const { pickLocalized, normalizeLang } = require("../utils/localize");
const { recordOrientationCompletion } = require("./stats.service");

const DISCLAIMER =
  "These suggestions are informative and do not replace the official orientation and assignment rules.";

async function getQuestionnaire(langValue = "fr") {
  const lang = normalizeLang(langValue);
  const questions = await Question.find({ active: true }).sort("order").lean();
  return {
    lang,
    questions: questions.map((question) => ({
      id: String(question._id),
      text: pickLocalized(question.text, lang),
      type: question.type,
      order: question.order,
      options: (question.options || []).map((option) => ({
        id: String(option._id),
        label: pickLocalized(option.label, lang),
      })),
    })),
  };
}

function normalizeAnswers(answers) {
  return (answers || []).map((answer) => ({
    questionId: String(answer.questionId || answer.question || ""),
    optionIds: (answer.optionIds || answer.options || []).map(String),
  }));
}

function validateAnswers(questions, answers) {
  const normalized = normalizeAnswers(answers);
  const byQuestion = new Map(questions.map((question) => [String(question._id), question]));
  const seen = new Set();
  const selected = [];
  for (const answer of normalized) {
    const question = byQuestion.get(answer.questionId);
    if (!question) throw ApiError.badRequest("An answer refers to an unknown or inactive question.");
    if (seen.has(answer.questionId)) throw ApiError.badRequest("A question was answered more than once.");
    seen.add(answer.questionId);
    if (!answer.optionIds.length) continue;
    if (question.type === "single" && answer.optionIds.length !== 1) {
      throw ApiError.badRequest(`Question "${answer.questionId}" expects exactly one answer.`);
    }
    const options = new Map((question.options || []).map((option) => [String(option._id), option]));
    for (const optionId of answer.optionIds) {
      const option = options.get(optionId);
      if (!option) throw ApiError.badRequest(`Question "${answer.questionId}" has an invalid option.`);
      selected.push(option);
    }
  }
  return selected;
}

function addScore(map, id, points) {
  const key = String(id);
  map.set(key, (map.get(key) || 0) + (Number(points) || 0));
}

function percent(value, top) {
  if (!top) return 0;
  return Math.round((value / top) * 100);
}

async function submitOrientation(answers, langValue = "fr") {
  const lang = normalizeLang(langValue);
  const questions = await Question.find({ active: true }).sort("order").lean();
  if (!questions.length) {
    throw new ApiError(409, "QUESTIONNAIRE_EMPTY", "The orientation questionnaire is not available yet.");
  }
  const selectedOptions = validateAnswers(questions, answers);

  const departmentScores = new Map();
  const programScores = new Map();
  const tagWeights = new Map();

  for (const option of selectedOptions) {
    for (const weight of option.weights || []) {
      const points = Number(weight.points) || 0;
      if (weight.department) addScore(departmentScores, weight.department, points);
      if (weight.tag) {
        const key = String(weight.tag);
        if (!tagWeights.has(key)) tagWeights.set(key, 0);
        tagWeights.set(key, tagWeights.get(key) + points);
      }
    }
  }

  if (tagWeights.size) {
    const tagList = [...tagWeights.keys()];
    const programs = await Program.find({ status: "published", tags: { $in: tagList } })
      .select("slug title tags department")
      .lean();
    for (const program of programs) {
      let gained = 0;
      for (const tag of program.tags || []) {
        if (tagWeights.has(String(tag))) gained += tagWeights.get(String(tag));
      }
      if (!gained) continue;
      addScore(programScores, program._id, gained);
      if (program.department) addScore(departmentScores, program.department, gained / 2);
    }
  }

  const departmentIds = [...departmentScores.keys()].filter((id) => /^[a-f\d]{24}$/i.test(id));
  const publishedDepartments = departmentIds.length
    ? await Department.find({ _id: { $in: departmentIds }, status: "published" })
        .select("slug name")
        .lean()
    : [];
  const departmentById = new Map(publishedDepartments.map((item) => [String(item._id), item]));

  const rankedDepartments = [...departmentScores.entries()]
    .filter(([id, score]) => score > 0 && departmentById.has(id))
    .sort((a, b) => b[1] - a[1]);
  const rankedPrograms = [...programScores.entries()]
    .filter(([, score]) => score > 0)
    .sort((a, b) => b[1] - a[1]);

  if (!rankedDepartments.length && !rankedPrograms.length) {
    const fallbackDepartments = await Department.find({ status: "published" }).sort("order").select("slug name").limit(8).lean();
    await recordOrientationCompletion(lang);
    return {
      departments: fallbackDepartments.map((department) => ({
        slug: department.slug,
        name: pickLocalized(department.name, lang),
        score: 0,
      })),
      programs: [],
      disclaimer: DISCLAIMER,
      message: "No answers were scored. Browse the departments to explore the available programs.",
    };
  }

  const departmentTop = rankedDepartments[0]?.[1] || 0;
  const programTop = rankedPrograms[0]?.[1] || 0;

  const programs = await Program.find({
    _id: { $in: rankedPrograms.slice(0, 6).map(([id]) => id) },
    status: "published",
  })
    .select("slug title department")
    .populate("department", "slug")
    .lean();
  const programById = new Map(programs.map((program) => [String(program._id), program]));

  const topPrograms = rankedPrograms
    .slice(0, 6)
    .filter(([id]) => programById.has(id))
    .map(([id, score]) => {
      const program = programById.get(id);
      return {
        slug: program.slug,
        title: pickLocalized(program.title, lang),
        department: program.department?.slug || null,
        score: percent(score, programTop),
      };
    });

  const topDepartments = rankedDepartments.slice(0, 3).map(([id, score]) => {
    const department = departmentById.get(id);
    return {
      slug: department.slug,
      name: pickLocalized(department.name, lang),
      score: percent(score, departmentTop),
    };
  });

  await recordOrientationCompletion(lang);
  return { departments: topDepartments, programs: topPrograms, disclaimer: DISCLAIMER };
}

module.exports = { getQuestionnaire, submitOrientation, validateAnswers };
