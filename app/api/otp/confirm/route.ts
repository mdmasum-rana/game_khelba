import isVerified from "@/libs/verify.key";
import { headers } from "next/headers";
import { NextResponse } from "next/server";

import prisma from "@/libs/prisma.db";

import jwt from "jsonwebtoken";

export async function PUT(req: Request) {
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
        message: "Invalid JWT token",
      },
      {
        status: 401,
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
        status: 401,
      }
    );
  }

  const { userId } = decoded as { userId: string };

  if (!userId) {
    return NextResponse.json(
      {
        success: false,
        message: "Invalid JWT token",
      },
      {
        status: 401,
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
        status: 404,
      }
    );
  }

  const body = await req.json();

  const { otp, phoneNumber, email } = body;

  if (!otp || (!phoneNumber && !email)) {
    return NextResponse.json(
      {
        success: false,
        message: "All fields are required",
      },
      {
        status: 400,
      }
    );
  }

  try {
    const otpExists : any = await prisma.oTP.findFirst({
      where: {
        OR: [
          {
            phoneNumber: phoneNumber,
          },
          {
            email: email,
          },
        ],
         AND: {
            expiredAt: {
              gte: new Date(),
            },
            code: otp,
         }
      },
    });

    if (!otpExists) {
      return NextResponse.json(
        {
          success: false,
          message: "OTP not found",
        },
        {
          status: 404,
        }
      );
    }

    if (otpExists.userId !== user.id) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid OTP" || "OTP expired",
        },
        {
          status: 400,
        }
      );
    }

    if (otpExists.code !== otp) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid OTP",
        },
        {
          status: 400,
        }
      );
    }

    if(email){
      await prisma.user.update({
        where: {
          id: user.id,
        },
        data: {
          emailVerified: true,
        },
      });
    }

    await prisma.oTP.deleteMany({
      where: {
        OR: [
          {
            phoneNumber: phoneNumber,
          },
          {
            email: email,
          },
        ]
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "OTP confirmed",
        data: otpExists,
      },
      {
        status: 200,
      }
    );
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: (error as Error).message,
      },
      {
        status: 500,
      }
    );
  }
}
