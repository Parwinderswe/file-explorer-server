import express from 'express';
import mongoose from 'mongoose';
import multer from 'multer';
import cors from 'cors';
import FileItem from './FileItem.js';
import dotenv from 'dotenv';


dotenv.config()
const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI;
app.use(cors({
  origin: process.env.CORS_ORIGIN,
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// configure multer
const upload = multer({ storage: multer.memoryStorage() });

app.get('/', (req, res) => {
  res.send('Hello World!');
});

app.post("/upload", upload.array("files"), async (req, res) => {
    console.log('api hit');
  try {
    const files = req.files;

  if (!files || files.length === 0) {
    return res.status(400).json({ message: "No files uploaded" });
  }

  const saveOps = files.map((file) =>
      new FileItem({
        name: file.originalname,
        size: file.size,
        type: file.mimetype,
        data: file.buffer,
        createdAt: new Date(),
      }).save()
    );

    await Promise.all(saveOps);
     res.status(200).json({ message: "Files saved to DB successfully" });
//     res.json({
//     message: "Files received successfully",
//     files: files.map((file, index) => ({
//     [index + 1]: file.originalname,
//   })),
//   });
    
  } catch (err) {
    console.error("Upload error:", err);
    res.status(500).json({ message: "Server error" });
    
  }

});

//search file by name
app.get("/files/search", async (req, res) => {
  try {
    const { name } = req.query; // ?name=Screenshot.png
    if (!name) {
      return res.status(400).json({ message: "Please provide a file name" });
    }

    const files = await FileItem.find({ name: new RegExp(name, "i") });

    if (!files || files.length === 0) {
      return res.status(404).json({ message: "No files found" });
    }

    res.json(files.map(f => ({
      id: f._id,
      name: f.name,
      type: f.type,
      size: f.size,
      createdAt: f.createdAt
    })));
  } catch (err) {
    console.error("Search error:", err);
    res.status(500).json({ error: "Search failed" });
  }
});


app.get("/download/:id", async (req, res) => {
  try {
    const file = await FileItem.findById(req.params.id);

    if (!file) {
      return res.status(404).json({ message: "File not found" });
    }

    res.set({
      "Content-Type": file.type,
      "Content-Disposition": `attachment; filename="${file.name}"`,
    });

    res.send(file.data);
  } catch (err) {
    console.error("Download error:", err);
    res.status(500).json({ error: "Download failed" });
  }
});


mongoose.connect(MONGODB_URI,{ useNewUrlParser: true, useUnifiedTopology: true })
.then(()=>{
    console.log("MongoDB connected");
    app.listen(PORT, () => {
  console.log(`Example app listening at http://localhost:${PORT}`);
});
})


