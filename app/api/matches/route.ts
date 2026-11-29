import { prisma } from "../../lib/prisma";

export async function GET() {
  try {
    const matches = await prisma.profile.findMany({
      where: {
        likedCurrentUser: true,
        swipes: {
          some: { action: "LIKE" },
        },
      },
      select: {
        id: true,
        name: true,
        age: true,
        photo: true,
        bio: true,
        city: true,
        interests: true,
      },
    });

    return Response.json({ matches });
  } catch (error) {
    console.error("Failed to fetch matches:", error);

    return Response.json({ error: "Failed to fetch matches" }, { status: 500 });
  }
}
