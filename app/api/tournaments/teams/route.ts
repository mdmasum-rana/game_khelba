import { NextRequest, NextResponse } from "next/server";
import prisma from "@/libs/prisma.db";
import { headers } from "next/headers";
import isVerified from "@/libs/verify.key";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const id = searchParams.get("id");
  const tournamentsId = searchParams.get("tournamentsId");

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
    if (id) {
      const team = await prisma.teams.findUnique({
        where: {
          id: id as string,
        },
      });
      if (!team) {
        return NextResponse.json(
          {
            success: false,
            message: "Game not found",
          },
          {
            status: 404,
          }
        );
      }
      return NextResponse.json({
        success: true,
        data: team,
      });
    }

    if (!tournamentsId) {
      return NextResponse.json({
        success: false,
        message: "Tournament ID is required",
      });
    }

    const teamsCount = await prisma.teams.count({
      where: {
        tournamentsId: tournamentsId,
      },
    });

    const teams = await prisma.teams.findMany({
      where: {
        tournamentsId: tournamentsId,
      },
      skip: (pageInt - 1) * limitInt,
      take: limitInt,
      include: {
        players: true,
      },
      orderBy: {
        players: {
          _count: "desc",
        },
      },
    });

    return NextResponse.json({
      success: true,
      data: teams,
      pagination: {
        total_records: teamsCount,
        current_page: pageInt,
        per_page: limitInt,
        total_pages: Math.ceil(teamsCount / limitInt),
        next_page:
          pageInt < Math.ceil(teamsCount / limitInt) ? pageInt + 1 : null,
        prev_page: pageInt > 1 ? pageInt - 1 : null,
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: (error as Error).message || "Something went wrong",
      },
      {
        status: 500,
      }
    );
  }
}
