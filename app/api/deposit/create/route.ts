import { headers } from "next/headers";
import { NextResponse } from "next/server";
import prisma from "@/libs/prisma.db";
import isVerified from "@/libs/verify.key";

export async function POST(req: Request) {
  const body = await req.json();
  const { statisticsId, amount, type, transactionId, number, uid } = body;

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

  if (!statisticsId || !amount || !type || !transactionId) {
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

    const isStatisticsIdExist = await prisma.statistics.findUnique({
      where: {
        id: statisticsId,
      },
    })

    if (!isStatisticsIdExist) {
      return NextResponse.json(
        {
          success: false,
          message: "Statistics ID not found",
        },
        {
          status: 404,
        }
      );
    }

    const deposit = await prisma.deposit.create({
      data: {
        statisticsId,
        amount,
        type,
        transactionId,
        number,
        uid,
      },
    });
    return NextResponse.json({
      success: true,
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
