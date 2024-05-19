import { NextRequest, NextResponse } from "next/server";
import prisma from "@/libs/prisma.db";
import { headers } from "next/headers";
import isVerified from "@/libs/verify.key";
import { use } from "react";

export async function DELETE(request: NextRequest) {
  const apiKey = headers().get("x-api-key") || "";
  const creatorId = headers().get("x-creator-id") || "";
  const id = request.nextUrl.searchParams.get("id") || "";

  const { userId } = await request.json();

  if (!isVerified(apiKey)) {
    return NextResponse.json(
      {
        success: false,
        message: "Invalid API key",
      },
      {
        status: 401,
      }
    );
  }

  if (!creatorId) {
    return NextResponse.json(
      {
        success: false,
        message: "Missing creator ID",
      },
      {
        status: 400,
      }
    );
  }

  if (!id) {
    return NextResponse.json(
      {
        success: false,
        message: "Missing tournament ID",
      },
      {
        status: 400,
      }
    );
  }

  try {
    const tournament = await prisma.tournaments.findUnique({
      where: {
        id,
      },
      include: {
        teams: {
          include: {
            players: true,
          },
        },
        game: true,
      },
    });

    if (!tournament) {
      return NextResponse.json(
        {
          success: false,
          message: "Tournament not found",
        },
        {
          status: 404,
        }
      );
    }

    const creator = await prisma.user.findUnique({ where: { id: creatorId } });
    if (!creator) {
      return NextResponse.json(
        {
          success: false,
          message: "Creator not found",
        },
        {
          status: 404,
        }
      );
    }

    if (creator?.role !== "ADMIN" && creator?.role !== "MODERATOR") {
      return NextResponse.json(
        {
          success: false,
          message: "You are not authorized to delete this tournament",
        },
        {
          status: 403,
        }
      );
    }

    if (tournament.creatorId !== creatorId && creator?.role !== "ADMIN") {
      return NextResponse.json(
        {
          success: false,
          message: "You are not authorized to delete this tournament",
        },
        {
          status: 403,
        }
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        statistics: {
          include: {
            tournaments: {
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

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "User not found",
        },
        {
          status: 404,
        }
      );
    }

    const isJoined = user.statistics
      .map((stat) => stat.tournaments.map((tour) => tour.id))
      .flat()
      .includes(id);

    if (!isJoined) {
      return NextResponse.json(
        {
          success: false,
          message: "User is not joined to the tournament",
        },
        {
          status: 400,
        }
      );
    }

    const team = tournament.teams.find((team) =>
      team.players.some((player) => player.id === userId)
    );

    await prisma.tournaments.update({
      where: {
        id,
      },
      data: {
        teams: {
          update: {
            where: {
              id: team?.id,
            },
            data: {
              players: {
                delete: {
                  id: userId,
                },
              },
            },
          },
        },
      },
    });

    await prisma.user.update({
      where: {
        id: userId,
      },
      data: {
        statistics: {
          update: {
            where: {
              id: user.statistics[0].id,
            },
            data: {
              tournaments: {
                delete: {
                  id: id,
                },
              },
            },
          },
        },
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "User has been removed from the tournament",
      },
      {
        status: 200,
      }
    );
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong",
      },
      {
        status: 500,
      }
    );
  }
}
