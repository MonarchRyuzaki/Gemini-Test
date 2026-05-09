import multer from "multer";

const defaultImageConfig = {
  maxFileSize: 5 * 1024 * 1024, // 5 MB
  allowedMimeTypes: ["image/jpeg", "image/png", "image/jpg", "image/webp"],
  errorMessage: "Only JPG, JPEG, PNG, and WebP images are allowed!",
};

const defaultVideoConfig = {
  maxFileSize: 100 * 1024 * 1024, // 100 MB
  allowedMimeTypes: ["video/mp4", "video/mpeg", "video/webm", "video/ogg"],
  errorMessage: "Only MP4, WebM, OGG videos are allowed!",
};

const defaultAudioConfig = {
  maxFileSize: 20 * 1024 * 1024, // 20 MB
  allowedMimeTypes: ["audio/mpeg", "audio/mp3", "audio/wav", "audio/ogg"],
  errorMessage: "Only MP3, WAV, or OGG audio files are allowed!",
};

const createUploadMiddleware = (config) => {
  return multer({
    storage: multer.memoryStorage(),
    limits: {
      fileSize: config.maxFileSize,
    },
    fileFilter: (req, file, cb) => {
      if (config.allowedMimeTypes.includes(file.mimetype)) {
        cb(null, true);
      } else {
        cb(new Error(config.errorMessage), false);
      }
    },
  });
};

export const uploadImage = createUploadMiddleware(defaultImageConfig);
export const uploadVideo = createUploadMiddleware(defaultVideoConfig);
export const uploadAudio = createUploadMiddleware(defaultAudioConfig);

export const uploadMedia = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 }, // max 15MB for any file
  fileFilter: (req, file, cb) => {
    const allAllowedTypes = [
      // image
      "image/jpeg", "image/png", "image/jpg", "image/webp",
      // video
      "video/mp4", "video/mpeg", "video/webm", "video/ogg",
      // audio
      "audio/mpeg", "audio/mp3", "audio/wav", "audio/ogg",
    ];

    if (allAllowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Unsupported media file type."), false);
    }
  },
});


