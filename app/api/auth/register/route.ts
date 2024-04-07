import { NextResponse } from "next/server";
import prisma from "@/libs/prisma.db";
import bcrypt from "bcrypt";


export async function POST(request: Request) {
  const body = await request.json();

  const { username, email, password } = body;

  if (!username || !email || !password) {
    return NextResponse.json(
      {
        success: false,
        message: "Please provide all required fields",
      },
      { status: 400 }
    );
  }

  try {

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
    data: {
      username : username,
      email: email,
      password: hashedPassword,
    },
  });
  
  return NextResponse.json(
    {
      success: true,
      message: "User created successfully",
      data: user,

    },
    { status: 201 }
  );
  } catch ( error :any) {
    return NextResponse.json(
      {
        success: false,
        message: error.message,
      },
      { status: 400 }
    )
  }
  
}
