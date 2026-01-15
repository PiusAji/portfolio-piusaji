import { getPayload } from "payload";
import config from "@payload-config";
import { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const payload = await getPayload({ config });

    const result = await payload.find({
      collection: "projects",
      depth: 3, // This populates mainImage, techStack, and their nested relationships
      limit: 100,
    });

    console.log(`✅ Fetched ${result.docs.length} projects with full depth`);

    // Log first project to verify structure
    if (result.docs[0]) {
      console.log("📦 Sample project structure:", {
        title: result.docs[0].title,
        mainImage: result.docs[0].mainImage,
        techStack: result.docs[0].techStack?.map((t: any) => ({
          name: t.name,
          icon: t.icon,
        })),
      });
    }

    return Response.json(result);
  } catch (error: any) {
    console.error("API Error:", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}
