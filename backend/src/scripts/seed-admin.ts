import { getSuperAdminEnv } from "../app/config/integration-env";
import { prisma } from "../app/config/prisma";
import { auth } from "../app/lib/auth";

const seedAdmin = async (): Promise<void> => {
  const {
    SUPER_ADMIN_NAME,
    SUPER_ADMIN_EMAIL,
    SUPER_ADMIN_PASSWORD,
  } = getSuperAdminEnv();

  const normalizedEmail = SUPER_ADMIN_EMAIL.trim().toLowerCase();

  // 1. Search case-insensitively
  const matchingUsers = await prisma.user.findMany({
    where: {
      email: {
        equals: normalizedEmail,
        mode: "insensitive",
      },
    },
    select: {
      id: true,
      email: true,
      role: true,
      status: true,
    },
    take: 2,
  });

  if (matchingUsers.length > 1) {
    throw new Error("SEED_ADMIN_EMAIL_AMBIGUOUS");
  }

  const existingUser = matchingUsers[0] ?? null;

  if (existingUser) {
    if (existingUser.role !== "ADMIN") {
      throw new Error("SEED_ADMIN_EMAIL_ALREADY_IN_USE");
    }

    // Existing ADMIN found -> synchronize safe profile fields (name, status, emailVerified)
    const admin = await prisma.user.update({
      where: {
        id: existingUser.id,
      },
      data: {
        name: SUPER_ADMIN_NAME.trim(),
        status: "ACTIVE",
        emailVerified: true,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
      },
    });

    console.info(`Administrator already exists and synced: ${admin.email}`);
    return;
  }

  // 2. Create administrator account via Better Auth
  console.info(`Creating administrator account: ${normalizedEmail}`);
  const signupResult = await auth.api.signUpEmail({
    body: {
      name: SUPER_ADMIN_NAME.trim(),
      email: normalizedEmail,
      password: SUPER_ADMIN_PASSWORD,
    },
  });

  const createdUserId = signupResult.user.id;

  try {
    await prisma.$transaction(async (tx) => {
      // Promote user to ADMIN, set active, set emailVerified
      const promoted = await tx.user.updateMany({
        where: {
          id: createdUserId,
          email: normalizedEmail,
          role: "USER",
        },
        data: {
          role: "ADMIN",
          status: "ACTIVE",
          emailVerified: true,
        },
      });

      if (promoted.count !== 1) {
        throw new Error("SEED_ADMIN_PROMOTION_FAILED");
      }

      // Delete sessions created by the CLI sign-up
      await tx.session.deleteMany({
        where: {
          userId: createdUserId,
        },
      });
    });

    console.info(`Admin account created successfully: ${normalizedEmail}`);
  } catch (error) {
    console.error("Promotion failed, running compensation delete...");
    // Narrow compensation: delete only the newly created USER record if promotion failed
    await prisma.user.deleteMany({
      where: {
        id: createdUserId,
        email: normalizedEmail,
        role: "USER",
      },
    });

    throw error;
  }
};

seedAdmin()
  .catch((error: unknown) => {
    console.error("Failed to seed administrator account.");
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
