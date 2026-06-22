import { authConfig } from "@/app/lib/auth";
import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import db from "@/app/db";
import { Connection, Keypair, VersionedTransaction } from "@solana/web3.js";

const connection = new Connection(
    "https://mainnet.helius-rpc.com/?api-key=5935eb6e-9c4e-4031-b4b6-f1290106d2d6"
);

export async function POST(req: NextRequest) {
    const session = await getServerSession(authConfig);
    if (!session?.user) {
        return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const { quoteResponse } = await req.json();
    if (!quoteResponse) {
        return NextResponse.json(
            { error: "Quote response is required" },
            { status: 400 }
        );
    }

    const solWallet = await db.solWallet.findFirst({
        where: { userId: session.user.uid },
    });

    if (!solWallet) {
        return NextResponse.json(
            { error: "No Solana wallet found" },
            { status: 404 }
        );
    }

    const { swapTransaction } = await fetch(
        "https://quote-api.jup.ag/v6/swap",
        {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                quoteResponse,
                userPublicKey: solWallet.publicKey,
                wrapAndUnwrapSol: true,
            }),
        }
    ).then(res => res.json());

    const swapTransactionBuf = Buffer.from(swapTransaction, "base64");
    const transaction = VersionedTransaction.deserialize(swapTransactionBuf);
    const privateKey = decodePrivateKey(solWallet.privateKey);

    transaction.sign([privateKey]);

    const latestBlockHash = await connection.getLatestBlockhash();
    const txid = await connection.sendRawTransaction(
        transaction.serialize(),
        { skipPreflight: true, maxRetries: 2 }
    );

    await connection.confirmTransaction({
        blockhash: latestBlockHash.blockhash,
        lastValidBlockHeight: latestBlockHash.lastValidBlockHeight,
        signature: txid,
    });

    return NextResponse.json({ txnId: txid });
}

function decodePrivateKey(privateKey: string): Keypair {
    const arr = privateKey.split(",").map(Number);
    const privateKeyUintArr = Uint8Array.from(arr);
    return Keypair.fromSecretKey(privateKeyUintArr);
}
