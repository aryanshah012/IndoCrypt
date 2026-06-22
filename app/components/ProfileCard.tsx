"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { PrimaryButton, TabButton } from "./Button";
import { useEffect, useState } from "react";
import { useTokens } from "../api/hooks/useTokens";
import { TokenList } from "./TokenList";
import { Swap } from "./Swap";

type TabType = "tokens" | "send" | "add_funds" | "swap" | "withdraw";

const TABS: { id: TabType; name: string }[] = [
    { id: "tokens", name: "Tokens" },
    { id: "send", name: "Send" },
    { id: "add_funds", name: "Add funds" },
    { id: "withdraw", name: "Withdraw" },
    { id: "swap", name: "Swap" },
];

export const ProfileCard = ({ publicKey }: { publicKey: string }) => {
    const session = useSession();
    const router = useRouter();
    const [selectedTab, setSelectedTab] = useState<TabType>("tokens");
    const { tokenBalances, loading } = useTokens(publicKey);

    useEffect(() => {
        if (session.status === "unauthenticated") {
            router.push("/");
        }
    }, [session.status, router]);

    if (session.status === "loading") return <div>Loading...</div>;
    if (!session.data?.user) return null;

    return (
        <div className="pt-8 flex justify-center">
            <div className="max-w-4xl bg-white rounded shadow w-full">
                <UserGreeting
                    image={session.data.user.image ?? ""}
                    name={session.data.user.name ?? ""}
                />

                <div className="w-full flex px-10">
                    {TABS.map(tab => (
                        <TabButton
                            key={tab.id}
                            active={tab.id === selectedTab}
                            onClick={() => setSelectedTab(tab.id)}
                        >
                            {tab.name}
                        </TabButton>
                    ))}
                </div>

                <div>
                    {selectedTab === "tokens" && (
                        <Assets
                            tokenBalances={tokenBalances}
                            loading={loading}
                            publicKey={publicKey}
                        />
                    )}
                    {selectedTab === "swap" && (
                        <Swap tokenBalances={tokenBalances} publicKey={publicKey} />
                    )}
                    {selectedTab !== "swap" && selectedTab !== "tokens" && (
                        <ComingSoon />
                    )}
                </div>
            </div>
        </div>
    );
};

function ComingSoon() {
    return <div className="bg-slate-50 py-32 px-10 flex justify-center">Coming soon</div>;
}

function Assets({
    publicKey,
    tokenBalances,
    loading,
}: {
    publicKey: string;
    tokenBalances: { totalBalance: number; tokens: any[] } | null;
    loading: boolean;
}) {
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        if (!copied) return;
        const timer = setTimeout(() => setCopied(false), 3000);
        return () => clearTimeout(timer);
    }, [copied]);

    if (loading) return <div className="p-12">Loading...</div>;

    return (
        <div className="text-slate-500">
            <div className="mx-12 py-2">Account assets</div>
            <div className="flex justify-between mx-12">
                <div className="flex items-end">
                    <span className="text-5xl font-bold text-black">
                        ${tokenBalances?.totalBalance || 0}
                    </span>
                    <span className="text-3xl font-bold pl-2">USD</span>
                </div>
                <PrimaryButton
                    onClick={() => {
                        navigator.clipboard.writeText(publicKey);
                        setCopied(true);
                    }}
                >
                    {copied ? "Copied" : "Your wallet address"}
                </PrimaryButton>
            </div>
            <div className="pt-4 bg-slate-50 p-12 mt-4">
                <TokenList tokens={tokenBalances?.tokens || []} />
            </div>
        </div>
    );
}

function UserGreeting({ image, name }: { image: string; name: string }) {
    return (
        <div className="flex p-12">
            <img src={image} alt={name} className="rounded-full w-16 h-16 mr-4" />
            <div className="text-2xl font-semibold flex flex-col justify-center">
                Welcome back, {name}
            </div>
        </div>
    );
}