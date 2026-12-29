import matter from "gray-matter";

export interface PlanKoledyData {
  title: string;
  date: Date;
  featured: boolean;
  draft: boolean;
}

export interface PlanKoledy {
  data: PlanKoledyData;
  content: string;
}

const BLOB_BASE_URL = "https://hhuvw60wkv08yr9b.public.blob.vercel-storage.com";

// Plan kolędy is shown starting with December.
export function isPlanKoledySeason(now: Date = new Date()): boolean {
  return now.getMonth() === 11;
}

export async function fetchPlanKoledy(): Promise<PlanKoledy | null> {
  const now = new Date();
  if (!isPlanKoledySeason(now)) {
    return null;
  }

  const year = now.getFullYear();

  try {
    const url = `${BLOB_BASE_URL}/plan-koledy/${year}.md`;
    console.log("Fetching plan koledy from blob storage:", url);
    const response = await fetch(url);

    if (!response.ok) {
      if (response.status === 404) {
        console.log("No plan koledy found for current year");
        return null;
      }
      throw new Error(`Failed to fetch plan koledy: ${response.statusText}`);
    }

    const markdownContent = await response.text();
    const { data, content } = matter(markdownContent);

    const planKoledy: PlanKoledy = {
      data: {
        title: data.title || "Plan Kolędy",
        date: data.date ? new Date(data.date) : new Date(),
        featured: data.featured ?? false,
        draft: data.draft ?? false,
      },
      content: content.trim(),
    };

    if (planKoledy.data.draft) {
      return null;
    }

    return planKoledy;
  } catch (error) {
    console.error("Error fetching plan koledy from blob storage:", error);
    return null;
  }
}
