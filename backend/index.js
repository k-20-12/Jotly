import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import OpenAI from "openai";

import connectDB from "./database/db.js";
import User from "./models/users.model.js";
import Note from "./models/notes.model.js";
import authenticateToken from "./utilities.js";

dotenv.config();

const app = express();

app.use(express.json());

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Test Route
app.get("/", (req, res) => {
  res.json({ data: "Hello" });
});

// Create Account
app.post("/create-account", async (req, res) => {
  const { fullName, email, password } = req.body;

  if (!fullName || !email || !password) {
    return res.status(400).json({
      error: true,
      message: "All fields are required",
    });
  }

  try {
    const isUser = await User.findOne({ email });

    if (isUser) {
      return res.status(409).json({
        error: true,
        message: "User already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({
      fullName,
      email,
      password: hashedPassword,
    });

    await user.save();

    const accessToken = jwt.sign(
      { userId: user._id },
      process.env.ACCESS_TOKEN_SECRET,
      { expiresIn: "3600m" }
    );

    return res.status(201).json({
      error: false,
      message: "Account created successfully",
      accessToken,
    });

  } catch (error) {
    console.log(error);

    return res.status(500).json({
      error: true,
      message: "Server error",
    });
  }
});

// Login
app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      error: true,
      message: "Email and Password are required",
    });
  }

  try {
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({
        error: true,
        message: "User not found",
      });
    }

    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isMatch) {
      return res.status(401).json({
        error: true,
        message: "Invalid credentials",
      });
    }

    const accessToken = jwt.sign(
      { userId: user._id },
      process.env.ACCESS_TOKEN_SECRET,
      { expiresIn: "3600m" }
    );

    return res.json({
      error: false,
      message: "Login successful",
      email,
      accessToken,
    });

  } catch (error) {
    return res.status(500).json({
      error: true,
      message: "Server error",
    });
  }
});

// Get User
app.get("/get-user", authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(401).json({
        error: true,
        message: "Unauthorized",
      });
    }

    return res.json({
      user: {
        fullName: user.fullName,
        email: user.email,
        _id: user._id,
        createdOn: user.createdOn,
      },
    });

  } catch (error) {
    return res.status(500).json({
      error: true,
      message: "Server error",
    });
  }
});

// Add Note
app.post("/add-note", authenticateToken, async (req, res) => {
  const { title, content, tags } = req.body;

  const userId = req.user.userId;

  if (!title || !content) {
    return res.status(400).json({
      error: true,
      message: "Title and content are required",
    });
  }

  try {
    const note = new Note({
      title,
      content,
      tags: tags || [],
      userId,
    });

    await note.save();

    return res.json({
      error: false,
      note,
      message: "Note added successfully",
    });

  } catch (error) {
    return res.status(500).json({
      error: true,
      message: "Server error",
    });
  }
});

// Edit Note
app.put(
  "/edit-note/:noteId",
  authenticateToken,
  async (req, res) => {
    const { title, content, tags, isPinned } = req.body;

    const noteId = req.params.noteId;

    try {
      const note = await Note.findById(noteId);

      if (!note) {
        return res.status(404).json({
          error: true,
          message: "Note not found",
        });
      }

      if (title) note.title = title;
      if (content) note.content = content;
      if (tags) note.tags = tags;

      if (typeof isPinned === "boolean") {
        note.isPinned = isPinned;
      }

      await note.save();

      return res.json({
        error: false,
        note,
        message: "Note updated successfully",
      });

    } catch (error) {
      console.log(error);

      return res.status(500).json({
        error: true,
        message: "Server error",
      });
    }
  }
);

// Get All Notes
app.get("/get-all-notes", authenticateToken, async (req, res) => {
  try {
    const notes = await Note.find({
      userId: req.user.userId,
    }).sort({ isPinned: -1 });

    return res.json({
      error: false,
      notes,
    });

  } catch (error) {
    return res.status(500).json({
      error: true,
      message: "Server error",
    });
  }
});

// Update Note Pinned
app.put(
  "/update-note-pinned/:noteId",
  authenticateToken,
  async (req, res) => {
    const noteId = req.params.noteId;

    const { isPinned } = req.body;

    try {
      const note = await Note.findById(noteId);

      if (!note) {
        return res.status(404).json({
          error: true,
          message: "Note not found",
        });
      }

      note.isPinned = isPinned;

      await note.save();

      return res.json({
        error: false,
        note,
        message: "Note updated successfully",
      });

    } catch (error) {
      console.log(error);

      return res.status(500).json({
        error: true,
        message: "Server error",
      });
    }
  }
);

// Delete Note
app.delete(
  "/delete-note/:noteId",
  authenticateToken,
  async (req, res) => {
    const noteId = req.params.noteId;

    const userId = req.user.userId;

    try {
      const note = await Note.findOne({
        _id: noteId,
        userId,
      });

      if (!note) {
        return res.status(404).json({
          error: true,
          message: "Note not found",
        });
      }

      await Note.deleteOne({ _id: noteId });

      return res.json({
        error: false,
        message: "Note deleted successfully",
      });

    } catch (error) {
      return res.status(500).json({
        error: true,
        message: "Server error",
      });
    }
  }
);

// Search Notes
app.get("/search-notes", authenticateToken, async (req, res) => {
  const { query } = req.query;

  const userId = req.user.userId;

  if (!query) {
    return res.status(400).json({
      error: true,
      message: "Query is required",
    });
  }

  try {
    const notes = await Note.find({
      userId,
      $or: [
        {
          title: { $regex: query, $options: "i" },
        },
        {
          content: { $regex: query, $options: "i" },
        },
      ],
    });

    return res.json({
      error: false,
      notes,
      message: "Notes fetched successfully",
    });

  } catch (error) {
    console.log(error);

    return res.status(500).json({
      error: true,
      message: "Server error",
    });
  }
});

app.post(
  "/summarize-note",
  authenticateToken,
  async (req, res) => {
    try {
      console.log("BODY:", req.body);

      const { content } = req.body;

      if (!content) {
        return res.status(400).json({
          error: true,
          message: "Content missing",
        });
      }

      console.log("API KEY:", process.env.OPENAI_API_KEY);

      const completion =
        await openai.chat.completions.create({
          model: "gpt-3.5-turbo",
          messages: [
            {
              role: "user",
              content: `Summarize this:\n${content}`,
            },
          ],
        });

      console.log(completion);

      return res.json({
        error: false,
        summary:
          completion.choices[0].message.content,
      });

    } catch (error) {
      console.log("FULL OPENAI ERROR:");
      console.log(error);

      return res.status(500).json({
        error: true,
        message: error.message,
      });
    }
  }
);

// Productivity Dashboard Stats
app.get("/dashboard-stats", authenticateToken, async (req, res) => {
  const userId = req.user.userId;

  try {
    const notes = await Note.find({ userId });

    // 1. Total Notes
    const totalNotes = notes.length;

    // 2. Recently Edited Notes (last 5 updated)
    const recentNotes = notes
      .sort((a, b) => b.createdOn - a.createdOn)
      .slice(0, 5);

    // 3. Most Used Tags
    const tagMap = {};

    notes.forEach((note) => {
      note.tags.forEach((tag) => {
        tagMap[tag] = (tagMap[tag] || 0) + 1;
      });
    });

    const mostUsedTags = Object.entries(tagMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    res.json({
      error: false,
      totalNotes,
      recentNotes,
      mostUsedTags,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      error: true,
      message: "Server error",
    });
  }
});

// Start Server
const PORT = process.env.PORT || 8000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(
      `Server running on http://localhost:${PORT}`
    );
  });
});

export default app;