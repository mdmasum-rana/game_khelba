import { NextRequest, NextResponse } from "next/server";

import prisma from "@/libs/prisma.db";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const id = searchParams.get("id");

  if (id) {
    const user = await prisma.user.findUnique({
      where: {
        id: id,
      },
      include: {
        statistics: {
          include: {
            Tournaments: {
              include: {
                teams: {
                  include: {
                    players: true,
                  },
                },
                game: true,
                winnersPrice: true,
              },
            },
          },
        },
      },
    });
    return NextResponse.json({
      success: true,
      message: "Data fetched successfully",
      users: user,
    });
  }

  const users = await prisma.user.findMany();
  return NextResponse.json(users);
}
