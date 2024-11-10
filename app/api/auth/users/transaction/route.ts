import isVerified from "@/libs/verify.key";
import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import prisma from "@/libs/prisma.db";

export async function GET(request: NextRequest) {
  const apiKey = headers().get("x-api-key") || "";
  const authorization =
    headers().get("Authorization")?.replace("Bearer ", "") || "";

  const searchParams = request.nextUrl.searchParams;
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
      const transaction = await prisma.transaction.findUnique({
        where: {
          id: id,
        },
      });

      if (!transaction) {
        return NextResponse.json({
          success: false,
          message: "Transaction not found",
        });
      }

      return NextResponse.json({
        success: true,
        message: "Transaction fetched successfully",
        data: transaction,
      });
    }

    const transactionCount = await prisma.transaction.count({
      where: {
        statisticsId: user.statisticsId,
      },
    });

    const transactions = await prisma.transaction.findMany({
      where: {
        statisticsId: user.statisticsId,
      },
      skip: (pageInt - 1) * limitInt,
      take: limitInt,
      orderBy: {
        createdAt: "desc",
      },
    });

    if (!transactions.length) {
      return NextResponse.json({
        success: false,
        message: "No transactions found",
      });
    }

    return NextResponse.json({
      success: true,
      message: "Transactions fetched successfully",
      data: transactions,
      pagination: {
        total_records: transactionCount,
        current_page: pageInt,
        per_page: limitInt,
        total_pages: Math.ceil(transactionCount / limitInt),
        next_page:
          pageInt < Math.ceil(transactionCount / limitInt) ? pageInt + 1 : null,
        prev_page: pageInt > 1 ? pageInt - 1 : null,
      },
    });
  } catch (error) {
    return NextResponse.json({
      success: false,
      message: (error as Error).message || "Something went wrong",
    });
  }
}
