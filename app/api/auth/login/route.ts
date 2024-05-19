import { NextRequest, NextResponse } from "next/server";
import prisma from "@/libs/prisma.db";
import bcrypt from "bcrypt";
import { headers } from "next/headers";
import isVerified from "../../../../libs/verify.key";
import jwt from "jsonwebtoken";
import { NextApiRequest } from "next";
import requestIp from "request-ip";

export async function POST(request: Request, req: NextApiRequest) {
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

  const body = await request.json();
  const { email, username, password, ip, device } = body;

  try {
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          {
            email: email,
          },
          {
            username: username,
          },
        ],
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

    const isPasswordCorrect = await bcrypt.compare(password, user.password);

    if (!isPasswordCorrect) {
      return NextResponse.json(
        {
          success: false,
          message: "Incorrect password",
        },
        {
          status: 401,
        }
      );
    }

    if (!ip || !device) {
      return NextResponse.json(
        {
          success: false,
          message: "Something went wrong",
        },
        {
          status: 400,
        }
      );
    }

    const userUpdate = await prisma.user.update({
      where: {
        id: user.id,
      },
      data: {
        loginHistory: {
          create: [
            {
              ip: ip,
              device: device,
            },
          ],
        },
      },
      include: {
        loginHistory: true,
      },
    });

    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET!);
    return NextResponse.json(
      {
        success: true,
        message: "Login successful",
        data: userUpdate,
      },
      {
        status: 200,
        headers: {
          "Set-Cookie": `jwt-token=${token}; HttpOnly; SameSite=Strict; Max-Age=${
            60 * 60 * 24 * 30
          }; Path=/; Secure=${process.env.NODE_ENV === "production"}`,
        },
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
