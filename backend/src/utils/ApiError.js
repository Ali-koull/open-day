class ApiError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
    this.expose = status < 500;
    Error.captureStackTrace(this, this.constructor);
  }

  static badRequest(message = "Invalid data", details) {
    return new ApiError(400, "VALIDATION_ERROR", message, details);
  }

  static unauthenticated(message = "Authentication required.") {
    return new ApiError(401, "UNAUTHENTICATED", message);
  }

  static forbidden(message = "You are not allowed to perform this action.") {
    return new ApiError(403, "FORBIDDEN", message);
  }

  static notFound(message = "Resource not found.") {
    return new ApiError(404, "NOT_FOUND", message);
  }

  static conflict(message = "Conflicting state.", details) {
    return new ApiError(409, "CONFLICT", message, details);
  }

  static tooLarge(message = "File too large.") {
    return new ApiError(413, "FILE_TOO_LARGE", message);
  }

  static unsupportedMedia(message = "Unsupported media type.") {
    return new ApiError(415, "UNSUPPORTED_MEDIA", message);
  }

  static server(message = "Unexpected server error.") {
    return new ApiError(500, "SERVER_ERROR", message);
  }
}

module.exports = ApiError;
