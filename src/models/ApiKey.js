const mongoose = require("mongoose");

const apiKeySchema = new mongoose.Schema(
  {
    organization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organization",
      required: true
    },
    name: { type: String, required: true },
    key: {
      type: String,
      required: true
    },
    isActive: { type: Boolean, default: true },
    lastUsedAt: { type: Date }
  },
  { timestamps: true }
);

module.exports = mongoose.model("ApiKey", apiKeySchema);
