import isVerified from "@/libs/verify.key";
import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import prisma from "@/libs/prisma.db";

export async function GET(request: NextRequest) {
  const apiKey = headers().get("x-api-key") || "";
  const authorization =
    headers().get("Authorization")?.replace("Bearer ", "") || "";

  const searchParams = request.nextUrl.searchParams;
  const id = searchParams.get("id");
  const page = searchParams.get("page") || "1";
  const limit = searchParams.get("limit") || "10";

  const pageInt = parseInt(page, 10);
  const limitInt = parseInt(limit, 10);

  if (!isVerified(apiKey)) {
    return NextResponse.json({
      success: false,
      message: "Invalid API key",
    });
  }

  if (!authorization) {
    return NextResponse.json({
      success: false,
      message: "Missing Authorization header",
    });
  }

  try {
    const decoded = jwt.verify(authorization, process.env.JWT_SECRET as string);
    const { userId } = decoded as { userId: string };

    const user = await prisma.user.findUnique({
      where: {
        id: userId,
      },
    });

    if (!user) {
      return NextResponse.json({
        success: false,
        message: "User not found",
      });
    }

    if (id) {
      const tournament = await prisma.tournaments.findUnique({
        where: {
          id: id,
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
        message: "Transaction fetched successfully",
        data: tournament,
      });
    }

    const tournamentCount = await prisma.tournaments.count({
      where: {
        statisticsId: user.statisticsId,
      },
    });

    const tournaments = await prisma.tournaments.findMany({
      where: {
        statisticsId: user.statisticsId,
      },
      skip: (pageInt - 1) * limitInt,
      take: limitInt,
      orderBy: {
        startAt: "desc",
      },
    });

    if (!tournaments.length) {
      return NextResponse.json({
        success: false,
        message: "No tournaments found",
      });
    }

    return NextResponse.json({
      success: true,
      message: "Tournaments fetched successfully",
      data: tournaments,
      pagination: {
        total_records: tournamentCount,
        current_page: pageInt,
        per_page: limitInt,
        total_pages: Math.ceil(tournamentCount / limitInt),
        next_page:
          pageInt < Math.ceil(tournamentCount / limitInt) ? pageInt + 1 : null,
        prev_page: pageInt > 1 ? pageInt - 1 : null,
      },
    });
  } catch (error) {
    return NextResponse.json({
      success: false,
      message: (error as Error).message || "Something went wrong",
    });
  }
}
