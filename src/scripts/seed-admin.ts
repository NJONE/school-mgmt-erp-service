import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { z } from 'zod';
import { loadEnv } from '../config/env.js';
import { RoleModel } from '../modules/roles/models/role.model.js';
import { UserModel } from '../modules/users/models/user.model.js';

const seedConfigSchema = z.object({
  SEED_ADMIN_NAME: z.string().trim().min(1).max(160),
  SEED_ADMIN_EMAIL: z.string().trim().email().max(254),
  SEED_ADMIN_PASSWORD: z.string().min(12),
});

async function seedAdmin(): Promise<void> {
  const config = loadEnv();
  const parsedSeedConfig = seedConfigSchema.safeParse(process.env);
  if (!parsedSeedConfig.success) {
    const details = parsedSeedConfig.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid admin seed configuration: ${details}`);
  }
  const seedConfig = parsedSeedConfig.data;

  await mongoose.connect(config.MONGODB_URI);
  try {
    const roleKey = 'platform-admin';
    await RoleModel.findOneAndUpdate(
      { schoolId: null, key: roleKey },
      {
        $set: {
          name: 'Platform Administrator',
          permissions: ['*'],
          system: true,
        },
        $setOnInsert: { schoolId: null, key: roleKey },
      },
      { upsert: true, new: true },
    );

    const passwordHash = await bcrypt.hash(seedConfig.SEED_ADMIN_PASSWORD, 12);
    await UserModel.findOneAndUpdate(
      {
        schoolId: null,
        email: seedConfig.SEED_ADMIN_EMAIL.toLowerCase(),
      },
      {
        $set: {
          isPlatformAdmin: true,
          roleKeys: [roleKey],
          permissions: ['*'],
        },
        $setOnInsert: {
          schoolId: null,
          email: seedConfig.SEED_ADMIN_EMAIL.toLowerCase(),
          displayName: seedConfig.SEED_ADMIN_NAME,
          passwordHash,
          status: 'active',
        },
      },
      { upsert: true, new: true },
    );

    console.info(
      `Seeded platform administrator ${seedConfig.SEED_ADMIN_EMAIL.toLowerCase()}.`,
    );
  } finally {
    await mongoose.disconnect();
  }
}

seedAdmin().catch((error: unknown) => {
  console.error('Failed to seed platform administrator:', error);
  process.exitCode = 1;
});
