import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";

const allowedTags = new Set([
  "faculty",
  "departments",
  "programs",
  "careers",
  "events",
  "news",
  "faqs",
  "resources",
  "questionnaire",
  "statistics",
  "audit",
  "static",
]);

export async function POST(request) {
  const secret = process.env.REVALIDATE_SECRET;
  const provided =
    request.headers.get("x-revalidate-secret") ||
    request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");

  if (!secret) {
    return NextResponse.json(
      { ok: false, error: "REVALIDATE_SECRET is not configured." },
      { status: 503 },
    );
  }
  if (provided !== secret) {
    return NextResponse.json({ ok: false, error: "Unauthorized." }, { status: 401 });
  }

  let body = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const requested = body.tag ? [body.tag] : Array.isArray(body.tags) ? body.tags : [];
  const tags = requested.filter((tag) => typeof tag === "string" && allowedTags.has(tag));

  if (tags.length === 0) {
    return NextResponse.json(
      { ok: false, error: "Provide a valid tag or tags array.", allowed: [...allowedTags] },
      { status: 400 },
    );
  }

  for (const tag of tags) revalidateTag(tag, "max");

  return NextResponse.json({ ok: true, revalidated: tags });
}
