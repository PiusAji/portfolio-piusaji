import { getPayload } from "payload";
import config from "@payload-config";
import { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const sceneType = searchParams.get("sceneType");

    if (!sceneType) {
      return Response.json({ error: "sceneType is required" }, { status: 400 });
    }

    const payload = await getPayload({ config });

    const result = await payload.find({
      collection: "scenes",
      where: {
        sceneType: {
          equals: sceneType,
        },
      },
      depth: 3,
    });

    console.log(`✅ Fetched ${sceneType} with full depth:`, result.docs[0]);

    return Response.json(result);
  } catch (error: any) {
    console.error("API Error:", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}
