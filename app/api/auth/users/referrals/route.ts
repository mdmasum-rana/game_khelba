import isVerified from "@/libs/verify.key";
import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import prisma from "@/libs/prisma.db";

export async function GET(req: NextRequest) {
  const apiKey = headers().get("x-api-key") || "";

  const searchParams = req.nextUrl.searchParams;
  const id = searchParams.get("id");

  const page = searchParams.get("page") || "1";
  const limit = searchParams.get("limit") || "10";

  const pageInt = parseInt(page, 10);
  const limitInt = parseInt(limit, 10);

  if (!isVerified(apiKey)) {
    return NextResponse.json({
      success: false,
      message: "Invalid API key",
    });
  }

  const authorization =
    headers().get("Authorization")?.replace("Bearer ", "") || "";

  if (!authorization) {
    return NextResponse.json({
      success: false,
      message: "Missing Authorization header",
    });
  }

  try {
    const decoded = jwt.verify(authorization, process.env.JWT_SECRET as string);
    const { userId } = decoded as { userId: string };

    const user = await prisma.user.findUnique({
      where: {
        id: userId,
      },
    });

    if (!user) {
      return NextResponse.json({
        success: false,
        message: "User not found",
      });
    }

    if (id) {
      const referral = await prisma.referral.findUnique({
        where: {
          id: id,
        },
        include: {
          referredBy: true,
        },
      });

      if (!referral) {
        return NextResponse.json({
          success: false,
          message: "Referral not found",
        });
      }

      return NextResponse.json({
        success: true,
        message: "Referral found",
        data: referral,
      });
    }

    const referralsCount = await prisma.referral.count({
      where: {
        referrerId: user.statisticsId,
      },
    });

    const referrals = await prisma.referral.findMany({
      where: {
        referrerId: user.statisticsId,
      },
      include: {
        referredBy: true,
      },
      skip: (pageInt - 1) * limitInt,
      take: limitInt,
    });

    if (!referrals) {
      return NextResponse.json({
        success: false,
        message: "Referrals not found",
      });
    }

    return NextResponse.json({
      success: true,
      message: "Referrals found",
      data: referrals,
      pagination: {
        total_records: referralsCount,
        current_page: pageInt,
        per_page: limitInt,
        total_pages: Math.ceil(referralsCount / limitInt),
        next_page:
          pageInt < Math.ceil(referralsCount / limitInt) ? pageInt + 1 : null,
        prev_page: pageInt > 1 ? pageInt - 1 : null,
      },
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({
      success: false,
      message: "Internal server error",
    });
  }
}
