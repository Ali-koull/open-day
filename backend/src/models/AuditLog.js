const mongoose = require("mongoose");
const { Schema } = require("mongoose");

const auditLogSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", default: null, index: true },
    action: {
      type: String,
      enum: ["create", "update", "status_change", "delete", "login", "logout", "user_change"],
      required: true,
      index: true,
    },
    resource: { type: String, required: true, index: true },
    resourceId: { type: String, default: "" },
    summary: { type: String, default: "", maxlength: 500 },
    meta: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

auditLogSchema.index({ createdAt: -1 });
auditLogSchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 365 * 2 });

module.exports = mongoose.model("AuditLog", auditLogSchema);
