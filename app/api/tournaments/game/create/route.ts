import isVerified from "@/libs/verify.key";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import prisma from "@/libs/prisma.db";

export async function POST(request: Request) {
  return NextResponse.json({
    success: false,
    message: "Method not allowed",
  });
}
