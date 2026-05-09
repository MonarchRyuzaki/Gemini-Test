import dotenv from "dotenv";
import express, { json, urlencoded } from "express";
import fs from "fs/promises";
import path from "path";
import { mediaQueue } from "./bullmq.js";
import { geminiPrompt } from "./constant.js";
import { getGeminiResponse, getGeminiResponseOnText } from "./gemini.js";
import { uploadMedia } from "./multer.js";
import { supabase, uploadFile } from "./supabase.js";
dotenv.config();

const PORT = process.env.PORT || 3000;
const app = express();
app.use(json());
app.use(urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.send("Hello World");
});

/**
 * Media Processing Flow (for image/audio/video):
 *
 * 1. Accept media file via API (Multer handles parsing).
 * 2. If file size <= 20MB:
 *    - Use base64 and Gemini's `inlineData` to process directly.
 * 3. If file size > 20MB:
 *    - Upload to Gemini via `files.upload()` and get a URI.
 *    - Cloudinary is skipped for Gemini since external URLs are not supported.
 * 4. Once Gemini generates the output:
 *    - Push a job to a background queue (e.g., Redis).
 *    - Job contains metadata, base64 (optional), Gemini output, etc.
 * 5. A separate worker picks up the job:
 *    - Handles final DB write for persistence and retry logic.
 *
 * This design ensures:
 * - Fast response to the client (non-blocking)
 * - Scalable processing of large files
 * - Clean separation of concerns between upload, AI processing, and storage
 */
app.post("/analyze-media", uploadMedia.single("media"), async (req, res) => {
  let tempPath = null;
  if (!req.file) {
    return res.status(400).send({
      message: "No file uploaded",
    });
  }
  try {
    const file = req.file;

    // Use the unified function - it automatically handles file size
    const geminiResult = await getGeminiResponse({
      fileBuffer: file.buffer,
      mimeType: file.mimetype,
      fileName: file.originalname,
    });

    // Optional: Upload to Cloudinary if needed
    // const fileBufferBase64 = file.buffer.toString("base64");
    // const resourceType = file.mimetype.startsWith("image/") ? "image" : "video";
    // const cloudinaryResult = await uploadToCloudinary(fileBufferBase64, {
    //   mimeType: file.mimetype,
    //   resourceType,
    //   publicId: `${Date.now()}-${file.originalname}`,
    // });
    if (!geminiResult?.candidates?.[0]?.content?.parts?.[0]?.text) {
      throw new Error("Invalid Gemini response structure");
    }
    const responseText = geminiResult.candidates[0].content.parts[0].text;
    let response;

    try {
      response = JSON.parse(responseText);
    } catch (parseError) {
      throw new Error(
        `Failed to parse Gemini response as JSON: ${parseError.message}`
      );
    }
    const tempDir = path.join(process.cwd(), "temp");
    await fs.mkdir(tempDir, { recursive: true });
    tempPath = path.join("temp", `${Date.now()}-${file.originalname}`);
    await fs.writeFile(tempPath, file.buffer);
    const result = {
      file: {
        path: tempPath,
        mimeType: file.mimetype,
        name: file.originalname,
        size: file.size,
        mediaType: file.mimetype.startsWith("image/")
          ? "image"
          : file.mimetype.startsWith("video/")
          ? "video"
          : "audio",
      },
      prompt: geminiPrompt,
      geminiResponse: response,
      metadata: {
        createdAt: new Date().toISOString(),
        source: "analyze-media-endpoint",
        modelUsed: "gemini-2.5-flash",
        status: "success",
      },
    };

    await mediaQueue.add("process-job", result, {
      attempts: 3,
      backoff: {
        type: "exponential",
        delay: 1000, // 1 second
      },
    });

    res.status(200).send({
      message: "File analyzed successfully",
      result: {
        gemini: response,
        // cloudinary: cloudinaryResult, // if using Cloudinary
      },
    });
  } catch (error) {
    console.error("Error processing media:", error);

    if (tempPath) {
      try {
        await fs.unlink(tempPath);
      } catch (cleanupError) {
        console.error("Failed to cleanup temp file:", cleanupError);
      }
    }
    res.status(500).send({
      message: "Error processing media",
      error: error.message,
    });
  }
});
let count = 0;
app.post("/upload-file", uploadFile.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file provided." });
    }
    // Give each file a unique name
    const filename = `${Date.now()}_Upload_${count++}`;

    // Upload buffer to Supabase
    const { data, error } = await supabase.storage
      .from("uploads")
      .upload(filename, req.file.buffer, {
        contentType: req.file.mimetype,
        upsert: false, // don't overwrite existing
      });
    if (error) throw error;

    // Generate a public URL
    const publicData = supabase.storage.from("uploads").getPublicUrl(data.path);

    res.json({ url: publicData.data.publicUrl });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.post("/feedback-analysis", async (req, res) => {
  const { feedback, jobId } = req.body;
  if (!feedback || !jobId) {
    return res.status(400).json({ error: "Feedback and jobId are required." });
  }

  try {
    // Here you would typically save the feedback to a database
    // For demonstration, we'll just log it
    console.log(`Feedback for job ${jobId}:`, feedback);
    const geminiResult = await getGeminiResponseOnText(feedback);
    const responseText = geminiResult.candidates[0].content.parts[0].text;
    let response;

    try {
      response = JSON.parse(responseText);
    } catch (parseError) {
      throw new Error(
        `Failed to parse Gemini response as JSON: ${parseError.message}`
      );
    }

    // Respond with success
    res.status(200).json({ message: "Feedback received successfully.", response });
  } catch (error) {
    console.error("Error saving feedback:", error);
    res.status(500).json({ error: "Failed to save feedback." });
  }
});
app.listen(PORT, async () => {
  console.log(`Server is running on port ${PORT}`);
});

{
  /* <iframe
        src='https://docs.google.com/gview?url=  https://ppgpbyqnfeadortshxxr.supabase.co/storage/v1/object/public/uploads/1751005342855_Upload_1  &embedded=true'
        style={{ width: '100%', height: '600px' }}
        frameBorder='0'
        title='Document Preview'
      ></iframe>
      <a
        href='   https://ppgpbyqnfeadortshxxr.supabase.co/storage/v1/object/public/uploads/1751005342855_Upload_1   '
        download='dummy.pdf'
      >
        Download PDF
      </a> */
}
