const multer = require("multer");
const env = require("../config/env");
const ApiError = require("../utils/ApiError");

const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp", "application/pdf"]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: env.MAX_UPLOAD_MB * 1024 * 1024,
    files: 1,
    fields: 20,
  },
  fileFilter(req, file, callback) {
    if (!ALLOWED.has(file.mimetype)) {
      return callback(ApiError.unsupportedMedia("Only JPEG, PNG, WebP images and PDF files are allowed."));
    }
    return callback(null, true);
  },
});

const singleUpload = upload.single("file");

function uploadSingle(req, res, next) {
  singleUpload(req, res, (error) => {
    if (!error) return next();
    if (error instanceof multer.MulterError) {
      if (error.code === "LIMIT_FILE_SIZE") {
        return next(ApiError.tooLarge(`The file exceeds ${env.MAX_UPLOAD_MB} MB.`));
      }
      return next(ApiError.badRequest(error.message));
    }
    return next(error);
  });
}

module.exports = { uploadSingle, ALLOWED };
