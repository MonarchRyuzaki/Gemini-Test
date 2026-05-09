export const geminiPrompt = `Analyze the media file and return a detailed analysis in JSON format. 

If it's an image: describe the scene, colors, notable features, and any visible text.

If it's a video: combine both the visual and audio content into a unified description. Summarize key actions, spoken content (translated if in a non-English language), tone of voice, and the relationship between the visuals and the narration. Do not describe visuals and audio separately — they must be integrated into a cohesive analysis.

If it's an audio file: summarize the key points, themes, tone, and any emotional elements conveyed through speech or sound.

Return the result as a pure JSON object with the following fields:
- description: a detailed, integrated analysis of the media content
- summary: a short overview capturing the main idea
- insights: notable observations, tone, purpose, style, or context
- topics: an array of key themes or subjects

Do not include markdown, triple backticks, or any extra formatting. Return only the raw JSON object.`;
