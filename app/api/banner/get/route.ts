import { NextRequest, NextResponse } from "next/server";

import prisma from "@/libs/prisma.db";
import { headers } from "next/headers";
import isVerified from "@/libs/verify.key";

export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams;
  const id = searchParams.get("id");

  const apiKey = headers().get("x-api-key") || ""; 

  if (!isVerified(apiKey)) {
    return NextResponse.json({
      success: false,
      message: "Invalid API key",
    });
  }

  if (id) {
    const banner = await prisma.banner.findUnique({
      where: {
        id: id,
      },
    });

    if (!banner) {
      return NextResponse.json({
        success: false,
        message: "Banner not found",
      });
    }

    return NextResponse.json({
      success: true,
      data: banner,
    });
  }

  const banners = await prisma.banner.findMany();
  if (!banners) {
    return NextResponse.json({
      success: false,
      message: "Banner not found",
    });
  }
  return NextResponse.json({
    success: true,
    data: banners,
  });
}
