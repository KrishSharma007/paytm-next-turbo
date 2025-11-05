import { prisma } from '@repo/db';
import { NextResponse } from 'next/server';

// Your correct import, based on your package.json

export async function GET() {
  try {
    // 1. Create a unique email for the new user
    const uniqueEmail = `test-${Date.now()}@example.com`;

    // 2. Create a new user in the database
    console.log('Attempting to create user...');
    const newUser = await prisma.user.create({
      data: {
        email: uniqueEmail,
        name: 'Test User',
      },
    });
    console.log('User created:', newUser);

    // 3. Fetch all users from the database
    console.log('Fetching all users...');
    const allUsers = await prisma.user.findMany();
    console.log('Users fetched:', allUsers);

    // 4. Send a successful response
    return NextResponse.json({
      message: 'Prisma test successful!',
      newUser: newUser,
      allUsers: allUsers,
    });
  } catch (e: any) {
    // 5. Send an error response if something fails
    console.error('Prisma test failed:', e);
    return NextResponse.json(
      {
        message: 'Prisma test failed.',
        error: e.message,
      },
      { status: 500 }
    );
  }
}