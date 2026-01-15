// app/api/health/route.ts
import { getPayload } from "payload";
import config from "@payload-config";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const payload = await getPayload({ config });

    // Quick query to ensure DB is connected
    const result = await payload.find({
      collection: "scenes",
      limit: 1,
      depth: 0,
    });

    return Response.json({
      status: "ok",
      timestamp: new Date().toISOString(),
      connected: true,
    });
  } catch (error: any) {
    return Response.json(
      {
        status: "error",
        message: error.message,
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}
