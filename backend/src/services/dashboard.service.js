const Department = require("../models/Department");
const Program = require("../models/Program");
const Career = require("../models/Career");
const Event = require("../models/Event");
const Resource = require("../models/Resource");
const News = require("../models/News");
const Faq = require("../models/Faq");
const Message = require("../models/Message");
const User = require("../models/User");
const AuditLog = require("../models/AuditLog");
const Question = require("../models/Question");

async function statusCounts(Model, scope) {
  const rows = await Model.aggregate([{ $match: scope }, { $group: { _id: "$status", count: { $sum: 1 } } }]);
  const counts = { draft: 0, pending_review: 0, published: 0, archived: 0 };
  for (const row of rows) counts[row._id] = row.count;
  counts.total = Object.values(counts).reduce((sum, value) => sum + value, 0);
  return counts;
}

function managerScope(user, field = "department") {
  return user.role === "manager" ? { [field]: user.departmentId } : {};
}

async function getDashboard(user) {
  const isAdmin = user.role === "admin";
  const scope = managerScope(user);
  const careerScope = managerScope(user, "departments");
  const messageScope = isAdmin ? {} : { department: user.departmentId };

  const [programs, careers, events, resources, news, faqs, questions, newMessages, activeUsers, recentAudit] =
    await Promise.all([
      statusCounts(Program, scope),
      statusCounts(Career, careerScope),
      statusCounts(Event, scope),
      statusCounts(Resource, scope),
      statusCounts(News, isAdmin ? {} : { _id: null }),
      statusCounts(Faq, isAdmin ? {} : { _id: null }),
      isAdmin ? Question.countDocuments({ active: true }) : Promise.resolve(0),
      Message.countDocuments({ ...messageScope, status: "new" }),
      isAdmin ? User.countDocuments({ active: true }) : Promise.resolve(0),
      isAdmin ? AuditLog.find().sort("-createdAt").limit(8).populate("userId", "name email").lean() : Promise.resolve([]),
    ]);

  const upcoming = await Event.find({
    ...scope,
    status: "published",
    date: { $gte: new Date() },
  })
    .sort("date startTime")
    .limit(5)
    .populate("department", "name")
    .lean();

  const pendingReviews =
    programs.pending_review +
    careers.pending_review +
    events.pending_review +
    resources.pending_review +
    news.pending_review +
    faqs.pending_review;

  return {
    role: user.role,
    counts: { programs, careers, events, resources, news, faqs },
    programs,
    careers,
    events,
    resources,
    news,
    faqs,
    pendingReviews,
    questions,
    newMessages,
    activeUsers,
    departments: isAdmin ? await Department.countDocuments() : 1,
    upcomingEvents: upcoming,
    recentAudit: recentAudit.map((entry) => ({
      id: String(entry._id),
      action: entry.action,
      resource: entry.resource,
      summary: entry.summary,
      userId: entry.userId,
      createdAt: entry.createdAt,
    })),
  };
}

module.exports = { getDashboard };
