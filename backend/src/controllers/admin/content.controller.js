const asyncHandler = require("../../utils/asyncHandler");
const contentService = require("../../services/content.service");
const { pickLocalized } = require("../../utils/localize");

function summaryFor(record, config) {
  const source = config.localized?.[0] ? record[config.localized[0]] : null;
  const label = source && typeof source === "object" ? pickLocalized(source, "fr") : config.label;
  return `${config.label}: ${label || record._id}`;
}

function list(resource) {
  return asyncHandler(async function listHandler(req, res) {
    const result = await contentService.listAdmin(resource, req.query, req.user);
    res.json({ success: true, data: result.items, meta: result.meta });
  });
}

function detail(resource) {
  return asyncHandler(async function detailHandler(req, res) {
    const item = await contentService.getAdmin(resource, req.params.id, req.user);
    res.json({ success: true, data: item });
  });
}

function create(resource) {
  return asyncHandler(async function createHandler(req, res) {
    const config = contentService.getConfig(resource);
    const item = await contentService.create(resource, req.body, req.user);
    req.audit = {
      action: "create",
      resource: config.label,
      resourceId: item._id,
      summary: summaryFor(item, config),
    };
    res.status(201).json({ success: true, data: item });
  });
}

function update(resource) {
  return asyncHandler(async function updateHandler(req, res) {
    const config = contentService.getConfig(resource);
    const item = await contentService.update(resource, req.params.id, req.body, req.user);
    req.audit = {
      action: "update",
      resource: config.label,
      resourceId: item._id,
      summary: summaryFor(item, config),
    };
    res.json({ success: true, data: item });
  });
}

function changeStatus(resource) {
  return asyncHandler(async function statusHandler(req, res) {
    const config = contentService.getConfig(resource);
    const result = await contentService.changeStatus(
      resource,
      req.params.id,
      req.body.status,
      req.body.comment,
      req.user
    );
    req.audit = {
      action: "status_change",
      resource: config.label,
      resourceId: req.params.id,
      summary: `${config.label} status ${result.previous} -> ${req.body.status}`,
      meta: { from: result.previous, to: req.body.status },
    };
    res.json({ success: true, data: result.record });
  });
}

function reorder(resource) {
  return asyncHandler(async function reorderHandler(req, res) {
    const config = contentService.getConfig(resource);
    const result = await contentService.reorderItems(resource, req.body.ids);
    req.audit = { action: "update", resource: config.label, summary: `Reordered ${result.reordered} items` };
    res.json({ success: true, data: result });
  });
}

function remove(resource) {
  return asyncHandler(async function removeHandler(req, res) {
    const config = contentService.getConfig(resource);
    const item = await contentService.getAdmin(resource, req.params.id, req.user);
    const result = await contentService.remove(resource, req.params.id, req.user);
    req.audit = {
      action: "delete",
      resource: config.label,
      resourceId: req.params.id,
      summary: summaryFor(item, config),
    };
    res.json({ success: true, data: result });
  });
}

module.exports = { list, detail, create, update, changeStatus, remove, reorder };
