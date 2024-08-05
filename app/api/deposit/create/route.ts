import { headers } from "next/headers";
import { NextResponse } from "next/server";
import prisma from "@/libs/prisma.db";
import isVerified from "@/libs/verify.key";
import jwt from "jsonwebtoken";

export async function POST(req: Request) {
  const body = await req.json();
  const { amount, type, transactionId, number, uid } = body;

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

  if (!amount || !type || !transactionId) {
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
        message: "Unauthorize",
      },
      {
        status: 400,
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
        message: "User not found",
      },
      { status: 400 }
    );
  }

  try {
    const isTransactionIdExist = await prisma.deposit.findFirst({
      where: {
        transactionId: transactionId,
      },
    });

    if (isTransactionIdExist) {
      return NextResponse.json(
        {
          success: false,
          message: "Transaction ID already exist",
        },
        {
          status: 400,
        }
      );
    }

    const deposit = await prisma.deposit.create({
      data: {
        amount,
        type,
        transactionId,
        number,
        uid,
        statistics: {
          connect: {
            id: user.statisticsId,
          },
        },
      },
    });

    if (!deposit) {
      return NextResponse.json({
        success: false,
        message: "Deposit failed",
      });
    }

    const transaction = await prisma.transaction.create({
      data: {
        amount: deposit.amount,
        type: "DEPOSIT",
        refId: deposit.id,
        description: `Deposit of ${deposit.id}`,
        status: "PENDING",
        statistics: {
          connect: {
            id: user.statisticsId,
          },
        },
      },
    });

    if (!transaction) {
      return NextResponse.json({
        success: false,
        message: "Transaction failed",
      });
    }
    

    return NextResponse.json({
      success: true,
      message: "Deposit successful",
      data: deposit,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: (error as Error).message || "Something went wrong",
      },
      {
        status: 500,
      }
    );
  }
}
