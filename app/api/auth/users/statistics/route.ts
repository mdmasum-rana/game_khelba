import isVerified from "@/libs/verify.key";
import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import prisma from "@/libs/prisma.db";

export async function GET(req: NextRequest) {
  const apiKey = headers().get("x-api-key") || "";
  const authorization =
    headers().get("Authorization")?.replace("Bearer ", "") || "";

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

    const statistics = await prisma.user.findUnique({
      where: {
        id: userId,
      },
      select: {
        statistics: true,
      },
    });

    if (!statistics) {
      return NextResponse.json({
        success: false,
        message: "User statistics not found",
      });
    }

    return NextResponse.json({
      success: true,
      message: "User statistics",
      data: statistics,
    });
  } catch (error) {
    return NextResponse.json({
      success: false,
      message: (error as Error).message || "Something went wrong",
    });
  }
}
