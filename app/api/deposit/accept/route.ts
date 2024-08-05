import isVerified from "@/libs/verify.key";
import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

import prisma from "@/libs/prisma.db";

export async function PUT(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id");
  const apiKey = headers().get("x-api-key") || "";
  const creatorId = headers().get("x-creator-id") || "";
  const body = await req.json();
  const { status } = body;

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

  if (!creatorId) {
    return NextResponse.json(
      {
        success: false,
        message: "Missing creator ID",
      },
      {
        status: 400,
      }
    );
  }

  if (!id) {
    return NextResponse.json(
      {
        success: false,
        message: "Missing deposit ID",
      },
      {
        status: 400,
      }
    );
  }

  try {
    const creator = await prisma.user.findUnique({
      where: {
        id: creatorId,
      },
    });

    if (!creator) {
      return NextResponse.json(
        {
          success: false,
          message: "Creator not found",
        },
        {
          status: 404,
        }
      );
    }

    if (creator.role !== "ADMIN" && creator.role !== "MODERATOR") {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized",
        },
        {
          status: 401,
        }
      );
    }

    const deposit = await prisma.deposit.update({
      where: {
        id,
      },
      data: {
        status: status,
      },
    });

    if (!deposit) {
      return NextResponse.json(
        {
          success: false,
          message: "Deposit not found",
        },
        {
          status: 404,
        }
      );
    }

    const statistics = await prisma.statistics.findUnique({
      where: {
        id: deposit.statisticsId || "",
      },
      include: {
        user: true,
      },
    });

    if (!statistics) {
      return NextResponse.json(
        {
          success: false,
          message: "Statistics not found",
        },
        {
          status: 404,
        }
      );
    }

    const transaction = prisma.transaction.findFirst({
      where: {
        refId: deposit.id,
      },
    });


    if (!transaction) {
      return NextResponse.json(
        {
          success: false,
          message: "Transaction creation failed",
        },
        {
          status: 500,
        }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Deposit update",
        data : transaction
      },
      {
        status: 200,
      }
    )

   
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
