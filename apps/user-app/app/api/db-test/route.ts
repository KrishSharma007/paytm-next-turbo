import { NextResponse } from "next/server";
// Import your shared Prisma client
import { PrismaClient } from "@repo/db";

const prisma = new PrismaClient();

// This ensures the route is re-evaluated on every request
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    // 1. Generate unique data for the test user
    const uniqueId = Date.now();
    const testEmail = `test-${uniqueId}@example.com`;
    const testNumber = `${uniqueId}`.slice(-10); // Use last 10 digits of timestamp

    // 2. CREATE: Try to create a new user
    const createdUser = await prisma.user.create({
      data: {
        email: testEmail,
        name: "DB Test User",
        number: testNumber, // This is required
        password: "test-password", // <-- FIX: Added the mandatory 'password' field
      },
    });

    // 3. READ: Try to find the user we just created
    const foundUser = await prisma.user.findUnique({
      where: {
        email: testEmail,
      },
    });

    if (!foundUser || foundUser.id !== createdUser.id) {
      throw new Error("Failed to find the user we just created.");
    }

    // 4. DELETE: Clean up the test user
    await prisma.user.delete({
      where: {
        id: createdUser.id,
      },
    });

    // 5. SUCCESS: If all steps passed, return a success message
    return NextResponse.json({
      status: "success",
      message: "Database test passed: CREATE, READ, and DELETE successful.",
      user: createdUser.email,
    });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (error: any) {
    // 5. ERROR: If any step failed, return an error message
    console.error("Database test failed:", error);
    return NextResponse.json(
      {
        status: "error",
        message: "Database test failed.",
        error: error.message || "Unknown error",
      },
      { status: 500 }
    );
  } finally {
    // 6. DISCONNECT: Always disconnect the client
    await prisma.$disconnect();
  }
}
