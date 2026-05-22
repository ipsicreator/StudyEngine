export type StudyEngineLinks = {
  consultPath: string;
  consultUrl: string | null;
  ebookApplyUrl: string | null;
  instagramUrl: string | null;
};

function normalizeHttps(url: string | undefined): string | null {
  const u = String(url ?? "").trim();
  if (!u) return null;
  if (!u.startsWith("https://")) return null;
  // If an editor link is provided for Google Forms, convert to a public view URL.
  if (u.startsWith("https://docs.google.com/forms/") && u.includes("/edit")) {
    return u.replace(/\/edit.*$/i, "/viewform");
  }
  return u;
}

export function getStudyEngineLinks(): StudyEngineLinks {
  return {
    consultPath: "/study-engine/consult",
    consultUrl: normalizeHttps(process.env.NEXT_PUBLIC_CONSULT_URL),
    ebookApplyUrl: normalizeHttps(process.env.NEXT_PUBLIC_EBOOK_APPLY_URL) ?? normalizeHttps(process.env.NEXT_PUBLIC_CONSULT_URL),
    instagramUrl: normalizeHttps(process.env.NEXT_PUBLIC_INSTAGRAM_URL),
  };
}
