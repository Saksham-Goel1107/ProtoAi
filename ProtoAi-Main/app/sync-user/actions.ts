"use server";

import { auth, currentUser } from "@clerk/nextjs/server";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";

export async function syncUser() {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("Unauthorized");
  }

  // Get user data from Clerk
  const user = await currentUser();

  if (!user) {
    throw new Error("User not found");
  }

  const email = user.primaryEmailAddress?.emailAddress;
  const firstName = user.firstName;
  const lastName = user.lastName;

  if (!email) {
    throw new Error("Email not found");
  }

  // Upsert user in DB
  await prisma.user.upsert({
    where: { clerkId: userId },
    update: {
      email,
      firstName,
      lastName,
      updatedAt: new Date(),
    },
    create: {
      clerkId: userId,
      email,
      firstName,
      lastName,
    },
  });

  // Redirect to dashboard after sync
  redirect("/dashboard");
}