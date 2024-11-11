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

  const authorization =
    headers().get("Authorization")?.replace("Bearer ", "") || "";

  if (!authorization) {
    return NextResponse.json(
      {
        success: false,
        message: "Missing Authorization token",
      },
      {
        status: 400,
      }
    );
  }

  try {
    const decoded = jwt.verify(authorization, process.env.JWT_SECRET as string);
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

    const user = await prisma.user.findUnique({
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
        {
          status: 400,
        }
      );
    }

    const { email, phoneNumber, avatar, socialLinks, bio, password } = body;

    let hashedPassword = null;
    if (password) {
      hashedPassword = bcrypt.hashSync(password, 10);
    }

    const updatedUser = await prisma.user.update({
      where: {
        id: userId,
      },
      data: {
        email,
        phoneNumber,
        avatar,
        socialLinks,
        bio,
        password: hashedPassword || user.password,
      },
    });

    return NextResponse.json({
      success: true,
      message: "User updated successfully",
      data: updatedUser,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: (error as Error).message || "Something went wrong",
      },
      {
        status: 400,
      }
    );
  }
}
