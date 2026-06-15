import { NextResponse } from "next/server";
import { uploadImage } from "@/lib/storage";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const files = formData.getAll("files") as File[];

    if (!files || files.length === 0) {
      return NextResponse.json({ error: "No files provided" }, { status: 400 });
    }

    const uploadedUrls: string[] = [];

    for (const file of files) {
      // Validate type
      if (!file.type.startsWith("image/")) {
        continue;
      }

      // Limit size to 5MB
      if (file.size > 5 * 1024 * 1024) {
        continue;
      }

      try {
        const url = await uploadImage(file);
        uploadedUrls.push(url);
      } catch (err: any) {
        console.error("Single file upload error:", err);
      }
    }

    if (uploadedUrls.length === 0) {
      return NextResponse.json(
        { error: "No valid images uploaded. Max 5MB per image, images only." },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true, urls: uploadedUrls });
  } catch (error: any) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: "Upload failed", message: error.message },
      { status: 500 }
    );
  }
}

