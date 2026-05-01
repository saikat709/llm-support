import { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: DefaultSession["user"] & {
      id?: string;
      role?: "admin" | "user" | "participant";
    };
  }

  interface User {
    id?: string;
    role?: "admin" | "user" | "participant";
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    role?: "admin" | "user" | "participant";
  }
}