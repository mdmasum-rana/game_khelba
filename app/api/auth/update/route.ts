import isVerified from "@/libs/verify.key";
import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import prisma from "@/libs/prisma.db";
import bcrypt from "bcrypt";

export async function PUT(req: NextRequest) {
  const body = await req.json();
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

  try {
    const {
      email,
      avatar,
      phoneNumber,
      bio,
      socialLinks,
      password,
      balance,
      turnover,
    } = body;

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
    if (!userId) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorize",
        },
        {
          status: 400,
        }
      );
    }

    const user: any = await prisma.user.findUnique({
      where: {
        id: userId,
      },
    });

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "User not found",
        },
        { status: 400 }
      );
    }

    let hashedPassword: any;

    if (password) {
      hashedPassword = await bcrypt.hash(password, 10);
    }

    const updateUser = await prisma.user.update({
      where: {
        id: userId,
      },
      data: {
        email: email,
        avatar: avatar,
        phoneNumber: phoneNumber,
        bio: bio,
        socialLinks: socialLinks,
        password: hashedPassword,
        balance: balance,
        turnover: turnover,
      },
    });

    if (!updateUser) {
      return NextResponse.json(
        {
          success: false,
          message: "User update failed",
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      messsage: "User update suceessfully complete",
      data: updateUser,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: (error as Error).message,
      },
      { status: 500 }
    );
  }
}
