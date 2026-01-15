// app/actions/init-payload.ts
"use server";

import { getPayload } from "payload";
import config from "@payload-config";

let isInitialized = false;
let initPromise: Promise<boolean> | null = null;

export async function initializePayload() {
  if (isInitialized) return true;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    try {
      console.log("🔄 Initializing Payload...");

      // Option A: Just get payload and do a query
      const payload = await getPayload({ config });
      await payload.find({
        collection: "scenes",
        limit: 1,
        depth: 0,
      });

      console.log("✅ Payload initialized successfully");
      isInitialized = true;
      return true;
    } catch (error) {
      console.error("❌ Payload initialization error:", error);
      initPromise = null;
      return false;
    }
  })();

  return initPromise;
}
