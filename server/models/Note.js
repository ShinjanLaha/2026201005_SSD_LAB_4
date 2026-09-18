const mongoose = require("mongoose");

/**
 * Mongoose Schema Specification (per lab spec):
 * {
 *   title:     String,  // Heading / Subject of the note (required)
 *   content:   String,  // Detailed body text (required)
 *   createdAt: Date     // Default: Date.now
 * }
 */
const noteSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, "Title is required"],
    trim: true,
  },
  content: {
    type: String,
    required: [true, "Content is required"],
    trim: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Note", noteSchema);
