const mongoose = require("mongoose");
const { ZodError } = require("zod");
const ApiError = require("../utils/ApiError");
const logger = require("../config/logger");

function normalizeError(error) {
  if (error instanceof ApiError) return error;

  if (error instanceof ZodError) {
    return ApiError.badRequest(
      "The submitted data is invalid.",
      error.issues.map((issue) => ({ field: issue.path.join("."), message: issue.message }))
    );
  }

  if (error instanceof mongoose.Error.ValidationError) {
    return ApiError.badRequest(
      "A validation error occurred.",
      Object.values(error.errors).map((item) => ({ field: item.path, message: item.message }))
    );
  }

  if (error instanceof mongoose.Error.CastError) {
    return new ApiError(400, "VALIDATION_ERROR", `Invalid value for ${error.path}.`);
  }

  if (error?.code === 11000) {
    const fields = Object.keys(error.keyPattern || {});
    return ApiError.conflict(
      "A record with this value already exists.",
      fields.map((field) => ({ field, message: `${field} must be unique.` }))
    );
  }

  if (error?.type === "entity.parse.failed") {
    return ApiError.badRequest("The request body is not valid JSON.");
  }

  if (error?.type === "entity.too.large") {
    return ApiError.tooLarge("The request body is too large.");
  }

  if (error?.name === "JsonWebTokenError" || error?.name === "TokenExpiredError") {
    return ApiError.unauthenticated("Invalid or expired token.");
  }

  return new ApiError(error.status || 500, error.code || "SERVER_ERROR", error.expose ? error.message : "Unexpected server error.");
}

function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  const normalized = normalizeError(error);
  if (normalized.status >= 500) {
    logger.error({ err: error, requestId: req.id, path: req.originalUrl }, "Unhandled request error");
  }
  res.status(normalized.status).json({
    success: false,
    error: {
      code: normalized.code,
      message: normalized.expose || normalized.status < 500 ? normalized.message : "Unexpected server error.",
      ...(normalized.details ? { details: normalized.details } : {}),
      requestId: req.id,
    },
  });
}

module.exports = errorHandler;
