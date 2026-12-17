import { z } from "zod";

const serverSchema = z.object({
  DATABASE_URL: z.string().min(1),
  BETTER_AUTH_SECRET: z.string().min(32),
  BETTER_AUTH_URL: z.string().url(),
});

const clientSchema = z.object({
  NEXT_PUBLIC_APP_URL: z.string().url(),
});

const processEnv = {
  DATABASE_URL: process.env.DATABASE_URL,
  BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
  BETTER_AUTH_URL: process.env.BETTER_AUTH_URL,
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
};

// Evaluate environment variables
const isServer = typeof window === "undefined";

const parsedServer = serverSchema.safeParse(processEnv);
const parsedClient = clientSchema.safeParse(processEnv);

if (!parsedServer.success && isServer) {
  console.error("❌ Invalid environment variables:", parsedServer.error.flatten().fieldErrors);
}

if (!parsedClient.success) {
  console.error("❌ Invalid client environment variables:", parsedClient.error.flatten().fieldErrors);
}

export const env = {
  ...parsedServer.data,
  ...parsedClient.data,
};
