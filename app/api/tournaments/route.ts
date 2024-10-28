import { NextRequest, NextResponse } from "next/server";

import prisma from "@/libs/prisma.db";
import { headers } from "next/headers";
import isVerified from "@/libs/verify.key";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const id = searchParams.get("id");

  const recentlyStarted: boolean =
    searchParams.get("recentlyStarted") === "true";
  const limit = searchParams.get("limit");
  const entryFeeRange = searchParams.get("entryFee");
  const type = searchParams.get("type");
  const status = searchParams.get("status");
  const version = searchParams.get("version");
  const platform = searchParams.get("platform");
  const matchType = searchParams.get("matchType");
  const gameId = searchParams.get("gameId");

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

  try {
    if (recentlyStarted) {
      const tournaments = await prisma.tournaments.findMany({
        where: {
          status: "ONGOING",
          startAt: {
            gte: new Date(),
          },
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
          winnersPrize: true,
        },

        orderBy: {
          startAt: "asc",
        },

        take: 1,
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
        data: tournaments,
      });
    }

    let where = {};

    if (entryFeeRange) {
      const [min, max] = entryFeeRange.split(",");
      where = {
        ...where,
        entryFee: {
          gte: parseInt(min),
          lte: parseInt(max),
        },
      };
    }

    if (status) {
      where = {
        ...where,
        status: status,
      };
    }

    if (gameId) {
      where = {
        ...where,
        gameId: gameId,
      };
    }

    if (version) {
      where = {
        ...where,
        version: version,
      };
    }

    if (platform) {
      where = {
        ...where,
        platform: platform,
      };
    }

    if (matchType) {
      where = {
        ...where,
        matchType: matchType,
      };
    }

    if (type) {
      where = {
        ...where,
        type: type,
      };
    }

    if (!id) {
      const tournaments = await prisma.tournaments.findMany({
        where: where,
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
          winnersPrize: true,
        },
        take: limit ? parseInt(limit) : undefined,
      });

      if (!tournaments) {
        return NextResponse.json({
          success: false,
          message: "Tournaments not found",
        });
      }

      return NextResponse.json({
        success: true,
        message: "Tournaments fetched successfully",
        data: tournaments,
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
        winnersPrize: true,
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
      data: tournaments,
    });
  } catch (error) {
    return NextResponse.json({
      success: false,
      message: (error as Error).message,
      error: error,
    });
  }
}
