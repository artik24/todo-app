import mongoose from "mongoose";

const TodoSchema = new mongoose.Schema(
  {
    text: { type: String, required: true, trim: true },
    completed: { type: Boolean, default: false },
  },
  { timestamps: true }
);

TodoSchema.index({ text: "text" });

export default mongoose.model("Todo", TodoSchema);
