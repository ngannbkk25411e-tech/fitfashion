import Replicate from "replicate";

export const runtime = "nodejs";
export const maxDuration = 60;

// Pinned IDM-VTON model version so model changes do not silently alter results.
const IDM_VTON_VERSION =
  "0513734a452173b8173e907e3a59d19a36266e55b48528559432bd21c7d7e985";
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/png", "image/jpeg", "image/webp"]);
const ALLOWED_CATEGORIES = new Set(["upper_body", "lower_body", "dresses"]);

function jsonError(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

function getReplicateClient() {
  const token = process.env.REPLICATE_API_TOKEN;
  if (!token) {
    throw new Error("Thiếu REPLICATE_API_TOKEN. Hãy thêm API token trong Environment Variables của Vercel.");
  }
  return new Replicate({ auth: token });
}

function isUploadedImage(value: FormDataEntryValue | null): value is File {
  return typeof File !== "undefined" && value instanceof File;
}

function validateImage(file: File, fieldName: string): string | null {
  if (!ALLOWED_TYPES.has(file.type)) {
    return fieldName + " phải là ảnh PNG, JPG hoặc WebP.";
  }
  if (file.size === 0) return fieldName + " đang trống.";
  if (file.size > MAX_IMAGE_BYTES) {
    return fieldName + " vượt quá giới hạn 8 MB.";
  }
  return null;
}

function extractImageUrl(output: unknown): string | null {
  if (typeof output === "string" && output.startsWith("http")) return output;

  if (Array.isArray(output)) {
    for (const item of output) {
      const url = extractImageUrl(item);
      if (url) return url;
    }
  }

  if (output && typeof output === "object") {
    const value = output as { url?: unknown; image?: unknown };
    if (typeof value.url === "string" && value.url.startsWith("http")) return value.url;
    if (value.image) return extractImageUrl(value.image);
  }

  return null;
}

export async function POST(request: Request) {
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return jsonError("Dữ liệu ảnh gửi lên không hợp lệ.", 400);
  }

  const humanImage = formData.get("human_img");
  const garmentImage = formData.get("garm_img");
  const garmentDescription = String(formData.get("garment_des") ?? "").trim().slice(0, 300);
  const category = String(formData.get("category") ?? "upper_body");

  if (!isUploadedImage(humanImage) || !isUploadedImage(garmentImage)) {
    return jsonError("Thiếu human_img hoặc garm_img.", 400);
  }

  const humanError = validateImage(humanImage, "Ảnh mannequin");
  if (humanError) return jsonError(humanError, 400);
  const garmentError = validateImage(garmentImage, "Ảnh trang phục");
  if (garmentError) return jsonError(garmentError, 400);
  if (!ALLOWED_CATEGORIES.has(category)) {
    return jsonError("Loại trang phục không được hỗ trợ.", 400);
  }

  try {
    const replicate = getReplicateClient();

    // The Replicate SDK uploads Blob/File inputs securely and passes their
    // resulting hosted URLs to the prediction API. The API token stays here
    // on the server and is never sent to the browser.
    const humanBlob = new Blob([await humanImage.arrayBuffer()], { type: humanImage.type });
    const garmentBlob = new Blob([await garmentImage.arrayBuffer()], { type: garmentImage.type });

    const prediction = await replicate.predictions.create({
      version: IDM_VTON_VERSION,
      input: {
        human_img: humanBlob,
        garm_img: garmentBlob,
        garment_des: garmentDescription || "selected fashion garment",
        category,
        steps: 30,
        crop: true,
      },
    });

    return Response.json({
      predictionId: prediction.id,
      status: prediction.status,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Không thể kết nối Replicate.";
    console.error("IDM-VTON prediction creation failed:", message);

    if (message.includes("REPLICATE_API_TOKEN")) {
      return jsonError(message, 503);
    }

    // Replicate returns HTTP 402 when the account has no remaining credit.
    // Surface the actual billing issue instead of asking users to debug a
    // token that is already authenticating successfully.
    if (message.includes("Insufficient credit") || /status 402\\b/.test(message)) {
      return jsonError(
        "Tài khoản Replicate đã kết nối thành công nhưng không đủ credit để chạy IDM-VTON. Hãy nạp credit tại https://replicate.com/account/billing#billing rồi thử lại.",
        402,
      );
    }

    if (/status 401\\b|status 403\\b/.test(message)) {
      return jsonError(
        "Replicate từ chối API token. Hãy kiểm tra REPLICATE_API_TOKEN trong Vercel Environment Variables.",
        401,
      );
    }

    return jsonError("Không thể khởi tạo IDM-VTON. Vui lòng kiểm tra kết nối Replicate và thử lại.", 502);
  }
}

export async function GET(request: Request) {
  const predictionId = new URL(request.url).searchParams.get("predictionId");
  if (!predictionId || !/^[a-zA-Z0-9_-]{1,100}$/.test(predictionId)) {
    return jsonError("Thiếu hoặc sai mã prediction.", 400);
  }

  try {
    const replicate = getReplicateClient();
    const prediction = await replicate.predictions.get(predictionId);
    const status = prediction.status;

    if (status === "succeeded") {
      const imageUrl = extractImageUrl(prediction.output);
      if (!imageUrl) return jsonError("IDM-VTON đã chạy xong nhưng không trả về URL ảnh.", 502);
      return Response.json({ status, imageUrl });
    }

    if (status === "failed" || status === "canceled") {
      return Response.json({
        status,
        error: prediction.error || "IDM-VTON không thể tạo ảnh thử đồ.",
      });
    }

    return Response.json({ status });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Không thể kiểm tra prediction.";
    console.error("IDM-VTON prediction status failed:", message);
    if (message.includes("REPLICATE_API_TOKEN")) return jsonError(message, 503);
    return jsonError("Không thể kiểm tra trạng thái xử lý ảnh.", 502);
  }
}
