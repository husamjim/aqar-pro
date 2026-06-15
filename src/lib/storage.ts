import { writeFile, mkdir } from "fs/promises";
import { join } from "path";
import { existsSync } from "fs";

/**
 * Uploads an image file to a persistent store.
 * If Cloudinary environment variables are set, it uploads to Cloudinary.
 * Otherwise, it falls back to saving locally in /public/uploads.
 * 
 * @param file The File object from FormData
 * @returns The public URL of the uploaded image
 */
export async function uploadImage(file: File): Promise<string> {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (cloudName && apiKey && apiSecret) {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const base64Data = buffer.toString("base64");
      const fileUri = `data:${file.type};base64,${base64Data}`;

      const timestamp = Math.round(new Date().getTime() / 1000).toString();
      
      // Calculate signature: SHA1 of sorted parameters concatenated with API secret
      const paramsToSign = `timestamp=${timestamp}`;
      const signatureString = `${paramsToSign}${apiSecret}`;
      
      const crypto = await import("crypto");
      const signature = crypto
        .createHash("sha1")
        .update(signatureString)
        .digest("hex");

      const bodyData = new URLSearchParams();
      bodyData.append("file", fileUri);
      bodyData.append("api_key", apiKey);
      bodyData.append("timestamp", timestamp);
      bodyData.append("signature", signature);

      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        {
          method: "POST",
          body: bodyData,
        }
      );

      if (response.ok) {
        const data = await response.json();
        if (data.secure_url) {
          return data.secure_url;
        }
      } else {
        const errJson = await response.json();
        console.warn("Cloudinary API returned error, falling back to local:", errJson);
      }
    } catch (err) {
      console.warn("Cloudinary upload failed, falling back to local storage:", err);
    }
  }

  // Local storage fallback
  const uploadDir = join(process.cwd(), "public", "uploads");
  if (!existsSync(uploadDir)) {
    await mkdir(uploadDir, { recursive: true });
  }

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
  const filepath = join(uploadDir, filename);

  await writeFile(filepath, buffer);
  return `/uploads/${filename}`;
}
