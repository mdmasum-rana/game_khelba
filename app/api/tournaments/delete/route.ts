import { NextRequest, NextResponse } from "next/server";
import prisma from "@/libs/prisma.db";
import { headers } from "next/headers";
import isVerified from "@/libs/verify.key";

export async function DELETE(request: NextRequest) {
  const apiKey = headers().get("x-api-key") || "";
  const creatorId = headers().get("x-creator-id") || "";
  const id = request.nextUrl.searchParams.get("id") || "";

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
    const creator = await prisma.user.findUnique({
      where: {
        id: creatorId,
      },
    });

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

    const tournament = await prisma.tournaments.findUnique({
      where: {
        id: id,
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

    if (tournament.status === "ONGOING") {
      return NextResponse.json(
        {
          success: false,
          message: "Tournament is currently ongoing",
        },
        {
          status: 400,
        }
      );
    }

    if (tournament.status === "ENDED") {
      return NextResponse.json(
        {
          success: false,
          message: "Tournament has already been completed",
        },
        {
          status: 400,
        }
      );
    }

    if (tournament.status === "LIVE") {
      return NextResponse.json(
        {
          success: false,
          message: "Tournament is currently live",
        },
        {
          status: 400,
        }
      );
    }

    const deletedTournament = await prisma.tournaments.delete({
      where: {
        id: id,
      },
      include: {
        teams: true,
        winnersPrice: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Tournament deleted successfully",
      },
      {
        status: 200,
      }
    );
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: "Failed to delete tournament",
      },
      {
        status: 500,
      }
    );
  }
}
