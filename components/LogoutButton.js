"use client";

import { signOut } from "next-auth/react";
import { useState } from "react";

export default function LogoutButton() {
    const [loading, setLoading] = useState(false);

    async function handleLogout() {
        if (loading) return;

        setLoading(true);

        try {
            await signOut({
                redirect: true,
                callbackUrl: "/login",
            });
        } catch (error) {
            console.error("LOGOUT_ERROR:", error);
            setLoading(false);
        }
    }

    return (
        <button
            type="button"
            onClick={handleLogout}
            disabled={loading}
            aria-busy={loading}
            className="rounded-xl bg-white px-5 py-3 font-medium text-black transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
            {loading ? "Signing out..." : "Sign out"}
        </button>
    );
}