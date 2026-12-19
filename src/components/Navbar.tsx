"use client";

import { useCartStore } from "@/store/useCartStore";
import { usePathname } from "next/navigation";
import Link from "next/link";

export default function Navbar() {
    const cart = useCartStore((state) => state.cart);
    const pathname = usePathname();

    // Hide Navbar on specific routes (e.g., checkout success, login, admin) to maintain user focus on critical flows.
    if (pathname === '/success' || pathname === '/login' || pathname.startsWith('/admin')) {
        return null;
    }

    const totalItems = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);

    return (
        <nav className="bg-black text-white p-4 sticky top-0 z-50 border-b border-zinc-800/80 backdrop-blur-md">
            <div className="max-w-6xl mx-auto flex justify-between items-center">
                <Link href="/" className="text-2xl font-extrabold tracking-widest text-white uppercase hover:opacity-90 transition">
                    Royal Collection <span className="text-xl">👑</span>
                </Link>

                {/* Apple-style minimalist Cart Badge */}
                <Link
                    href="/cart"
                    className="flex items-center gap-3 bg-zinc-900/50 hover:bg-zinc-800 px-5 py-2 rounded-full border border-zinc-700 hover:border-amber-500/50 transition-all cursor-pointer"
                >
                    <span className="text-lg">🛒</span>
                    <span className="font-bold text-lg text-white">
                        {totalItems}
                    </span>
                </Link>
            </div>
        </nav>
    );
}