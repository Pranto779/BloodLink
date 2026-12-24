import { NextResponse } from "next/server";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB
const ALLOWED_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
]);

interface ImgbbResponse {
  success?: boolean;
  data?: {
    url?: string;
    display_url?: string;
  };
  error?: {
    message?: string;
  };
}

export async function POST(request: Request) {
  const apiKey = process.env.IMGBB_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: "Image upload service is not configured" },
      { status: 500 }
    );
  }

  const formData = await request.formData().catch(() => null);
  const file = formData?.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "No image file provided" },
      { status: 400 }
    );
  }

  if (!ALLOWED_TYPES.has(file.type)) {
    return NextResponse.json(
      { error: "Unsupported image type. Use PNG, JPEG, WebP or GIF." },
      { status: 400 }
    );
  }

  if (file.size === 0) {
    return NextResponse.json(
      { error: "The selected image is empty" },
      { status: 400 }
    );
  }

  if (file.size > MAX_IMAGE_SIZE) {
    return NextResponse.json(
      { error: "Image must be smaller than 5 MB" },
      { status: 400 }
    );
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const base64 = buffer.toString("base64");

    const uploadBody = new FormData();
    uploadBody.append("image", base64);
    uploadBody.append("name", `avatar-${Date.now()}`);

    const response = await fetch(
      `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        body: uploadBody,
      }
    );

    const json = (await response.json().catch(() => null)) as
      | ImgbbResponse
      | null;

    if (!response.ok || !json?.success || !json.data?.url) {
      return NextResponse.json(
        {
          error:
            json?.error?.message ||
            "Failed to upload image to ImgBB. Please try again.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      url: json.data.display_url || json.data.url,
      thumb: json.data.url,
    });
  } catch (error) {
    console.error("ImgBB upload error:", error);

    return NextResponse.json(
      { error: "Failed to upload image. Please try again." },
      { status: 500 }
    );
  }
}
