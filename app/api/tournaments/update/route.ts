import { NextRequest, NextResponse } from "next/server";
import prisma from "@/libs/prisma.db";
import { headers } from "next/headers";
import isVerified from "@/libs/verify.key";

export async function PUT(request: NextRequest) {
  const apiKey = headers().get("x-api-key") || "";
  const creatorId = headers().get("x-creator-id") || "";
  const id = request.nextUrl.searchParams.get("id") || "";

  if (!isVerified(apiKey)) {
    return NextResponse.json(
      { success: false, message: "Invalid API key" },
      { status: 401 }
    );
  }

  if (!creatorId) {
    return NextResponse.json(
      { success: false, message: "Missing creator ID" },
      { status: 400 }
    );
  }

  if (!id) {
    return NextResponse.json(
      { success: false, message: "Missing tournament ID" },
      { status: 400 }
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
      matchType,
      status,
      ongoingAt,
      startAt,
      gameId,
    } = await request.json();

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

    const creator = await prisma.user.findUnique({
      where: { id: creatorId },
    });

    if (!creator) {
      return NextResponse.json(
        { success: false, message: "Creator not found" },
        { status: 404 }
      );
    }

    const tournament = await prisma.tournaments.findUnique({
      where: { id },
    });

    if (!tournament) {
      return NextResponse.json(
        { success: false, message: "Tournament not found" },
        { status: 404 }
      );
    }

    if (tournament.creatorId !== creatorId && creator?.role !== "ADMIN") {
      return NextResponse.json(
        {
          success: false,
          message: "You are not authorized to update this tournament",
        },
        { status: 403 }
      );
    }

    const updatedTournament = await prisma.tournaments.update({
      where: { id },
      data: {
        title: title || undefined,
        description: description || undefined,
        banner: banner || undefined,
        rules: rules || undefined,
        prizePool: prizePool || undefined,
        perKill: perKill || undefined,
        entryFee: entryFee || undefined,
        maxPlayers: maxPlayers || undefined,
        type: type || undefined,
        matchType: matchType || undefined,
        status: status || undefined,
        ongoingAt: ongoingAt || undefined,
        startAt: startAt || undefined,
        game: {
          connect: gameId
        },
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Tournament updated successfully",
        data: updatedTournament,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error updating tournament:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update tournament" },
      { status: 500 }
    );
  }
}
