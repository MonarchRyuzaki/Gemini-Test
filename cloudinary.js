import { v2 as cloudinary } from "cloudinary";
import dotenv from "dotenv";

dotenv.config();
cloudinary.config({
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  secure: true,
});

const defaultUploadOptions = {
  folder: "uploads",
};

export const uploadToCloudinary = async (
  fileBufferBase64,
  options = {}
) => {
  try {
    const config = { ...defaultUploadOptions, ...options };

    const dataUri = `data:${config.mimeType};base64,${fileBufferBase64}`;

    const uploadOptions = {
      folder: config.folder,
      resource_type: config.resourceType,
    };

    if (config.publicId) {
      uploadOptions.public_id = config.publicId;
    }

    const result = await cloudinary.uploader.upload(dataUri, uploadOptions);

    return {
      url: result.secure_url,
      public_id: result.public_id,
    };
  } catch (error) {
    console.error("Error uploading to Cloudinary:", error);
    throw new Error("Failed to upload image");
  }
};

export default cloudinary;
