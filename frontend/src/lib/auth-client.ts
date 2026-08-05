import { createAuthClient } from "better-auth/react";
import { publicEnv } from "./env";

export const authClient = createAuthClient({
  baseURL: publicEnv.NEXT_PUBLIC_AUTH_BASE_URL,
  fetchOptions: {
    credentials: "include",
  },
});

export const { useSession, signIn, signOut, signUp } = authClient;
