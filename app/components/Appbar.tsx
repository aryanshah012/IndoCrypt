"use client";

import { signIn, signOut, useSession } from "next-auth/react";
import { PrimaryButton } from "./Button";

export const Appbar = () => {
    const session = useSession();
    const isLoggedIn = !!session.data?.user;

    return (
        <div className="border-b px-2 py-2 flex justify-between">
            <div className="text-xl font-bold flex flex-col justify-center">IndoCrypt</div>
            <PrimaryButton
                onClick={() => {
                    if (isLoggedIn) {
                        signOut();
                    } else {
                        signIn();
                    }
                }}
            >
                {isLoggedIn ? "Logout" : "Signin"}
            </PrimaryButton>
        </div>
    );
};