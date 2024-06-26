import { NextRequest, NextResponse } from "next/server";
import prisma from "@/libs/prisma.db";

export async function GET(request: NextRequest) {
    const searchParams = request.nextUrl.searchParams;
    const id = searchParams.get("id");

  try {
    if (id){
        const game = await prisma.game.findUnique({
            where: {
                id: id
            },
            include: {
                tournaments: true
            }
        });

        if (!game) {
            return NextResponse.json({
                success: false,
                message: "Game not found"
            }, {
                status: 404
            });
        }

        return NextResponse.json({
            success: true,
            data: game
        });
    }

    const game = await prisma.game.findMany({
        include: {
            tournaments: true
        },orderBy: {
            updatedAt: "desc"
        }
    });

    return NextResponse.json({
        success: true,
        data: game
    });
  } catch (error) {
    return NextResponse.json({
        success: false,
        message:(error as Error).message
    }, {
        status: 500
    });
  }
}