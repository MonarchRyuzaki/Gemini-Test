import {
  createPartFromUri,
  createUserContent,
  GoogleGenAI,
} from "@google/genai";
import { geminiPrompt } from "./constant.js";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// File size threshold for choosing between inline data and file upload
const FILE_SIZE_THRESHOLD = 20 * 1024 * 1024; // 20 MB

/**
 * Unified Gemini response function that automatically handles file size
 * @param {Object} params - Parameters object
 * @param {Buffer} params.fileBuffer - File buffer
 * @param {string} params.mimeType - MIME type of the file
 * @param {string} [params.fileName] - Optional file name (defaults to "uploaded_file")
 * @param {string} [params.prompt] - Custom prompt (uses default if not provided)
 * @returns {Promise} Gemini API response
 */
export const getGeminiResponse = async ({
  fileBuffer,
  mimeType,
  fileName = "uploaded_file",
  prompt = geminiPrompt,
}) => {
  try {
    const fileSize = fileBuffer.length;

    // For smaller files, use inline data (faster, no file upload needed)
    if (fileSize <= FILE_SIZE_THRESHOLD) {
      const fileBufferBase64 = fileBuffer.toString("base64");

      const contents = [
        {
          inlineData: {
            mimeType,
            data: fileBufferBase64,
          },
        },
        {
          text: prompt,
        },
      ];

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: contents,
      });

      if (response.error) {
        throw new Error(`Gemini API error: ${response.error.message}`);
      }

      return response;
    }
    // For larger files, use file upload method
    else {
      // Create a File-like object from the buffer
      const file = new File([fileBuffer], fileName, { type: mimeType });

      const myfile = await ai.files.upload({
        file: file,
        config: { mimeType },
      });

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: [
          createUserContent([
            createPartFromUri(myfile.uri, myfile.mimeType),
            prompt,
          ]),
        ],
      });

      if (response.error) {
        throw new Error(`Gemini API error: ${response.error.message}`);
      }

      return response;
    }
  } catch (error) {
    console.error("Error in getGeminiResponse:", error);
    throw error;
  }
};

export const getGeminiResponseOnText = async (text) => {
  const prompt = `You are a sentiment analysis assistant.
    When given a piece of feedback, you will:
    1. Compute a sentiment score between –1.0 (extremely negative) and +1.0 (extremely positive), allowing decimals.
    2. Provide a short explanation of why you chose that score.

    Return your answer as valid JSON **and nothing else**, with these two keys:
    - "score": a number between –1 and 1
    - "reasoning": a string explaining the score
    Do not include markdown, triple backticks, or any extra formatting. Return only the raw JSON object.
    Here’s the feedback to analyze:
    "${text}"`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
  });
  return response;
};
