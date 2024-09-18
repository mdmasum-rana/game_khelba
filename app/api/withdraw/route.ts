import isVerified from "@/libs/verify.key";
import { headers } from "next/headers";
import { NextResponse } from "next/server";

import prisma from "@/libs/prisma.db";

export async function GET(req:Request) {
    const apiKey = headers().get("x-api-key") || "";

    if (!isVerified(apiKey)) {
        return NextResponse.json({
            success: false,
            message: "Invalid API key",
        });
    }

    try {
        const withdraws = await prisma.withdraw.findMany({
            where: {
                status: "PENDING",
            },
            orderBy: {
                createdAt: "desc",
            },
        });

        if (!withdraws) {
            return NextResponse.json({
                success: false,
                message: "No withdraws found",
            });
        }

        return NextResponse.json({
            success: true,
            data: withdraws,
        });
    } catch (error) {
        return NextResponse.json({
            success: false,
            message: (error as Error).message,
        });
    }

}
