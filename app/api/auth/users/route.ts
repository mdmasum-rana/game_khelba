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

  const authorization =
    headers().get("Authorization")?.replace("Bearer ", "") || "";
  const searchParams = request.nextUrl.searchParams;
  const id = searchParams.get("id");
  const page = searchParams.get("page") || "1";
  const limit = searchParams.get("limit") || "10";

  const pageInt = parseInt(page, 10);
  const limitInt = parseInt(limit, 10);

  try {
    if (id) {
      const user = await prisma.user.findUnique({
        where: {
          id: id,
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

      return NextResponse.json({
        success: true,
        data: user,
      });
    }

    if (!authorization && !id) {
      const userCount = await prisma.user.count();
      const users = await prisma.user.findMany({
        take: limitInt,
        skip: (pageInt - 1) * limitInt,
        orderBy: {
          createdAt: "desc",
        },
      });

      return NextResponse.json({
        success: true,
        data: users,
        pagination: {
          total_records: userCount,
          current_page: pageInt,
          per_page: limitInt,
          total_pages: Math.ceil(userCount / limitInt),
          next_page:
            pageInt < Math.ceil(userCount / limitInt) ? pageInt + 1 : null,
          prev_page: pageInt > 1 ? pageInt - 1 : null,
        },
      });
    }

    const decoded = jwt.verify(authorization, process.env.JWT_SECRET as string);

    const { userId } = decoded as { userId: string };

    if (!userId) {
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

    const user = await prisma.user.findUnique({
      where: {
        id: userId,
      },
      include: {
        referredBy: {
          take: 1,
        }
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
      data: user,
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
