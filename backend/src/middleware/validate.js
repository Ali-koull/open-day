const { ZodError } = require("zod");
const ApiError = require("../utils/ApiError");

function formatIssues(error) {
  return error.issues.map((issue) => ({
    field: issue.path.join(".") || "(root)",
    message: issue.message,
  }));
}

function validate(schemas) {
  return function validationMiddleware(req, res, next) {
    try {
      for (const part of ["params", "query", "body"]) {
        if (schemas[part]) {
          const original = part === "body" && req.body && typeof req.body === "object" ? { ...req.body } : null;
          const parsed = schemas[part].parse(req[part] ?? {});
          if (
            part === "body" &&
            original &&
            ["PUT", "PATCH"].includes(req.method) &&
            parsed &&
            typeof parsed === "object" &&
            !Array.isArray(parsed)
          ) {
            const filtered = {};
            for (const key of Object.keys(original)) {
              if (Object.prototype.hasOwnProperty.call(parsed, key)) filtered[key] = parsed[key];
            }
            req[part] = filtered;
          } else {
            req[part] = parsed;
          }
        }
      }
      return next();
    } catch (error) {
      if (error instanceof ZodError) {
        return next(ApiError.badRequest("The submitted data is invalid.", formatIssues(error)));
      }
      return next(error);
    }
  };
}

module.exports = validate;
