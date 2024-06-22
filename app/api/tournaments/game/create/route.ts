import isVerified from "@/libs/verify.key";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import prisma from "@/libs/prisma.db";

export async function POST(request : Request) {
    const body = await request.json();
    const {name,image} = body;

    const creatorId = headers().get("x-creator-id") || "";
    const apiKey = headers().get("x-api-key") || "";

    if(!isVerified(apiKey)) {
        return NextResponse.json({
            success: false,
            message: "Invalid API key",
        }, {
            status: 401
        })
    }

    if(!creatorId) {
        return NextResponse.json({
            success: false,
            message: "Missing creator ID",
        }, {
            status: 400
        })
    }

    const creator = await prisma.user.findUnique({
        where: {
            id: creatorId
        },

    })


    if(!creator) {
        return NextResponse.json({
            success: false,
            message: "Creator not found",
        }, {
            status: 404
        })
    }

    if(creator.role !== "ADMIN") {
        return NextResponse.json({
            success: false,
            message: "Only admins can create new game",
        }, {
            status: 403
        })
    }



    if(!name || !image) {
        return NextResponse.json({
            success: false,
            message: "Missing required fields",
        }, {
            status: 400
        })
    }


    const game = await prisma.game.create({
        data : {
            name,
            image
        },
    })
    return NextResponse.json({
        success: true,
        message: "Game created successfully",
        game
    });

}