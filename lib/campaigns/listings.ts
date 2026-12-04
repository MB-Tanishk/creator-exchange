export const niches = {
  arts: "Arts", education: "Education", lifestyle: "Lifestyle", technology: "Technology", other: "Other",
};

export const languages = {
  en: "English", hi: "Hindi", bn: "Bengali", mr: "Marathi", ta: "Tamil", te: "Telugu", other: "Other",
};

export const platforms = {
  instagram: "Instagram", facebook: "Facebook", youtube: "YouTube",
};

export function readChoice<T extends Record<string, string>>(choices: T, value: unknown) {
  return typeof value === "string" && Object.hasOwn(choices, value) ? value as keyof T & string : null;
}

export function parsePostLink(input: string) {
  if (input.length > 2048) return null;

  let url: URL;
  try {
    url = new URL(input);
  } catch {
    return null;
  }

  if (url.protocol !== "https:" || url.port || url.username || url.password) return null;

  const host = url.hostname.replace(/^www\./, "");
  const path = url.pathname.replace(/\/$/, "");

  if (host === "instagram.com" && /^\/(p|reel)\/[A-Za-z0-9_-]{1,100}$/.test(path)) {
    return { platform: "instagram", canonical_url: `https://www.instagram.com${path}/` };
  }

  if (host === "facebook.com" || host === "m.facebook.com") {
    if (/^\/([A-Za-z0-9._-]{1,100}\/posts\/[A-Za-z0-9]{1,100}|reel\/[0-9]{1,40})$/.test(path)) {
      return { platform: "facebook", canonical_url: `https://www.facebook.com${path}` };
    }
  }

  let videoId: string | null = null;
  if (host === "youtu.be") videoId = path.slice(1);
  if (host === "youtube.com" || host === "m.youtube.com") {
    videoId = path === "/watch" ? url.searchParams.get("v") : /^\/shorts\/([^/]+)$/.exec(path)?.[1] ?? null;
  }

  if (videoId && /^[A-Za-z0-9_-]{11}$/.test(videoId)) {
    return { platform: "youtube", canonical_url: `https://www.youtube.com/watch?v=${videoId}` };
  }
  return null;
}
