import { NextResponse } from "next/server";
import prisma from "@/libs/prisma.db";
import { headers } from "next/headers";
import isVerified from "@/libs/verify.key";

export async function POST(req: Request) {
  const body = await req.json();
  const { image, url } = body;

  const apiKey = headers().get("x-api-key") || "";

  if (!isVerified(apiKey)) {
    return NextResponse.json({
      success: false,
      message: "Invalid API key",
    });
  }

  if (!image || !url) {
    return NextResponse.json(
      {
        success: false,
        message: "All fields are required",
      },
      {
        status: 400,
      }
    );
  }

  try {
    const banner = await prisma.banner.create({
      data: {
        image,
        url,
      },
    });
    return NextResponse.json(
      {
        success: true,
        data: banner,
      },
      {
        status: 200,
      }
    );
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong",
      },
      {
        status: 500,
      }
    );
  }
}
