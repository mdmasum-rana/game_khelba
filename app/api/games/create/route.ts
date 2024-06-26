import isVerified from "@/libs/verify.key";
import { headers } from "next/headers";
import { NextResponse } from "next/server";

import prisma from "@/libs/prisma.db";

export async function POST(request: Request) {
  try {
    const apiKey = headers().get("x-api-key") || "";
    if (!isVerified(apiKey)) {
      return NextResponse.json(
        { success: false, message: "Invalid API key" },
        { status: 401 }
      );
    }

    const creatorId = headers().get("x-creator-id") || "";
    if (!creatorId) {
      return NextResponse.json(
        { success: false, message: "Missing creator ID" },
        { status: 400 }
      );
    }
    const creator = await prisma.user.findUnique({
      where: {
        id: creatorId,
      },
    });
    if (!creator) {
      return NextResponse.json(
        { success: false, message: "Creator not found" },
        { status: 404 }
      );
    }
    if (creator.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, message: "Only admins can create games" },
        { status: 401 }
      );
    }

    const { name, image, description } = await request.json();

    if (!name || !image) {
      return NextResponse.json(
        { success: false, message: "Missing required fields" },
        { status: 400 }
      );
    }

    const game = await prisma.game.create({
      data: {
        name,
        image,
        description
      },
    });

    return NextResponse.json(
      { success: true, message: "Game created successfully" , data: game},
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, message: (error as Error).message },
      { status: 500 }
    );
  }
}
