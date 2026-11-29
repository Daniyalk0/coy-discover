import { prisma } from "../../lib/prisma";

export async function GET() {
  try {
    const profiles = await prisma.profile.findMany({
      where: {
        swipes: {
          none: {},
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

    return Response.json({ profiles });
  } catch (error) {
    console.error("Failed to fetch feed profiles:", error);

    return Response.json(
      { error: "Failed to fetch feed profiles" },
      { status: 500 },
    );
  }
}
