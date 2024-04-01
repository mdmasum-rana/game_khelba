import { NextResponse } from "next/server";
import prisma from "@/libs/prisma.db";

export async function GET(request: Request) {
  const posts = await prisma.post.findMany();
  return NextResponse.json(
    {
      success: true,
      message: "Posts fetched successfully",
      data: posts,
    },
    {
      status: 200,
    }
  );
}
