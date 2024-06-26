import { NextResponse } from "next/server";
import prisma from "@/libs/prisma.db";
import { headers } from "next/headers";
import isVerified from "@/libs/verify.key";

export async function POST(request: Request) {
  const body = await request.json();
  const { tournamentId, userId, uid } = body;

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

  if (!tournamentId || !userId || !uid) {
    return NextResponse.json(
      {
        success: false,
        message: "Missing required fields",
      },
      {
        status: 400,
      }
    );
  }

  try {
    const tournament = await prisma.tournaments.findUnique({
      where: { id: tournamentId },
      include: {
        teams: { include: { players: true } },
        game: true,
        winnersPrize: true,
      },
    });

    if (!tournament) {
      return NextResponse.json(
        {
          success: false,
          message: "Tournament not found",
        },
        { status: 404 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        statistics: {
          include: {
            tournaments: {
              include: {
                game: true,
                teams: {
                  include: {
                    players: true,
                  },
                },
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
        { status: 404 }
      );
    }

    if (!user.emailVerified) {
      return NextResponse.json({
        success: false,
        message: "Please verify your email first",
      });
    }

    const isJoined = user.statistics?.tournaments
      .flat()
      .some((t) => t.id === tournamentId);

    if (isJoined) {
      return NextResponse.json({
        success: false,
        message: "Already joined the tournament",
      });
    }

    const teamSize =
      tournament.type === "SQUAD" ? 4 : tournament.type === "DUO" ? 2 : 1;

    let assignedTeam = tournament.teams.find(
      (team) => team.players.length < teamSize
    );

    if (!assignedTeam) {
      return NextResponse.json({
        success: false,
        message: "No available slot to join",
      });
    }

    const player = await prisma.players.create({
      data: {
        position: assignedTeam.players.length + 1,
        teamId: assignedTeam.id,
        kills: 0,
        uid: uid,
      },
    });

    await prisma.teams.update({
      where: { id: assignedTeam.id },
      data: {
        players: {
          connect: { id: player.id },
        },
      },
    });

    if (user.statistics) {
      await prisma.statistics.update({
        where: { id: user.statistics.id },
        data: {
          tournaments: {
            connect: { id: tournamentId },
          },
        },
      });
    } else {
      await prisma.statistics.create({
        data: {
          user: {
            connect: { id: userId },
          },
          tournaments: {
            connect: { id: tournamentId },
          },
        },
      });
    }

    return NextResponse.json(
      {
        success: true,
        message: "Joined successfully",
        tournament: tournament,
      },
      {
        status: 200,
      }
    );
  } catch (error) {
    console.error("Error joining tournament:", error);
    return NextResponse.json(
      {
        success: false,
        message: (error as Error).message,
      },
      {
        status: 500,
      }
    );
  }
}
