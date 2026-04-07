import "dotenv/config";

import express from "express";
import cors from "cors";
import mongoose from "mongoose";

const TodoSchema = new mongoose.Schema(
  {
    text: { type: String, required: true, trim: true },
    completed: { type: Boolean, default: false },
  },
  { timestamps: true }
);

TodoSchema.index({ text: "text" });

const Todo = mongoose.model("Todo", TodoSchema);

const app = express();

const PORT = process.env.PORT || 4000;
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || "http://localhost:5173";
const MONGODB_URI = process.env.MONGODB_URI;

app.use(cors({ origin: FRONTEND_ORIGIN }));
app.use(express.json());

mongoose.set("strictQuery", true);
mongoose
  .connect(MONGODB_URI)
  .then(() => console.log("✅ Connected to MongoDB"))
  .catch((err) => {
    console.error("❌ MongoDB connection error:", err.message);
    process.exit(1);
  });

app.get("/api/health", (req, res) => res.json({ status: "ok" }));

app.post("/api/todos", async (req, res, next) => {
  try {
    const { text } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ error: "Text is required" });
    }
    const todo = await Todo.create({ text: text.trim() });
    res.status(201).json(todo);
  } catch (err) {
    next(err);
  }
});

app.get("/api/todos", async (req, res, next) => {
  try {
    const {
      q,
      completed,
      sortBy = "createdAt",
      order = "desc",
      page = "1",
      limit = "10",
    } = req.query;

    const filter = {};
    if (
      typeof completed === "string" &&
      (completed === "true" || completed === "false")
    ) {
      filter.completed = completed === "true";
    }
    if (q && q.trim()) {
      filter.$text = { $search: q.trim() };
    }

    const sortable = {
      createdAt: "createdAt",
      text: "text",
      completed: "completed",
    };
    const sortField = sortable[sortBy] || "createdAt";
    const sortOrder = order === "asc" ? 1 : -1;
    const sort = { [sortField]: sortOrder };

    const pageNum = Math.max(parseInt(page, 10) || 1, 1);
    const limitNum = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 100);
    const skip = (pageNum - 1) * limitNum;

    const [data, total] = await Promise.all([
      Todo.find(filter).sort(sort).skip(skip).limit(limitNum).lean(),
      Todo.countDocuments(filter),
    ]);

    const totalPages = Math.max(1, Math.ceil(total / limitNum));

    res.json({
      data,
      page: pageNum,
      limit: limitNum,
      total,
      totalPages,
      hasPrevPage: pageNum > 1,
      hasNextPage: pageNum < totalPages,
    });
  } catch (err) {
    next(err);
  }
});

app.patch("/api/todos/:id", async (req, res, next) => {
  try {
    const { text, completed } = req.body;
    const update = {};
    if (typeof text === "string") update.text = text.trim();
    if (typeof completed === "boolean") update.completed = completed;

    const updated = await Todo.findByIdAndUpdate(req.params.id, update, {
      new: true,
      runValidators: true,
    });

    if (!updated) return res.status(404).json({ error: "Not found" });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

app.delete("/api/todos/:id", async (req, res, next) => {
  try {
    const removed = await Todo.findByIdAndDelete(req.params.id);
    if (!removed) return res.status(404).json({ error: "Not found" });
    res.json(removed);
  } catch (err) {
    next(err);
  }
});

app.use((err, req, res, next) => {
  console.error("Unexpected error:", err);
  res.status(500).json({ error: "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`API server running at http://localhost:${PORT}`);
});
