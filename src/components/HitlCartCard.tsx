"use client";

import { useState } from "react";
import { useCartStore } from "@/store/useCartStore";
import type { CartProposal } from "@/actions/ai-assistant";

export function HitlCartCard({
    proposal,
    onClose,
}: {
    proposal: CartProposal;
    onClose: () => void;
}) {
    const [status, setStatus] = useState<"PENDING" | "CONFIRMED">("PENDING");
    const addToCart = useCartStore((state) => state.addToCart);

    const qty = proposal.quantity ?? 1;
    const itemSize = proposal.size ?? "Standard";
    const itemImage = proposal.image ?? undefined;
    const itemSpecs = proposal.description ?? undefined;

    const handleConfirm = () => {
        addToCart({
            _id: proposal._id,
            name: proposal.name,
            price: proposal.price,
            size: itemSize,
            quantity: qty,
            image: itemImage,
        });
        setStatus("CONFIRMED");
        setTimeout(() => {
            onClose();
        }, 900);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md">
            <div className="w-full max-w-2xl rounded-2xl border border-amber-500/50 bg-zinc-950 p-6 sm:p-8 text-white shadow-2xl shadow-amber-500/10">
                {/* Top Bar */}
                <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
                    <div className="flex items-center gap-2">
                        <span className="text-base">✨</span>
                        <span className="text-xs sm:text-sm font-bold uppercase tracking-widest text-amber-400">
                            Confirm Add To Cart
                        </span>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg px-2.5 py-1 text-sm text-zinc-400 hover:bg-zinc-800 hover:text-white cursor-pointer"
                    >
                        ✕
                    </button>
                </div>

                {/* Large Product Showcase */}
                <div className="mt-6 flex flex-col sm:flex-row items-center sm:items-start gap-6">
                    {itemImage && (
                        <div className="flex h-48 w-48 sm:h-56 sm:w-56 shrink-0 items-center justify-center rounded-2xl border border-zinc-800 bg-white p-3 shadow-inner">
                            <img
                                src={itemImage}
                                alt={proposal.name}
                                className="h-full w-full object-contain"
                            />
                        </div>
                    )}

                    <div className="min-w-0 flex-1 text-center sm:text-left">
                        <h3 className="text-xl sm:text-2xl font-bold text-white leading-snug">
                            {proposal.name}
                        </h3>

                        {itemSpecs && (
                            <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-zinc-300">
                                {itemSpecs}
                            </p>
                        )}

                        {/* Size & Quantity Pills */}
                        <div className="mt-4 flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                            {itemSize !== "Standard" && (
                                <span className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1 text-xs sm:text-sm text-zinc-300">
                                    Size: <strong className="text-white">{itemSize}</strong>
                                </span>
                            )}
                            <span className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1 text-xs sm:text-sm text-zinc-300">
                                Quantity: <strong className="text-white">{qty}</strong>
                            </span>
                        </div>

                        {/* Price */}
                        <div className="mt-5">
                            <span className="text-xs uppercase tracking-wider text-zinc-500 block">
                                Total Price
                            </span>
                            <p className="text-2xl sm:text-3xl font-extrabold text-amber-400">
                                ₹{Number(proposal.price * qty).toLocaleString("en-IN")}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Action Buttons */}
                {status === "PENDING" ? (
                    <div className="mt-7 flex flex-col sm:flex-row gap-3">
                        <button
                            type="button"
                            onClick={handleConfirm}
                            className="flex-1 rounded-xl bg-amber-500 px-5 py-3.5 text-sm sm:text-base font-bold text-zinc-950 shadow-lg shadow-amber-500/20 transition hover:bg-amber-400 cursor-pointer"
                        >
                            ✅ Confirm & Add to Cart
                        </button>
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-xl border border-zinc-700 px-5 py-3.5 text-sm sm:text-base font-medium text-zinc-300 transition hover:bg-zinc-800 cursor-pointer"
                        >
                            Cancel
                        </button>
                    </div>
                ) : (
                    <div className="mt-7 rounded-xl bg-emerald-500/10 border border-emerald-500/30 px-4 py-3.5 text-center text-sm sm:text-base font-semibold text-emerald-400">
                        ✅ Added to your cart!
                    </div>
                )}
            </div>
        </div>
    );
}