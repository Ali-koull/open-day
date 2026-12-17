const mongoose = require("mongoose");
const { Schema } = require("mongoose");

const messageSchema = new Schema(
  {
    name: { type: String, trim: true, default: "", maxlength: 80 },
    email: { type: String, trim: true, lowercase: true, default: "", maxlength: 180 },
    department: { type: Schema.Types.ObjectId, ref: "Department", default: null, index: true },
    body: { type: String, trim: true, required: true, minlength: 10, maxlength: 1000 },
    status: { type: String, enum: ["new", "read", "answered"], default: "new", index: true },
    readAt: { type: Date, default: null },
    answeredAt: { type: Date, default: null },
  },
  { timestamps: true }
);

messageSchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 365 });
messageSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model("Message", messageSchema);
