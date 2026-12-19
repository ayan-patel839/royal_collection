"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useCartStore } from "@/store/useCartStore";
import { createCheckoutSession } from "@/actions/stripeActions";

export default function CartPage() {
    const [mounted, setMounted] = useState(false);
    const [isPending, startTransition] = useTransition();

    const cart = useCartStore((state) => state.cart);
    const addToCart = useCartStore((state) => state.addToCart);
    const decreaseQuantity = useCartStore((state) => state.decreaseQuantity);
    const removeFromCart = useCartStore((state) => state.removeFromCart);
    const clearCart = useCartStore((state) => state.clearCart);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) {
        return (
            <div className="min-h-screen bg-black text-white flex items-center justify-center">
                <p className="text-zinc-400 animate-pulse">Loading your Royal Cart...</p>
            </div>
        );
    }

    const subtotal = cart.reduce(
        (sum, item) => sum + item.price * (item.quantity || 1),
        0
    );

    const handleCheckout = () => {
        startTransition(async () => {
            const data = await createCheckoutSession(cart);
            if (data.url) {
                window.location.href = data.url;
            } else {
                alert("Checkout Error: " + data.error);
            }
        });
    };

    return (
        <main className="min-h-screen bg-black text-white py-10 px-4 sm:px-6">
            <div className="max-w-5xl mx-auto">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-6">
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-wide text-white">
                            Your Shopping Cart 🛒
                        </h1>
                        <p className="mt-1 text-sm text-zinc-400">
                            Review your selected items or update quantities before checkout.
                        </p>
                    </div>

                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900/70 px-4 py-2.5 text-sm font-medium text-zinc-200 hover:border-amber-500/50 hover:text-amber-400 transition"
                    >
                        ← Continue Shopping
                    </Link>
                </div>

                {/* Empty State */}
                {cart.length === 0 ? (
                    <div className="mt-16 rounded-2xl border border-zinc-800 bg-zinc-950 p-12 text-center">
                        <p className="text-4xl mb-3">🛍️</p>
                        <h2 className="text-xl font-bold text-white">Your Cart Is Empty </h2>
                        <p className="mt-2 text-sm text-zinc-400 max-w-md mx-auto">
                            Explore Our Products With AI Shopping Assistant.
                        </p>
                        <Link
                            href="/"
                            className="mt-6 inline-block rounded-xl bg-amber-500 px-6 py-3 text-sm font-bold text-zinc-950 hover:bg-amber-400 transition"
                        >
                            Explore Royal Collection
                        </Link>
                    </div>
                ) : (
                    <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Left: Cart Items List */}
                        <div className="lg:col-span-2 space-y-4">
                            {cart.map((item, idx) => {
                                const qty = item.quantity || 1;
                                const itemSize = item.size || "Standard";

                                return (
                                    <div
                                        key={`${item._id}-${itemSize}-${idx}`}
                                        className="flex flex-col sm:flex-row items-center gap-4 rounded-2xl border border-zinc-800 bg-zinc-950 p-4 sm:p-5 hover:border-zinc-700 transition"
                                    >
                                        {/* Product Image */}
                                        <div className="h-24 w-24 shrink-0 rounded-xl border border-zinc-800 bg-white p-2 flex items-center justify-center">
                                            {item.image ? (
                                                <img
                                                    src={item.image}
                                                    alt={item.name}
                                                    className="h-full w-full object-contain"
                                                />
                                            ) : (
                                                <span className="text-2xl">👑</span>
                                            )}
                                        </div>

                                        {/* Product Info */}
                                        <div className="min-w-0 flex-1 text-center sm:text-left">
                                            <h3 className="text-base sm:text-lg font-bold text-white truncate">
                                                {item.name}
                                            </h3>
                                            <div className="mt-1 flex flex-wrap items-center justify-center sm:justify-start gap-2 text-xs sm:text-sm text-zinc-400">
                                                {itemSize !== "Standard" && (
                                                    <span className="rounded-md bg-zinc-900 border border-zinc-800 px-2 py-0.5 text-zinc-300">
                                                        Size: {itemSize}
                                                    </span>
                                                )}
                                                <span>
                                                    Unit Price: ₹{Number(item.price).toLocaleString("en-IN")}
                                                </span>
                                            </div>
                                            <p className="mt-2 text-base font-extrabold text-amber-400">
                                                ₹{Number(item.price * qty).toLocaleString("en-IN")}
                                            </p>
                                        </div>

                                        {/* Minus / Quantity / Plus + Manual Remove Controls */}
                                        <div className="flex items-center gap-3">
                                            <div className="flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-sm">
                                                <button
                                                    type="button"
                                                    onClick={() => decreaseQuantity(item._id, itemSize)}
                                                    title="Decrease quantity"
                                                    className="h-7 w-7 rounded-lg bg-zinc-800 text-sm font-bold text-zinc-200 hover:bg-red-500 hover:text-white transition cursor-pointer"
                                                >
                                                    −
                                                </button>

                                                <strong className="min-w-[1.5rem] text-center text-white">
                                                    {qty}
                                                </strong>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        addToCart({
                                                            _id: item._id,
                                                            name: item.name,
                                                            price: item.price,
                                                            size: itemSize,
                                                            quantity: 1,
                                                            image: item.image,
                                                        })
                                                    }
                                                    title="Increase quantity"
                                                    className="h-7 w-7 rounded-lg bg-zinc-800 text-sm font-bold text-amber-400 hover:bg-amber-500 hover:text-zinc-950 transition cursor-pointer"
                                                >
                                                    +
                                                </button>
                                            </div>

                                            <button
                                                type="button"
                                                onClick={() => removeFromCart(item._id, itemSize)}
                                                className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2 text-xs sm:text-sm font-semibold text-red-400 hover:bg-red-500 hover:text-white transition cursor-pointer"
                                            >
                                                🗑️ Remove
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}

                            {/* Clear Entire Cart */}
                            <div className="flex justify-end pt-2">
                                <button
                                    type="button"
                                    onClick={clearCart}
                                    className="text-xs sm:text-sm text-zinc-500 hover:text-red-400 underline underline-offset-4 transition cursor-pointer"
                                >
                                    Clear Entire Cart
                                </button>
                            </div>
                        </div>

                        {/* Right: Order Summary Box */}
                        <div className="h-fit rounded-2xl border border-amber-500/30 bg-zinc-950 p-6 shadow-xl">
                            <h2 className="text-lg font-bold text-white border-b border-zinc-800 pb-3">
                                Order Summary
                            </h2>

                            <div className="mt-4 space-y-3 text-sm">
                                <div className="flex justify-between text-zinc-400">
                                    <span>Items Total</span>
                                    <span className="text-white font-medium">
                                        ₹{Number(subtotal).toLocaleString("en-IN")}
                                    </span>
                                </div>
                                <div className="flex justify-between text-zinc-400">
                                    <span>Shipping</span>
                                    <span className="text-emerald-400 font-medium">FREE</span>
                                </div>
                                <div className="border-t border-zinc-800 pt-3 flex justify-between text-base font-bold">
                                    <span className="text-white">Grand Total</span>
                                    <span className="text-amber-400 text-lg">
                                        ₹{Number(subtotal).toLocaleString("en-IN")}
                                    </span>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={handleCheckout}
                                disabled={isPending}
                                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 py-3.5 text-sm font-bold text-zinc-950 shadow-lg shadow-amber-500/15 hover:bg-amber-400 disabled:opacity-60 disabled:cursor-not-allowed transition cursor-pointer"
                            >
                                {isPending ? (
                                    <>
                                        <span className="h-4 w-4 border-2 border-zinc-950 border-t-transparent rounded-full animate-spin"></span>
                                        Connecting to Stripe...
                                    </>
                                ) : (
                                    <>Proceed to Checkout →</>
                                )}
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </main>
    );
}