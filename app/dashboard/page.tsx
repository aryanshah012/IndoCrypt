import { getServerSession } from "next-auth";
import { ProfileCard } from "../components/ProfileCard";
import db from "@/app/db";
import { authConfig } from "../lib/auth";

async function getUserWallet() {
    const session = await getServerSession(authConfig);

    if (!session?.user?.uid) {
        return { error: "Not authenticated" };
    }

    const wallet = await db.solWallet.findFirst({
        where: { userId: session.user.uid },
        select: { publicKey: true },
    });

    if (!wallet?.publicKey) {
        return { error: "No Solana wallet found" };
    }

    return { error: null, publicKey: wallet.publicKey };
}

export default async function Dashboard() {
    const result = await getUserWallet();

    if (result.error) {
        return <div className="p-4">Error: {result.error}</div>;
    }

    return <ProfileCard publicKey={result.publicKey!} />;
}