import prisma from "@/libs/prisma.db";
import bcrypt from "bcrypt";
import { NextResponse } from "next/server";
import { headers } from "next/headers";
import isVerified from "../../../../libs/verify.key";
import {
  validateEmail,
  validatePassword,
  validateUsername,
} from "@/libs/validator.field";
import generateReferralCode from "@/libs/generateReferCode";
import jwt from "jsonwebtoken";

export async function POST(req: Request) {
  const apiKey = headers().get("x-api-key") || "";

  if (!isVerified(apiKey)) {
    return NextResponse.json(
      {
        success: false,
        message: "Invalid API key",
      },
      { status: 401 }
    );
  }

  const { username, email, password, referredBy } = await req.json();

  if (!username || !email || !password) {
    return NextResponse.json(
      {
        success: false,
        message: "All fields are required",
      },
      { status: 400 }
    );
  }

  if (
    !validateUsername(username) ||
    !validateEmail(email) ||
    !validatePassword(password)
  ) {
    return NextResponse.json(
      {
        success: false,
        message: "Invalid username, email or password",
      },
      { status: 400 }
    );
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const referalCode = generateReferralCode();

    let referredByUser = null;
    if (referredBy) {
      const referred = await prisma.user.findUnique({
        where: {
          referralCode: referredBy,
        },
      });

      if (!referred) {
        return NextResponse.json(
          {
            success: false,
            message: "Invalid Referral Code",
          },
          { status: 400 }
        );
      }

      referredByUser = referred;
    }

    const user: any = await prisma.user.create({
      data: {
        username,
        email,
        password: hashedPassword,
        referralCode: referalCode,
        statistics: {
          create: {},
        },
      },
    });

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "Failed to create user",
        },
        { status: 500 }
      );
    }

    if (referredByUser) {
      const createReferral: any = await prisma.referral.create({
        data: {
          code: referalCode,
          referred: {
            connect: {
              id: user.id,
            },
          },
          referredBy: {
            connect: {
              id: referredByUser.statisticsId || "",
            },
          },
        },
      });

      if (!createReferral) {
        return NextResponse.json(
          {
            success: false,
            message: "Failed to create user",
          },
          { status: 500 }
        );
      }

      const referredUser = await prisma.user.update({
        where: {
          id: user.id,
        },
        data: {
          referredBy: {
            connect: {
              id: createReferral.id,
            },
          },
        },
      });

      if (!referredUser) {
        return NextResponse.json(
          {
            success: false,
            message: "Failed to create user",
          },
          { status: 500 }
        );
      }
    }

    const token = jwt.sign(
      {
        userId: user.id,
      },
      process.env.JWT_SECRET || "",
      {
        expiresIn: "30d",
      }
    );

    return NextResponse.json(
      {
        success: true,
        message: "User created successfully",
        data: user,
      },
      { status: 201, headers: { Authorization: `Bearer ${token}` } }
    );
  } catch (error) {
    if ((error as Error).message.includes("username")) {
      return NextResponse.json(
        {
          success: false,
          message: "Username already exists",
        },
        { status: 400 }
      );
    }

    if ((error as Error).message.includes("email")) {
      return NextResponse.json(
        {
          success: false,
          message: "Email already exists",
        },
        { status: 400 }
      );
    }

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
