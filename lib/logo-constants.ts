export const LOGO_MAX_BYTES = 2 * 1024 * 1024;
export const LOGO_MIN_WIDTH = 400;
export const LOGO_MAX_WIDTH = 1000;
export const LOGO_MIN_ASPECT = 0.5;
export const LOGO_MAX_ASPECT = 5;
export const LOGO_MIN_SIDE_AFTER_TRIM = 32;

export const LOGO_INPUT_ACCEPT = "image/png,image/jpeg,image/svg+xml";

export function isAllowedLogoInputType(mime: string): boolean {
  return (
    mime === "image/png" ||
    mime === "image/jpeg" ||
    mime === "image/jpg" ||
    mime === "image/svg+xml"
  );
}

/** Client-side width probe for raster files (SVG skipped — server converts). */
export function readImageWidth(file: File): Promise<number | null> {
  if (file.type === "image/svg+xml") return Promise.resolve(null);
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img.naturalWidth || null);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(null);
    };
    img.src = url;
  });
}
