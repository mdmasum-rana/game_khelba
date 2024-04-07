import { NextResponse } from "next/server";
import prisma from "@/libs/prisma.db";
import bcrypt from "bcrypt";


export async function POST(request: Request) {

    const body = await request.json();
    const { email,username, password } = body;

    try {

        const user = await prisma.user.findFirst({
            where: {
                OR: [
                    {
                        email: email
                    },
                    {
                        username: username
                    }
                ]
            }
        });

        if (!user) {
            return NextResponse.json(
                {
                    success: false,
                    message: "User not found"
                },
                {
                    status: 404
                }
            );
        }

        const isPasswordCorrect = await bcrypt.compare(password, user.password);

        if (!isPasswordCorrect) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Incorrect password"
                },
                {
                    status: 401
                }
            );
        }

        return NextResponse.json(
            {
                success: true,
                message: "Login successful",
                data: user
            },
            {
                status: 200
            }
        );
        
    } catch (error : any) {
        return NextResponse.json(
            {
                success: false,
                message: error.message
            },
            {
                status: 500
            }
        );
    }

}