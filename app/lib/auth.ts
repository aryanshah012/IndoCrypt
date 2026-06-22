import GoogleProvider from "next-auth/providers/google";
import db from "@/app/db";
import { Keypair } from "@solana/web3.js";
import { Session } from "next-auth";

export interface CustomSession extends Session {
    user: {
        email: string;
        name: string;
        image: string;
        uid: string;
    };
}

export const authConfig = {
    secret: process.env.NEXTAUTH_SECRET || "secret",
    providers: [
        GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID ?? "",
            clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
        }),
    ],
    callbacks: {
        session: ({ session, token }: any): CustomSession => {
            if (session.user && token.uid) {
                session.user.uid = token.uid;
            }
            return session as CustomSession;
        },
        jwt: async ({ token, account }: any) => {
            if (!account) return token;

            const user = await db.user.findFirst({
                where: { sub: account.providerAccountId },
            });

            if (user) {
                token.uid = user.id;
            }
            return token;
        },
        signIn: async ({ account, profile }: any) => {
            if (account?.provider !== "google") return false;

            const email = profile?.email;
            if (!email) return false;

            const existingUser = await db.user.findFirst({
                where: { username: email },
            });

            if (existingUser) return true;

            const keypair = Keypair.generate();
            const publicKey = keypair.publicKey.toBase58();

            await db.user.create({
                data: {
                    username: email,
                    name: profile?.name,
                    profilePicture: profile?.picture,
                    provider: "Google",
                    sub: account.providerAccountId,
                    solWallet: {
                        create: {
                            publicKey,
                            privateKey: keypair.secretKey.toString(),
                        },
                    },
                    inrWallet: {
                        create: { balance: 0 },
                    },
                },
            });

            return true;
        },
    },
};