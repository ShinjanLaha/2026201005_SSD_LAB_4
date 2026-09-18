const express = require("express");
const mongoose = require("mongoose");
const Note = require("../models/Note");

const router = express.Router();

/**
 * POST /api/notes
 * Parse the request payload, persist the new document,
 * return 201 Created along with the serialized note entity.
 */
router.post("/", async (req, res) => {
  try {
    const { title, content } = req.body || {};

    // Defensive validation before hitting the database.
    if (
      typeof title !== "string" ||
      typeof content !== "string" ||
      !title.trim() ||
      !content.trim()
    ) {
      return res
        .status(400)
        .json({ message: "Both 'title' and 'content' are required." });
    }

    const note = await Note.create({
      title: title.trim(),
      content: content.trim(),
    });

    return res.status(201).json(note);
  } catch (err) {
    if (err.name === "ValidationError") {
      return res.status(400).json({ message: err.message });
    }
    console.error("[POST /api/notes]", err.message);
    return res.status(500).json({ message: "Server error while creating note." });
  }
});

/**
 * GET /api/notes
 * Query and return all notes, ordered chronologically descending.
 */
router.get("/", async (_req, res) => {
  try {
    const notes = await Note.find().sort({ createdAt: -1 });
    return res.status(200).json(notes);
  } catch (err) {
    console.error("[GET /api/notes]", err.message);
    return res.status(500).json({ message: "Server error while fetching notes." });
  }
});

/**
 * DELETE /api/notes/:id
 * Locate the document by its MongoDB _id, delete it, and return
 * 200 OK — or 404 Not Found if absent.
 */
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    // A malformed ObjectId can never match a document -> 404, not a 500.
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ message: "Note not found" });
    }

    const deletedNote = await Note.findByIdAndDelete(id);

    if (!deletedNote) {
      return res.status(404).json({ message: "Note not found" });
    }

    return res
      .status(200)
      .json({ message: "Note deleted successfully", id: deletedNote._id });
  } catch (err) {
    console.error("[DELETE /api/notes/:id]", err.message);
    return res.status(500).json({ message: "Server error while deleting note." });
  }
});

module.exports = router;
