import { NextRequest, NextResponse } from "next/server";

import prisma from "@/libs/prisma.db";

import { headers } from "next/headers";

import isVerified from "@/libs/verify.key";

import jwt from "jsonwebtoken";

export async function GET(request: NextRequest) {
 
  const jwt_token = request.cookies.get("jwt-token")?.value;

  const id = jwt.verify(jwt_token!, process.env.JWT_SECRET_KEY as string);


  if (id) {
    const user = await prisma.user.findUnique({
      where: {
        id: id.toString(),
      },
      include: {
        statistics: {
          include: {
            Tournaments: {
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
      },
    });
    
    return NextResponse.json({
      success: true,
      message: "Data fetched successfully",
      users: user,
    });
  }

  const users = await prisma.user.findMany();
  return NextResponse.json(users);
}
