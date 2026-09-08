"use client";

import { signOut } from "next-auth/react";
import { useState } from "react";

export default function LogoutButton() {
    const [loading, setLoading] = useState(false);

    async function handleLogout() {
        if (loading) return;

        setLoading(true);

        try {
            // Auth.js session logout
            await signOut({
                redirect: false,
            });

            // Explicitly redirect to localhost
            window.location.replace("http://localhost:3000/login");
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
            className="rounded-xl bg-white px-5 py-3 font-medium text-black transition-opacity disabled:opacity-50"
        >
            {loading ? "Signing out..." : "Sign out"}
        </button>
    );
}