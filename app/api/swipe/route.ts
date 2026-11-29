import { Prisma } from "../../../app/generated/prisma/client";
import { prisma } from "../../lib/prisma";

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return Response.json({ error: "Invalid request body" }, { status: 400 });
  }

  const { profileId, action } = body as Record<string, unknown>;

  if (
    typeof profileId !== "string" ||
    profileId.trim().length === 0 ||
    (action !== "LIKE" && action !== "PASS")
  ) {
    return Response.json({ error: "Invalid request body" }, { status: 400 });
  }

  try {
    const profile = await prisma.profile.findUnique({
      where: { id: profileId },
      select: { likedCurrentUser: true },
    });

    if (!profile) {
      return Response.json({ error: "Profile not found" }, { status: 404 });
    }

    await prisma.swipe.create({
      data: { profileId, action },
    });

    return Response.json({
      success: true,
      matched: action === "LIKE" && profile.likedCurrentUser,
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return Response.json(
        { error: "A swipe for this profile already exists" },
        { status: 409 },
      );
    }

    console.error("Failed to process swipe:", error);

    return Response.json({ error: "Failed to process swipe" }, { status: 500 });
  }
}
