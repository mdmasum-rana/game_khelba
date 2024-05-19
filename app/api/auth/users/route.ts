import { NextRequest, NextResponse } from "next/server";

import prisma from "@/libs/prisma.db";

import { headers } from "next/headers";

import isVerified from "@/libs/verify.key";

import jwt from "jsonwebtoken";

export async function GET(request: NextRequest) {

  const jwt_token = headers().get("jwt-token");

  const { userId } : any = jwt.verify(jwt_token!, process.env.JWT_SECRET as string);

  if (userId) {
    const user = await prisma.user.findUnique({
      where: {
        id: userId,
      },
      include: {
        statistics: {
          include: {
            tournaments: {
              include: {
                teams: {
                  include: {
                    players: true,
                  },
                },
                game: true,
                winnersPrice: true,
              },
            },
        
          },
        },
        transactions: true,
        loginHistory: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Data fetched successfully",
      user: user,
    });
  }

  const users = await prisma.user.findMany();
  return NextResponse.json(users);
}
