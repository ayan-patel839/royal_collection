"use server"

import Stripe from "stripe";
import { connectDB } from "@/lib/db";
import Order from "@/models/Order";
import Product from "@/models/Product"; // 1. Product model import karein

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string, {
    apiVersion: "2026-08-26.dahlia",
});

export async function createCheckoutSession(cartItems: any[]) {
    try {
        await connectDB();

        // 2. Cart ke saare product IDs nikaal kar DB se real data fetch karein
        const productIds = cartItems.map((item) => item._id || item.id);
        const dbProducts = await Product.find({ _id: { $in: productIds } });

        const newOrder = await Order.create({
            status: "Pending",
        });

        // 3. Har cart item ko uske real DB product se match karein
        const stripeLineItems = cartItems.map((item) => {
            const dbProduct = dbProducts.find(
                (p) => p._id.toString() === (item._id || item.id)
            );

            if (!dbProduct) {
                throw new Error(`Product not found: ${item._id || item.id}`);
            }

            return {
                price_data: {
                    currency: "inr",
                    product_data: {
                        // Apne Product schema ke hisaab se 'dbProduct.name' ya 'dbProduct.title' rakhein
                        name: dbProduct.name || dbProduct.title,
                    },
                    unit_amount: Math.round(dbProduct.price * 100),
                },
                quantity: item.quantity || 1,
            };
        });

        const session = await stripe.checkout.sessions.create({
            payment_method_types: ["card", "upi"],
            mode: "payment",
            line_items: stripeLineItems,
            success_url: `${process.env.NEXT_PUBLIC_APP_URL}/success`,
            cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/?canceled=true`,
            metadata: {
                orderId: newOrder._id.toString(),
            },
        });

        return { url: session.url };
    } catch (error: any) {
        console.log("Stripe Checkout Error:", error);
        return { error: "Payment page load nahi hua bhai" };
    }
}