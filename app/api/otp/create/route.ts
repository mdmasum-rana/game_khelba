import isVerified from "@/libs/verify.key";
import { headers } from "next/headers";
import { NextResponse } from "next/server";

import prisma from "@/libs/prisma.db";
import jwt from "jsonwebtoken";
import { validateEmail } from "@/libs/validator.field";

export async function POST(req: Request) {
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
        message: "Missing user ID",
      },
      {
        status: 400,
      }
    );
  }

  try {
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
          status: 404,
        }
      );
    }

    const body = await req.json();

    const { email, phoneNumber } = body;

    if (!email && !phoneNumber) {
      return NextResponse.json(
        {
          success: false,
          message: "Missing email or phone number",
        },
        {
          status: 400,
        }
      );
    }

    if (email && !validateEmail(email)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid email",
        },
        {
          status: 400,
        }
      );
    }

    const exits = await prisma.user.findFirst({
      where: {
        OR: [
          {
            email: email,
          },
          {
            phoneNumber: phoneNumber,
          },
        ],
      },
    });

    if (exits) {
      if (email) {
        if (user.email === email && user.emailVerified) {
          return NextResponse.json(
            {
              success: false,
              message: "Email already binded",
            },
            { status: 400 }
          );
        }
        if (user.email !== email) {
          return NextResponse.json(
            {
              success: false,
              message: "Email already exists",
            },
            {
              status: 400,
            }
          );
        }
      }

      if (phoneNumber) {
        return NextResponse.json(
          {
            success: false,
            message: "Phone number already exists",
          },
          {
            status: 400,
          }
        );
      }
    }

    const exitsOtp = await prisma.oTP.findFirst({
      where: {
        OR: [
          {
            email: email,
          },
          {
            phoneNumber: phoneNumber,
          },
        ],
        AND: {
          expiredAt: {
            gte: new Date(),
          },
        },
      },
    });

    if (exitsOtp) {
      return NextResponse.json({
        success: true,
        message: "OTP sent successfully",
        data: exitsOtp,
      });
    }

    const otp = Math.floor(100000 + Math.random() * 900000);

    const generateOtp = await prisma.oTP.create({
      data: {
        code: otp.toString(),
        expiredAt: new Date(Date.now() + 5 * 60 * 1000),
        phoneNumber: phoneNumber,
        email: email,
        user: {
          connect: {
            id: userId,
          },
        },
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "OTP sent successfully",
        data: generateOtp,
      },
      {
        status: 200,
      }
    );
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong",
      },
      {
        status: 500,
      }
    );
  }
}
