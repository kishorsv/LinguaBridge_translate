import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await prisma.translationSession.findUnique({
      where: { id: params.id },
      include: {
        messages: {
          orderBy: { timestamp: "asc" },
        },
      },
    });

    if (!session) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, session });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to fetch session", details: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    if (params.id === "all") {
      // Purge all user session records (Privacy requirement)
      await prisma.translationMessage.deleteMany({});
      await prisma.translationSession.deleteMany({});
      return NextResponse.json({
        success: true,
        message: "All translation session history has been permanently deleted.",
      });
    }

    await prisma.translationSession.delete({
      where: { id: params.id },
    });

    return NextResponse.json({
      success: true,
      message: `Session ${params.id} permanently deleted.`,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Could not delete session", details: error.message },
      { status: 500 }
    );
  }
}

