const mediaBase = (import.meta.env.VITE_MEDIA_BASE_URL || "/media").replace(/\/+$/, "");

export function mediaVideo(filename: string): string {
  return `${mediaBase}/${filename}`;
}
