import isVerified from "@/libs/verify.key";
import { headers } from "next/headers";
import { NextResponse } from "next/server";

import prisma from "@/libs/prisma.db";

export async function GET(req: Request) {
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
    const deposits = await prisma.deposit.findMany({
      where: {
        status: "PENDING",
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    if (!deposits) {
      return NextResponse.json(
        {
          success: false,
          message: "No deposits found",
        },
        {
          status: 404,
        }
      );
    }

    return NextResponse.json(
      {
        success: true,
        data: deposits,
      },
      {
        status: 200,
      }
    );
  } catch (error) {
    return NextResponse.json({
      success: false,
      message: (error as Error).message,
    });
  }
}
