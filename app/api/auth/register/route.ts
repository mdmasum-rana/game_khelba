import prisma from "@/libs/prisma.db";
import bcrypt from "bcrypt";
import { NextResponse } from "next/server";
import { headers } from "next/headers";
import isVerified from "../../../../libs/verify.key";
import { validateEmail, validatePassword, validateUsername } from "@/libs/validator.field";

export async function POST(req: Request) {

  const apiKey = headers().get("x-api-key") || "";

  if (!isVerified(apiKey)) {
    return NextResponse.json({
      success: false,
      message: "Invalid API key",
    },{status: 401});
  }

  const { username, email, password } = await req.json();

  if (!username || !email || !password) {
    return NextResponse.json({
      success: false,
      message: "All fields are required",
    },{status: 400});
  }

  if (!validateUsername(username) || !validateEmail(email) || !validatePassword(password)) {
    return NextResponse.json({
      success: false,
      message: "Invalid username, email or password",
    },{status: 400});
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  try {
    const user = await prisma.user.create({
      data: {
        username,
        email,
        password: hashedPassword,
        statistics:{
          create: {
          }
        }
      },
    });

    const statistics = await prisma.statistics.findMany({
      where: {
        userId: user.id
      }
    })

    return NextResponse.json({
      success: true,
      message: "User created successfully",
      data: {
        user,
        statistics
      },
    },{status: 201});

  } catch (error) {

    if ((error as Error).message.includes("username")) {
      return NextResponse.json({
        success: false,
        message: "Username already exists",
      },{status: 400});
    }

    if ((error as Error).message.includes("email")) {
      return NextResponse.json({
        success: false,
        message: "Email already exists",
      },{status: 400});
    }

    return NextResponse.json({
      success: false,
      message: (error as Error).message,
    },{status: 500});
  }
}
