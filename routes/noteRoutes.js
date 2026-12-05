const express = require("express");
const { ObjectId } = require("mongodb");
const { getDB } = require("../config/db");
const { verifyToken } = require("../middleware/auth");

const router = express.Router();

router.use(verifyToken);

router.post("/", async (req, res) => {
  try {
    const { title, content } = req.body;

    if (!title || !content) {
      return res.status(400).json({ message: "Title and content are required" });
    }

    const note = {
      title,
      content,
      owner: req.user.id,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const result = await getDB().collection("notes").insertOne(note);
    res.status(201).json({ message: "Note created successfully", id: result.insertedId, ...note });
  } catch (error) {
    res.status(500).json({ message: "Could not create note" });
  }
});

router.get("/", async (req, res) => {
  try {
    const notes = await getDB().collection("notes")
      .find({ owner: req.user.id })
      .sort({ createdAt: -1 })
      .toArray();

    res.json({ totalNotes: notes.length, notes });
  } catch (error) {
    res.status(500).json({ message: "Could not get notes" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    if (!ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid note id" });
    }

    const note = await getDB().collection("notes").findOne({
      _id: new ObjectId(req.params.id),
      owner: req.user.id
    });

    if (!note) {
      return res.status(404).json({ message: "Note not found" });
    }

    res.json(note);
  } catch (error) {
    res.status(500).json({ message: "Could not get note" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    if (!ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid note id" });
    }

    const { title, content } = req.body;
    const result = await getDB().collection("notes").findOneAndUpdate(
      { _id: new ObjectId(req.params.id), owner: req.user.id },
      {
        $set: {
          ...(title !== undefined && { title }),
          ...(content !== undefined && { content }),
          updatedAt: new Date()
        }
      },
      { returnDocument: "after" }
    );

    if (!result) {
      return res.status(404).json({ message: "Note not found" });
    }

    res.json({ message: "Note updated successfully", note: result });
  } catch (error) {
    res.status(500).json({ message: "Could not update note" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    if (!ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid note id" });
    }

    const result = await getDB().collection("notes").deleteOne({
      _id: new ObjectId(req.params.id),
      owner: req.user.id
    });

    if (result.deletedCount === 0) {
      return res.status(404).json({ message: "Note not found" });
    }

    res.json({ message: "Note deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Could not delete note" });
  }
});

module.exports = router;