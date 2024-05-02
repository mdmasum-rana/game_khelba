import { NextRequest, NextResponse } from "next/server";

import prisma from "@/libs/prisma.db";
import { headers } from "next/headers";
import isVerified from "@/libs/verify.key";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const id = searchParams.get("id");

  const apiKey = headers().get("x-api-key") || "";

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

  if (!id) {
    const tournaments = await prisma.tournaments.findMany({
      include: {
        teams: {
          include: {
            players: {
              include: {
                player: true,
              },
            },
          },
        },
        game: true,
        winnersPrice: true,
      },
    });

    if (!tournaments) {
      return NextResponse.json(
        {
          success: false,
          message: "Tournaments not found",
        },
        {
          status: 404,
        }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Tournaments fetched successfully",
      tournaments: tournaments,
    });
  }

  const tournaments = await prisma.tournaments.findUnique({
    where: {
      id: id,
    },
    include: {
      teams: {
        include: {
          players: {
            include: {
              player: true,
            },
          },
        },
      },
      game: true,
      winnersPrice: true,
    },
  });

  if (!tournaments) {
    return NextResponse.json({
      success: false,
      message: "Tournament not found",
    });
  }
  return NextResponse.json({
    success: true,
    message: "Tournament fetched successfully",
    tournament: tournaments,
  });
}
