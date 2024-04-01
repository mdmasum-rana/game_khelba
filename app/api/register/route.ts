import { NextResponse } from "next/server";
import prisma from "@/libs/prisma.db";
import { randomFill, randomUUID } from "crypto";
export async function POST(request: Request) {
  const body = await request.json();

  const user = await prisma.user.create({
    data: {
      name: body.name,
      email: body.email,
      password: body.password,
    },
  });

  const post = await prisma.post.create({
    data: {
      title: "Hello, World!",
      content: "This is my first post.",
      published: true,
      author: {
        connect: {
          id: user.id,
        },
      },
    },
  });

  return NextResponse.json(
    {
      success: true,
      message: "User created successfully",
      data: user,
      post
    },
    { status: 201 }
  );
}
