// Keep production videos outside Hostinger's deployment output. Hostinger replaces
// the app's public_html files on each deployment, while this immutable GitHub
// snapshot keeps the original videos available independently of that output.
const hostedMediaBase = (import.meta.env.VITE_MEDIA_BASE_URL || "").replace(/\/+$/, "");
const githubMediaBase =
  "https://raw.githubusercontent.com/thirty9studio/thirty9-studio/61700d38e84725659304cbffee5295cc09a4da70/src/assets/images/projects";

const githubVideoPaths: Record<string, string> = {
  "logo-project.mp4": "logo-project.mp4",
  "website-project.mp4": "website-project.mp4",
  "aluslimindia.mp4": "Websites/aluslimindia.mp4",
  "Istreetnetwork.mp4": "Websites/Istreetnetwork.mp4",
  "Pathshala.mp4": "Websites/Pathshala.mp4",
  "Kliq.mp4": "Websites/Kliq.mp4",
  "Medinovation.mp4": "Websites/Medinovation.mp4",
};

export function mediaVideo(filename: string): string {
  if (import.meta.env.DEV) return `/media/${filename}`;

  if (hostedMediaBase) return `${hostedMediaBase}/${filename}`;

  const videoPath = githubVideoPaths[filename] ?? filename;
  return `${githubMediaBase}/${videoPath}`;
}
