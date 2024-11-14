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
        statistics: { include: { tournaments: true } },
        referredBy: true,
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

    if (user.balance == null) {
      return NextResponse.json({
        success: false,
        message: "Please top up your account first",
      });
    }

    if (user.balance < tournament.entryFee) {
      return NextResponse.json(
        {
          success: false,
          message: "Insufficient balance",
        },
        {
          status: 400,
        }
      );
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

    const isAnotherTournamentJoined = user.statistics?.tournaments.some(
      (t) => t.status === "ONGOING"
    );

    if (isAnotherTournamentJoined) {
      return NextResponse.json({
        success: false,
        message: "You already joined another tournament",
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
        playerId: user.id,
      },
    });

    if (!player) {
      return NextResponse.json({
        success: false,
        message: "Something went wrong",
      });
    }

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

    const balance = await prisma.user.update({
      where: { id: userId },
      data: {
        balance: {
          decrement: tournament.entryFee,
        },
        turnover: {
          decrement:
            user.turnover == null
              ? 0
              : user.turnover < tournament.entryFee
              ? 0
              : tournament.entryFee,
        },
      },
    });

    if (!balance) {
      await prisma.players.delete({
        where: {
          id: player.id,
        },
      });

      const tournament = await prisma.tournaments.findMany({
        where: { statisticsId: user.statistics?.id },
      });

      const isFirstTournament = tournament?.length === 1;

      if (isFirstTournament) {
        const referredUser = await prisma.user.findUnique({
          where: { id: user.referredBy[0]?.referrerId! },
        });

        if (referredUser) {
          await prisma.user.update({
            where: { id: referredUser.id },
            data: {
              balance: {
                increment: 10,
              },
              turnover: {
                increment: 10,
              },
            },
          });
        }
      }

      return NextResponse.json({
        success: false,
        message: "Something went wrong",
      });
    }

    return NextResponse.json(
      {
        success: true,
        message: "Joined successfully",
        data: tournament,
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
