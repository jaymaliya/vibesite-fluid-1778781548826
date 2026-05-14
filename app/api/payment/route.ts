import { NextRequest, NextResponse } from "next/server";

const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID || "rzp_test_";
const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || "";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { amount = 299900, currency = "INR", receipt } = body;

    // If no secret is configured, return a mock response for demo
    if (!RAZORPAY_KEY_SECRET || RAZORPAY_KEY_SECRET === "") {
      return NextResponse.json({
        id: `order_demo_${Date.now()}`,
        amount: amount,
        currency: currency,
        status: "created",
        key: RAZORPAY_KEY_ID,
        receipt: receipt || `fluid_${Date.now()}`,
        demo: true,
      });
    }

    // Real Razorpay order creation
    const authString = Buffer.from(
      `${RAZORPAY_KEY_ID}:${RAZORPAY_KEY_SECRET}`
    ).toString("base64");

    const response = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Basic ${authString}`,
      },
      body: JSON.stringify({
        amount: amount,
        currency: currency,
        receipt: receipt || `fluid_${Date.now()}`,
        notes: {
          brand: "Fluid Wellness",
          product: "The Essential Bottle",
        },
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Razorpay API error:", errorData);
      // Fall back to demo mode
      return NextResponse.json({
        id: `order_demo_${Date.now()}`,
        amount: amount,
        currency: currency,
        status: "created",
        key: RAZORPAY_KEY_ID,
        receipt: receipt || `fluid_${Date.now()}`,
        demo: true,
      });
    }

    const order = await response.json();
    return NextResponse.json({
      ...order,
      key: RAZORPAY_KEY_ID,
    });
  } catch (error) {
    console.error("Payment route error:", error);
    return NextResponse.json(
      {
        id: `order_demo_${Date.now()}`,
        amount: 299900,
        currency: "INR",
        status: "created",
        key: RAZORPAY_KEY_ID,
        demo: true,
        error: "Failed to create order, using demo mode",
      },
      { status: 200 }
    );
  }
}