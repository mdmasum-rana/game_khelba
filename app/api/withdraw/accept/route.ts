import isVerified from "@/libs/verify.key";
import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

import prisma from "@/libs/prisma.db";


export async function PUT(req:NextRequest) {
    const apiKey = headers().get("x-api-key") || "";
    if (!isVerified(apiKey)) {
        return NextResponse.json({
            success: false,
            message: "Invalid API key",
        });
    }

    const creatorId = headers().get("x-creator-id") || "";
    if (!creatorId) {
        return NextResponse.json({
            success: false,
            message: "Missing creator ID",
        });
    }

    const creator = await prisma.user.findUnique({
        where: {
            id: creatorId,
        },
    });
    if (!creator) {
        return NextResponse.json({
            success: false,
            message: "Creator not found",
        });
    }
    if (creator.role !== "ADMIN" && creator.role !== "MODERATOR") {
        return NextResponse.json({
            success: false,
            message: "Unauthorized",
        });
    }
    
    const id = req.nextUrl.searchParams.get("id");

    if (!id) {
        return NextResponse.json({
            success: false,
            message: "Missing withdraw ID",
        });
    }

    const body = await req.json();
    const { status, transactionId } = body;

    if (!status) {
        return NextResponse.json({
            success: false,
            message: "Missing status",
        });
    }

    try {
        const withdraw : any = await prisma.withdraw.update({
            where: {
                id,
            },
            data: {
                status,
                transactionId,
            },
        });

        if (!withdraw) {
            return NextResponse.json({
                success: false,
                message: "Withdraw not found",
            });
        };

        const statistics = await prisma.statistics.findUnique({
            where: {
                id: withdraw.statisticsId,
            },
            include: {
                user: true,
            }
        });

        if (!statistics) {
            return NextResponse.json({
                success: false,
                message: "Statistics not found",
            });
        };

        const transaction = await prisma.transaction.findFirst({
            where: {
                refId: withdraw.id,
            },
        });

        if (!transaction) {
            return NextResponse.json({
                success: false,
                message: "Transaction not found",
            });
        };

        if(withdraw.status === "FAILED") {
            await prisma.transaction.update({
                where: {
                    id: transaction.id,
                },
                data: {
                    status: "FAILED",
                },
            });

            await prisma.user.update({
                where: {
                    id: statistics.user[0].id,
                },
                data: {
                    balance: {
                        increment: withdraw.amount,
                    },
                },
            });

            return NextResponse.json({
                success: true,
                message: "Withdraw failed",
            });
        }

        if(withdraw.status === "COMPLETED") {
            await prisma.transaction.update({
                where: {
                    id: transaction.id,
                },
                data: {
                    status: "COMPLETED",
                },
            });
            return NextResponse.json({
                success: true,
                message: "Withdraw completed",
                data : withdraw
            })
        }

    } catch (error) {
        console.log(error);
    }
 

}