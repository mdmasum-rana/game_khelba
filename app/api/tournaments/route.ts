import { NextRequest, NextResponse } from "next/server";

import prisma from "@/libs/prisma.db";
import { headers } from "next/headers";
import isVerified from "@/libs/verify.key";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const id = searchParams.get("id");

  const recentlyStarted: boolean =
    searchParams.get("recentlyStarted") === "true";
  const entryFeeRange = searchParams.get("entryFee");
  const type = searchParams.get("type");
  const status = searchParams.get("status");
  const version = searchParams.get("version");
  const platform = searchParams.get("platform");
  const matchType = searchParams.get("matchType");
  const gameId = searchParams.get("gameId");

  const page = searchParams.get("page") || "1";
  const limit = searchParams.get("limit") || "10";

  const pageInt = parseInt(page, 10);
  const limitInt = parseInt(limit, 10);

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
      const tournaments = await prisma.tournaments.findFirst({
        where: {
          status: "ONGOING",
          startAt: {
            gte: new Date(),
          },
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
      const tournamentsCount = await prisma.tournaments.count({
        where: where,
      });

      const tournaments = await prisma.tournaments.findMany({
        where: where,
        take: limitInt,
        skip: (pageInt - 1) * limitInt,
        orderBy: {
          createdAt: "desc",
        },
        include: {
          winnersPrize: true,
          game: true,
          teams: {
            include: {
              players: true,
            },
          },
        },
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
        pagination: {
          total_records: tournamentsCount,
          current_page: pageInt,
          per_page: limitInt,
          total_pages: Math.ceil(tournamentsCount / limitInt),
          next_page:
            pageInt < Math.ceil(tournamentsCount / limitInt)
              ? pageInt + 1
              : null,
          prev_page: pageInt > 1 ? pageInt - 1 : null,
        },
      });
    }

    const tournament = await prisma.tournaments.findUnique({
      where: {
        id: id,
      },
      include: {
        winnersPrize: true,
        game: true,
        teams: {
          include: {
            players: true,
          },
        },
      },
    });

    if (!tournament) {
      return NextResponse.json({
        success: false,
        message: "Tournament not found",
      });
    }

    return NextResponse.json({
      success: true,
      message: "Tournament fetched successfully",
      data: tournament,
    });
  } catch (error) {
    return NextResponse.json({
      success: false,
      message: (error as Error).message || "Something went wrong",
    });
  }
}
