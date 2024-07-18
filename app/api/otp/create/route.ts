import isVerified from "@/libs/verify.key";
import { headers } from "next/headers";
import { NextResponse } from "next/server";

import prisma from "@/libs/prisma.db";
import jwt from "jsonwebtoken";
import { validateEmail } from "@/libs/validator.field";

import twilio from "twilio";

const twilioClient = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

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
      return NextResponse.json(
        {
          success: false,
          message: "Phone number or email already exists",
        },
        {
          status: 400,
        }
      );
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
      return NextResponse.json(
        {
          success: false,
          message: "OTP already sent",
        },
        {
          status: 400,
        }
      );
    }

    const otp = Math.floor(100000 + Math.random() * 900000);

    if (email) {
      await twilioClient.messages.create({
        to: email,
        from: process.env.TWILIO_EMAIL,
        body: `Your one time password is ${otp}`,
      });
    }

    if (phoneNumber) {
      await twilioClient.messages.create({
        to: phoneNumber,
        from: process.env.TWILIO_NUMBER,
        body: `Your one time password is ${otp}`,
      });
    }

    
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
      )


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
