"use client";

import { signIn, useSession } from "next-auth/react";
import { SecondaryButton } from "./Button";
import { useRouter } from "next/navigation";

export const Hero = () => {
    const session = useSession();
    const router = useRouter();
    const isLoggedIn = !!session.data?.user;

    return (
        <div>
            <div className="text-6xl font-medium">
                <span>The Indian Cryptocurrency</span>
                <span className="text-blue-500 pl-4">Revolution</span>
            </div>
            <div className="flex justify-center pt-4 text-2xl text-slate-500">
                Create a frictionless wallet from India with just a Google Account.
            </div>
            <div className="flex justify-center pt-2 text-2xl text-slate-500">
                Convert your INR into Cryptocurrency
            </div>
            <div className="pt-8 flex justify-center">
                <SecondaryButton
                    onClick={() => {
                        if (isLoggedIn) {
                            router.push("/dashboard");
                        } else {
                            signIn("google");
                        }
                    }}
                >
                    {isLoggedIn ? "Go to Dashboard" : "Login with Google"}
                </SecondaryButton>
            </div>
        </div>
    );
};