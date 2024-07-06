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

    if (deposit.status === "FAILED") {
      const depositUpdate = await prisma.deposit.update({
        where: {
          id: deposit.id,
        },
        data: {
          status: "FAILED",
        },
      });

      if (!depositUpdate) {
        return NextResponse.json(
          {
            success: false,
            message: "Deposit update failed",
          },
          {
            status: 500,
          }
        );
      }

      const transaction = await prisma.transaction.create({
        data: {
          amount: deposit.amount,
          description: `Deposit ID ${deposit.id}`,
          type: "DEPOSIT",
          status: "FAILED",
          statistics: {
            connect: {
              id: statistics.id,
            },
          },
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
          message: "Deposit failed",
        },
        {
          status: 200,
        }
      );
    }

    const transaction = await prisma.transaction.create({
      data: {
        amount: deposit.amount,
        description: `Deposit ID ${deposit.id}`,
        type: "DEPOSIT",
        status,
        statistics: {
          connect: {
            id: statistics.id,
          },
        },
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

    const user = await prisma.user.update({
      where: {
        id: statistics.user[0].id,
      },
      data: {
        balance: {
          increment: deposit.amount,
        },
        turnover: {
          increment: deposit.amount,
        },
      },
    });

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "User update failed",
        },
        {
          status: 500,
        }
      );
    }

    const isExsistsDeposit = await prisma.deposit.findMany({
      where: {
        statisticsId: deposit.statisticsId,
        status: "COMPLETED",
        NOT: {
          id: deposit.id,
        },
      },
    });

    const isFirstDeposit = isExsistsDeposit.length === 0;

    if (isFirstDeposit) {
      const referred = await prisma.referral.findUnique({
        where: {
          id: user.referredById || "",
        },
        include: {
          referredBy: true,
        },
      });

      if (referred) {
        const referredUpdate = await prisma.referral.update({
          where: {
            id: referred.id,
          },
          data: {
            isCompleted: true,
          },
        });

        if (!referredUpdate) {
          return NextResponse.json(
            {
              success: false,
              message: "Referred user update failed",
            },
            {
              status: 500,
            }
          );
        }

        const referredStatistics = await prisma.statistics.findUnique({
          where: {
            id: referred.statisticsId || "",
          },
          include: {
            user: true,
          },
        });

        if (!referredStatistics) {
          return NextResponse.json(
            {
              success: false,
              message: "Referred statistics not found",
            },
            {
              status: 404,
            }
          );
        }

        const referredUser = await prisma.user.update({
          where: {
            id: referredStatistics.user[0].id,
          },
          data: {
            balance: {
              increment: 20,
            },
            turnover: {
              increment: 20,
            },
          },
        });

        if (!referredUser) {
          return NextResponse.json(
            {
              success: false,
              message: "Referred user update failed",
            },
            {
              status: 500,
            }
          );
        }
      }
    }

    return NextResponse.json(
      {
        success: true,
        data: deposit,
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
