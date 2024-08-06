import { NextRequest, NextResponse } from "next/server";

import prisma from "@/libs/prisma.db";

import { headers } from "next/headers";

import isVerified from "@/libs/verify.key";

import jwt from "jsonwebtoken";

export async function GET(request: NextRequest) {
  const apiKey = headers().get("x-api-key") || "";

  if (!isVerified(apiKey)) {
    return NextResponse.json({
      success: false,
      message: "Invalid API key",
    });
  }

  const jwt_token = headers().get("jwt-token");

  if (!jwt_token) {
    return NextResponse.json(
      {
        success: false,
        message: "Missing JWT token",
      },
      {
        status: 400,
      }
    );
  }

  let decoded;
  try {
    decoded = jwt.verify(jwt_token, process.env.JWT_SECRET as string);
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: "Invalid JWT token",
      },
      {
        status: 400,
      }
    );
  }

  const { userId } = decoded as { userId: string };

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
                    players: {orderBy :{
        createdAt : "desc"},
                  },
                },
                game: {orderBy :{
        createdAt : "desc"},
                winnersPrize: {orderBy :{
        createdAt : "desc"},
                creator: {orderBy :{
        createdAt : "desc"},
              },
            },
            deposit: {orderBy :{
        createdAt : "desc"},
            loginHistory: {orderBy :{
        createdAt : "desc"},
            referred: {orderBy :{
        createdAt : "desc"},
            transaction: {orderBy :{
        createdAt : "desc"},
          },
        },
        referredBy: {orderBy :{
        createdAt : "desc"},
        players: {orderBy :{
        createdAt : "desc"},
      
      },orderBy :{
        createdAt : "desc"
      }
    });

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "User not found",
        },
        {
          status: 404,
        }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Data fetched successfully",
      data: user,
    });
  }

  const users = await prisma.user.findMany({
    include: {
      statistics: {
        include: {
          tournaments: {
            include: {
              teams: {
                include: {
                  players: {orderBy :{
        createdAt : "desc"},
                },
              },
              game: true,
              winnersPrize: {orderBy :{
        createdAt : "desc"},
              creator: {orderBy :{
        createdAt : "desc"},
            },
          },
          deposit: {orderBy :{
        createdAt : "desc"},
          loginHistory: {orderBy :{
        createdAt : "desc"},
          referred: true,
          transaction: {orderBy :{
        createdAt : "desc"},
        },
      },
      referredBy: {orderBy :{
        createdAt : "desc"},
      createdTournaments: {orderBy :{
        createdAt : "desc"},
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  if (!users) {
    return NextResponse.json(
      {
        success: false,
        message: "Users not found",
      },
      {
        status: 404,
      }
    );
  }
  return NextResponse.json({
    success: true,
    message: "Data fetched successfully",
    data: users,
  });
}
