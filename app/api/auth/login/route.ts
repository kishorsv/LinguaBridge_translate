import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, password, demoRole } = body;

    let targetEmail = email;
    if (demoRole === "ADMIN") {
      targetEmail = "admin@linguabridge.ai";
    } else if (demoRole === "USER") {
      targetEmail = "kishor@linguabridge.ai";
    }

    let user = await prisma.user.findUnique({
      where: { email: targetEmail || "kishor@linguabridge.ai" },
      include: {
        profile: true,
        preferences: true,
        subscription: true,
      },
    });

    if (!user) {
      // Fallback create demo user if db was re-initialized
      user = await prisma.user.create({
        data: {
          name: demoRole === "ADMIN" ? "Admin Operator" : "Kishor S V",
          email: targetEmail || "kishor@linguabridge.ai",
          role: demoRole === "ADMIN" ? "ADMIN" : "USER",
          profile: {
            create: {
              nativeLanguage: "kn",
              targetLanguage: "en",
              jobTitle: "Software Engineer",
              company: "NextGen AI Labs",
            },
          },
        },
        include: {
          profile: true,
          preferences: true,
          subscription: true,
        },
      });
    }

    const response = NextResponse.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        profile: user.profile,
        subscription: user.subscription,
      },
    });

    // Set simple session cookie
    response.cookies.set("lb_session", JSON.stringify({ id: user.id, role: user.role, email: user.email }), {
      httpOnly: false,
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: "/",
    });

    return response;
  } catch (error: any) {
    return NextResponse.json(
      { error: "Authentication failed", details: error.message },
      { status: 500 }
    );
  }
}

