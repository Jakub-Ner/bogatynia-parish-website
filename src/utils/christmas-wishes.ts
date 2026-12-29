export const BLOB_BASE_URL = "https://hhuvw60wkv08yr9b.public.blob.vercel-storage.com";
export const FALLBACK_CHRISTMAS_WISHES_IMAGE = "/uploads/christmas-wishes.png";

export interface ChristmasWishesData {
  title: string;
  date: Date;
  image: string | null;
  draft: boolean;
}

export interface ChristmasWishes {
  data: ChristmasWishesData;
  content: string;
}

interface ParsedFrontmatter {
  data: Record<string, string>;
  content: string;
}

function parseFrontmatter(markdownContent: string): ParsedFrontmatter {
  const match = markdownContent.match(/^---\s*\r?\n([\s\S]*?)\r?\n---\s*\r?\n?([\s\S]*)$/);
  if (!match) {
    return { data: {}, content: markdownContent.trim() };
  }

  const data: Record<string, string> = {};
  for (const line of match[1].split(/\r?\n/)) {
    const separatorIndex = line.indexOf(":");
    if (separatorIndex === -1) continue;

    const key = line.slice(0, separatorIndex).trim();
    let value = line.slice(separatorIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    data[key] = value;
  }

  return { data, content: match[2].trim() };
}

export function parseChristmasWishes(markdownContent: string): ChristmasWishes {
  const { data, content } = parseFrontmatter(markdownContent);
  const parsedDate = data.date ? new Date(data.date) : new Date();

  return {
    data: {
      title: data.title || "Życzenia Bożonarodzeniowe",
      date: Number.isNaN(parsedDate.getTime()) ? new Date() : parsedDate,
      image: data.image?.trim() || null,
      draft: data.draft === "true",
    },
    content,
  };
}

export async function fetchChristmasWishes(): Promise<ChristmasWishes | null> {
  try {
    const url = `${BLOB_BASE_URL}/christmas-wishes/christmas-wishes.md`;
    console.log("Fetching Christmas wishes from blob storage:", url);
    const response = await fetch(url, { cache: "no-store" });

    if (!response.ok) {
      if (response.status === 404) {
        console.log("No Christmas wishes found in blob storage");
        return null;
      }
      throw new Error(`Failed to fetch Christmas wishes: ${response.statusText}`);
    }

    const wishes = parseChristmasWishes(await response.text());
    if (wishes.data.draft) {
      return null;
    }

    return wishes;
  } catch (error) {
    console.error("Error fetching Christmas wishes from blob storage:", error);
    return null;
  }
}
