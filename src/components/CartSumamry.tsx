"use client";

import { useTransition } from "react";
import { createCheckoutSession } from "@/actions/stripeActions";
import { useCartStore } from "@/store/useCartStore";
import { usePathname } from "next/navigation";

export default function CartSummary() {
  const cart = useCartStore((state) => state.cart);
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  // Quantity ke saath exact total bill aur item count calculate karein
  const totalBill = cart.reduce(
    (total, item) => total + item.price * (item.quantity || 1),
    0
  );
  const totalItems = cart.reduce(
    (sum, item) => sum + (item.quantity || 1),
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

  // /cart page par bhi hide karein taaki duplicate checkout bar na dikhe
  if (
    pathname === "/success" ||
    pathname === "/cart" ||
    pathname?.startsWith("/admin")
  ) {
    return null;
  }

  if (cart.length === 0) return null;

  return (
    <div className="fixed bottom-0 left-0 w-full bg-black/85 backdrop-blur-xl border-t border-zinc-800 p-4 shadow-2xl z-50">
      <div className="max-w-6xl mx-auto flex justify-between items-center">
        {/* Left Side: Cart Info */}
        <div>
          <h3 className="text-sm font-extrabold text-white tracking-widest uppercase mb-1">
            Cart Summary
          </h3>
          <p className="text-sm text-zinc-400 font-medium">
            {totalItems} {totalItems === 1 ? "Item" : "Items"} Selected
          </p>
        </div>

        {/* Right Side: Total & Action */}
        <div className="flex items-center gap-6 md:gap-10">
          <div className="text-right hidden md:block">
            <p className="text-xs text-zinc-500 uppercase tracking-widest font-bold mb-1">
              Grand Total
            </p>
            <p className="text-3xl font-extrabold text-white tracking-tighter">
              ₹{totalBill.toLocaleString("en-IN")}
            </p>
          </div>

          {/* Premium Apple-Style Checkout Button */}
          <button
            onClick={handleCheckout}
            disabled={isPending}
            className={`px-8 py-3.5 rounded-full font-bold text-sm tracking-wide transition-all duration-300 shadow-2xl flex items-center justify-center gap-2 ${isPending
              ? "bg-zinc-800 text-zinc-500 cursor-not-allowed border border-zinc-700 hover:bg-zinc-600 hover:text-white"
              : "bg-white text-black active:scale-95 hover:bg-zinc-400 hover:shadow-[0_0_20px_rgba(255,255,255,0.2)]"
              }`}
          >
            {isPending ? (
              <>
                <span className="w-5 h-5 border-2 border-zinc-500 border-t-transparent rounded-full animate-spin cursor-not-allowed"></span>
                PROCESSING...
              </>
            ) : (
              <>
                CHECKOUT <span>➔</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}