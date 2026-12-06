// Put this file beside your backend package.json.
// Run from that folder with: npx ts-node .\reset-admin.ts
import { env } from "./src/config/env";
import { prisma } from "./src/config/prisma";
import { hashPassword } from "./src/utils/password";

async function resetAdmin() {
  const passwordHash = await hashPassword(env.ADMIN_PASSWORD);
  const { email } = await prisma.user.upsert({
    where: { email: env.ADMIN_EMAIL },
    update: { name: env.ADMIN_NAME, passwordHash },
    create: { email: env.ADMIN_EMAIL, name: env.ADMIN_NAME, passwordHash },
    select: { email: true },
  });
  console.log(`Admin ready for ${email}.`);
}

resetAdmin()
  .catch((error: unknown) => {
    const code = typeof error === "object" && error && "code" in error ? ` (${error.code})` : "";
    console.error(`Could not update the admin account${code}. Check the backend database connection and migrations.`);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
