import isVerified from "@/libs/verify.key";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import prisma from "@/libs/prisma.db";
import jwt from "jsonwebtoken";

export async function POST(req: Request) {
  const body = await req.json();
  const { amount, number, uid, type } = body;
  const apiKey = headers().get("x-api-key") || "";
  const jwt_token = headers().get("jwt-token") || "";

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

  const user: any = await prisma.user.findUnique({
    where: {
      id: userId,
    },
  });

  if (!user) {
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

  if (!user.emailVerified) {
    return NextResponse.json(
      {
        success: false,
        message: "User is not verified",
      },
      {
        status: 401,
      }
    );
  }

  if (user.turnover > 0) {
    return NextResponse.json(
      {
        success: false,
        message: "You have still turnover pending",
      },
      {
        status: 401,
      }
    );
  }

  if (user.balance < amount) {
    return NextResponse.json(
      {
        success: false,
        message: "Insufficient balance",
      },
      {
        status: 401,
      }
    );
  }

  const deposit = await prisma.deposit.findMany({
    where: {
      statisticsId: user.statisticsId,
    },
  });

  if (deposit.length < 1) {
    return NextResponse.json(
      {
        success: false,
        message: "You have not made any deposit yet",
      },
      {
        status: 401,
      }
    );
  }

  if (!amount || !type) {
    return NextResponse.json(
      {
        success: false,
        message: "Missing required fields",
      },
      {
        status: 401,
      }
    );
  }

  try {
    const withdraw = await prisma.withdraw.create({
      data: {
        amount: amount,
        type: type,
        number: number,
        uid: uid,
        status: "PENDING",
        statisticsId: user.statisticsId,
      },
    });

    if (!withdraw) {
      return NextResponse.json(
        {
          success: false,
          message: "Withdraw failed",
        },
        {
          status: 401,
        }
      );
    }

    const transaction = await prisma.transaction.create({
      data: {
        amount: withdraw.amount,
        type: "WITHDRAW",
        refId: withdraw.id,
        description: `Withdraw of ${withdraw.id}`,
        status: "PENDING",
        statisticsId: user.statisticsId,
      },
    });

    if (!transaction) {
      return NextResponse.json(
        {
          success: false,
          message: "Transaction failed",
        },
        {
          status: 401,
        }
      );
    }

    const update = await prisma.user.update({
      where: {
        id: user.id,
      },
      data: {
        balance : {
          decrement: withdraw.amount
        },
      },
    });

    if (!update) {
      return NextResponse.json(
        {
          success: false,
          message: "Withdraw failed",
        },
        {
          status: 401,
        } 
      );
    }

    return NextResponse.json({
      success: true,
      message: "Withdraw successful",
      data: withdraw,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: (error as Error).message || "Withdraw failed",
      },
      {
        status: 500,
      }
    );
  }
}
