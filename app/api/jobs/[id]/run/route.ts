import { NextRequest } from "next/server";
import { waitUntil } from "@vercel/functions";
import { nextError, nextSuccess } from "@/lib/nextUtils";
import { isJobSecret, runJobSlice } from "@/lib/jobs/engine";

// One slice of a background job. Server-to-server only (lib/jobs/engine.ts).
// Replies at once and works in the background, so the slice that kicked this
// one isn't kept alive (and billed) while it waits. 60 s, the Hobby plan's
// limit without Fluid compute (a higher value fails the deploy): a slice
// works for ~20 s (SLICE_MS) and hands on, so it never needs more.
export const maxDuration = 60;

export const POST = async (req: NextRequest, { params }: { params: { id: string } }) => {
  if (!isJobSecret(req.headers.get("x-job-secret"))) return nextError("Not allowed", 403);
  waitUntil(runJobSlice(params.id, req.nextUrl.origin).catch((err) => console.error("job slice failed", params.id, err)));
  return nextSuccess({ accepted: true }, 202);
};
