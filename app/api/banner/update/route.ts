import isVerified from "@/libs/verify.key";
import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

import prisma from "@/libs/prisma.db";

export async function PUT(req: NextRequest) {
  const body = await req.json();
  const { image, url } = body;

  const id = req.nextUrl.searchParams.get("id");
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

  if (!id) {
    return NextResponse.json(
      {
        success: false,
        message: "Missing banner ID",
      },
      {
        status: 400,
      }
    );
  }

  try {
    const banner = await prisma.banner.update({
      where: {
        id,
      },
      data: {
        image,
        url,
      },
    });

    if (!banner) {
      return NextResponse.json({
        success: false,
        message: "Banner not found",
      });
    }

    return NextResponse.json({ success: true, data: banner });
  } catch (error) {
    return NextResponse.json({
      success: false,
      message: "Something went wrong",
    });
  }
}
