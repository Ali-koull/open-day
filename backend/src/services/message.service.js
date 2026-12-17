const Message = require("../models/Message");
const Faculty = require("../models/Faculty");
const Department = require("../models/Department");
const ApiError = require("../utils/ApiError");
const { buildMeta } = require("../utils/pagination");
const { sendMail } = require("./mail.service");

async function submitContact(payload) {
  if (payload.website) return { received: true };
  if (payload.departmentId) {
    const exists = await Department.exists({ _id: payload.departmentId });
    if (!exists) throw ApiError.badRequest("The selected department does not exist.");
  }
  const message = await Message.create({
    name: payload.name || "",
    email: payload.email || "",
    department: payload.departmentId || null,
    body: payload.message,
  });

  const faculty = await Faculty.findOne().select("contacts").lean();
  const recipient = faculty?.contacts?.email;
  if (recipient) {
    await sendMail({
      to: recipient,
      subject: "[Portail JPO] Nouveau message de visiteur",
      text: `Nouveau message de ${payload.name || "visiteur"} <${payload.email || "non renseigné"}> :\n\n${payload.message}`,
    });
  }

  return { received: true, receivedAt: message.createdAt };
}

function scopeFilter(user, filter = {}) {
  if (user.role === "manager") filter.department = user.departmentId;
  return filter;
}

function assertAccess(message, user) {
  if (!message) throw ApiError.notFound();
  if (user.role === "manager" && String(message.department) !== String(user.departmentId)) {
    throw ApiError.forbidden("You can only manage messages for your own department.");
  }
}

async function listMessages(query, user) {
  const filter = scopeFilter(user, {});
  if (query.status) filter.status = query.status;
  if (query.department && user.role === "admin") filter.department = query.department;
  if (query.q) {
    const escaped = String(query.q).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.$or = [{ name: new RegExp(escaped, "i") }, { email: new RegExp(escaped, "i") }, { body: new RegExp(escaped, "i") }];
  }
  const [items, total] = await Promise.all([
    Message.find(filter)
      .sort("-createdAt")
      .skip((query.page - 1) * query.limit)
      .limit(query.limit)
      .populate("department", "name slug")
      .lean(),
    Message.countDocuments(filter),
  ]);
  return { items, meta: buildMeta(total, query.page, query.limit) };
}

async function getMessage(id, user) {
  const message = await Message.findById(id).populate("department", "name slug").lean();
  assertAccess(message, user);
  return message;
}

async function updateMessage(id, payload, user) {
  const message = await Message.findById(id);
  assertAccess(message, user);
  message.status = payload.status;
  if (payload.status === "read" && !message.readAt) message.readAt = new Date();
  if (payload.status === "answered") message.answeredAt = new Date();
  await message.save();
  return message.toObject();
}

async function deleteMessage(id) {
  const result = await Message.findByIdAndDelete(id);
  if (!result) throw ApiError.notFound();
  return { id: String(id), deleted: true };
}

module.exports = { submitContact, listMessages, getMessage, updateMessage, deleteMessage };
