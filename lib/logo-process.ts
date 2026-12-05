import sharp from "sharp";
import {
  isAllowedLogoInputType,
  LOGO_MAX_ASPECT,
  LOGO_MAX_BYTES,
  LOGO_MAX_WIDTH,
  LOGO_MIN_ASPECT,
  LOGO_MIN_SIDE_AFTER_TRIM,
  LOGO_MIN_WIDTH,
} from "@/lib/logo-constants";

export type ProcessedLogo = {
  bytes: Buffer;
  contentType: "image/png" | "image/jpeg";
  extension: "png" | "jpg";
  width: number;
  height: number;
};

const EMPTY_ERROR = "That image looks empty. Try another file.";
const SHAPE_ERROR =
  "Use a logo that isn't so wide or so tall. It needs to fit a small space on the report.";

/**
 * Validate + normalise a logo upload.
 * SVG is rasterised to PNG. Output is always PNG or JPEG.
 * Order: type/size → decode → min width → trim → empty/aspect → max width → encode.
 */
export async function processLogoUpload(
  file: File,
): Promise<{ ok: true; logo: ProcessedLogo } | { ok: false; error: string }> {
  if (!isAllowedLogoInputType(file.type)) {
    return { ok: false, error: "Use a PNG, JPG, or SVG image." };
  }
  if (file.size > LOGO_MAX_BYTES) {
    return { ok: false, error: "Logo must be 2 MB or smaller." };
  }

  const input = Buffer.from(await file.arrayBuffer());
  const isSvg = file.type === "image/svg+xml";
  const isJpeg = file.type === "image/jpeg" || file.type === "image/jpg";

  try {
    // 1–2. Decode; SVG → PNG first (never store SVG).
    let working: Buffer;
    if (isSvg) {
      working = await sharp(input, {
        density: 300,
        limitInputPixels: 50_000_000,
      })
        .png()
        .toBuffer();
      if (working.length > LOGO_MAX_BYTES) {
        return {
          ok: false,
          error: "Logo must be 2 MB or smaller after conversion.",
        };
      }
    } else {
      // Force a decode so corrupt files fail here.
      await sharp(input, { limitInputPixels: 50_000_000 }).metadata();
      working = input;
    }

    // 3. Minimum width on decoded image, before trimming.
    const beforeTrim = await sharp(working).metadata();
    const widthBefore = beforeTrim.width ?? 0;
    if (widthBefore < LOGO_MIN_WIDTH) {
      return {
        ok: false,
        error: `Logo must be at least ${LOGO_MIN_WIDTH} px wide.`,
      };
    }

    // 4. Trim empty borders (transparent edges for PNG; uniform bg for JPEG).
    let trimmed: Buffer;
    try {
      trimmed = await sharp(working).trim({ threshold: 10 }).toBuffer();
    } catch {
      // sharp throws when trim removes the entire image
      return { ok: false, error: EMPTY_ERROR };
    }

    const afterTrim = await sharp(trimmed).metadata();
    const tw = afterTrim.width ?? 0;
    const th = afterTrim.height ?? 0;

    // 5. Empty / too-small after trim.
    if (
      tw < LOGO_MIN_SIDE_AFTER_TRIM ||
      th < LOGO_MIN_SIDE_AFTER_TRIM
    ) {
      return { ok: false, error: EMPTY_ERROR };
    }

    // 6. Aspect ratio after trimming.
    const aspect = tw / th;
    if (aspect < LOGO_MIN_ASPECT || aspect > LOGO_MAX_ASPECT) {
      return { ok: false, error: SHAPE_ERROR };
    }

    // 7–8. Cap width (never enlarge), then encode as PNG or JPEG.
    const contentType = isSvg || !isJpeg ? "image/png" : "image/jpeg";
    const extension = contentType === "image/png" ? "png" : "jpg";

    const resized = sharp(trimmed).resize({
      width: LOGO_MAX_WIDTH,
      withoutEnlargement: true,
    });
    const bytes =
      contentType === "image/jpeg"
        ? await resized.jpeg({ quality: 92 }).toBuffer()
        : await resized.png().toBuffer();
    const outMeta = await sharp(bytes).metadata();

    return {
      ok: true,
      logo: {
        bytes,
        contentType,
        extension,
        width: outMeta.width ?? tw,
        height: outMeta.height ?? th,
      },
    };
  } catch {
    return { ok: false, error: "Could not read that image. Try another file." };
  }
}
