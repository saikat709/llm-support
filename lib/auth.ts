import { AuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import prisma from "./prisma";

export const authOptions: AuthOptions = {
    providers: [
        GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID || "",
            clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
        }),
        CredentialsProvider({
            name: "Credentials",
            credentials: {
                username: { label: "Username or Email", type: "text", placeholder: "email@domain.com or jsmith" },
                password: { label: "Password", type: "password" }
            },
            async authorize(credentials) {
                const identifier = credentials?.username;
                const password = credentials?.password;

                if (!identifier || !password) return null;

                // Check if the identifier is an email (User login)
                if (identifier.includes("@")) {
                    const user = await prisma.user.findUnique({
                        where: { email: identifier }
                    });

                    if (user && user.password === password) {
                        return {
                            id: user.id.toString(),
                            name: user.name || user.email,
                            email: user.email,
                            role: user.role.toLowerCase() === "admin" ? "admin" : "user",
                        };
                    }
                } else {
                    // It's a participant login
                    const participant = await prisma.participant.findUnique({
                        where: { username: identifier }
                    });

                    if (participant && participant.password === password) {
                        return {
                            id: participant.id,
                            name: participant.name,
                            email: participant.username, // Store username in email field for session access
                            role: "participant",
                        };
                    }
                }

                return null;
            }
        })
    ],
    pages: {
        signIn: '/login',
    },
    callbacks: {
        async jwt({ token, user, account, profile }) {
            // Initial sign in — carry id and role from the authorize() return value
            if (user) {
                token.id = user.id;
                token.role = user.role;
            }

            // Handle Google Sign-in to fetch/create user role
            if (account?.provider === "google" && profile?.email) {
                const dbUser = await prisma.user.findUnique({
                    where: { email: profile.email }
                });

                if (dbUser) {
                    token.role = dbUser.role.toLowerCase() === "admin" ? "admin" : "user";
                    token.id = dbUser.id.toString();
                } else {
                    // Create new user if they don't exist
                    const newUser = await prisma.user.create({
                        data: {
                            email: profile.email,
                            name: profile.name,
                            role: "user"
                        }
                    });
                    token.role = "user";
                    token.id = newUser.id.toString();
                }
            }
            return token;
        },
        async session({ session, token }) {
            if (session.user) {
                session.user.id = token.id as string | undefined;
                session.user.role = token.role;
            }
            return session;
        }
    },
    secret: process.env.NEXTAUTH_SECRET,
}
