import mongoose from "mongoose";

const fileItemSchema = new mongoose.Schema({
  name: String,
  size: Number,
  // path: String, // e.g. 'test1/', '' for root
  type: String,
  data: Buffer,
  createdAt: Date,
});

const FileItem = mongoose.model("FileItem", fileItemSchema);
export default FileItem;
