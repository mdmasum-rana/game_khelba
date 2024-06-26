import { NextResponse } from "next/server";

import prisma from "@/libs/prisma.db";
import { headers } from "next/headers";
import isVerified from "@/libs/verify.key";

export async function POST(request: Request) {
  const apiKey = headers().get("x-api-key") || "";
  const creatorId = headers().get("x-creator-id") || "";

  if (!isVerified(apiKey)) {
    return NextResponse.json(
      {
        success: false,
        message: "Invalid API key.",
      },
      { status: 401 }
    );
  }

  try {
    const {
      title,
      description,
      banner,
      rules,
      prizePool,
      winnerPrices,
      perKill,
      entryFee,
      maxPlayers,
      type,
      map,
      platform,
      version,
      matchType,
      status,
      ongoingAt,
      startAt,
      gameId,
    } = await request.json();

    if (!creatorId) {
      return NextResponse.json(
        {
          success: false,
          message: "Creator ID not found.",
        },
        { status: 404 }
      );
    }

    const creator = await prisma.user.findUnique({
      where: {
        id: creatorId,
      },
    });

    if (!creator) {
      return NextResponse.json(
        {
          success: false,
          message: "Creator not found.",
        },
        { status: 404 }
      );
    }

    if (
      !creator.role.includes("ADMIN") &&
      !creator.role.includes("MODERATOR")
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized.",
        },
        { status: 401 }
      );
    }

    if (
      !title ||
      !description ||
      !banner ||
      !rules ||
      !prizePool ||
      !winnerPrices ||
      !perKill ||
      !entryFee ||
      !maxPlayers ||
      !type ||
      !ongoingAt ||
      !gameId
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "All fields are required.",
        },
        { status: 400 }
      );
    }

    if (maxPlayers < 2) {
      return NextResponse.json(
        {
          success: false,
          message: "At least two player is required.",
        },
        { status: 400 }
      );
    }

    if (!["SOLO", "DUO", "SQUAD"].includes(type)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid tournament type.",
        },
        { status: 400 }
      );
    }

    if (type !== "SOLO" && maxPlayers % (type === "DUO" ? 2 : 4) !== 0) {
      return NextResponse.json(
        {
          success: false,
          message: `${type} tournaments must have an even number of players.`,
        },
        { status: 400 }
      );
    }

    const tournament = await prisma.tournaments.create({
      data: {
        title: title,
        rules: rules,
        description: description,
        banner: banner,
        prizePool: prizePool,
        perKill: perKill,
        entryFee: entryFee,
        maxPlayers: maxPlayers,
        type: type,
        map : map,
        platform: platform,
        version: version,
        matchType: matchType,
        status: status,
        ongoingAt: new Date(ongoingAt),
        startAt: new Date(startAt),
        game: {
          connect: {
            id: gameId,
          }
        },
        creator: {
          connect: {
            id: creatorId,
          }
        },
        winnersPrize: {
          create: winnerPrices.map((winnerPrice: any) => ({
            position: winnerPrice.position,
            price: winnerPrice.amount,
          })),
        },
      },
      include :{
        teams : true
      }
    });

    const totalTeams =
      type === "DUO"
        ? tournament.maxPlayers / 2
        : type === "SQUAD"
        ? tournament.maxPlayers / 4
        : tournament.maxPlayers;

    const teams = await Promise.all(
      Array.from({ length: totalTeams }, (_, i) =>
        prisma.teams.create({
          data: {
            position: i + 1,
            tournaments: {
              connect: {
                id: tournament.id,
              },
            },
          },
        })
      )
    );

    tournament.teams = teams;

    return NextResponse.json(
      {
        success: true,
        message: "Tournament created successfully.",
        data: tournament,
      },
      { status: 201 }
    );
  } catch (error) {
    console.log((error as Error).message);
    
    return NextResponse.json(
      {
        success: false,
        message: (error as Error).message,
      },
      { status: 500 }
    );
  }
}
