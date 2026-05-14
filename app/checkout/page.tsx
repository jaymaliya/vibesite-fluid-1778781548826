"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

declare global {
  interface Window {
    Razorpay: any;
  }
}

interface FormData {
  email: string;
  fullName: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  phone: string;
  shipping: "standard" | "express";
}

interface FormErrors {
  email?: string;
  fullName?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  phone?: string;
}

export default function CheckoutPage() {
  const router = useRouter();
  const [razorpayLoaded, setRazorpayLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState<FormData>({
    email: "",
    fullName: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    phone: "",
    shipping: "standard",
  });
  const [errors, setErrors] = useState<FormErrors>({});

  const EXPRESS_COST = 1500; // in paise equivalent display: ₹15
  const BASE_PRICE = 299900; // ₹2999 in paise
  const shippingCost = form.shipping === "express" ? 1500 : 0;
  const total = BASE_PRICE + shippingCost;
  const displayTotal = (total / 100).toFixed(2);
  const displayShipping = form.shipping === "express" ? "₹15.00" : "Free";

  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => setRazorpayLoaded(true);
    document.body.appendChild(script);
    return () => {
      if (document.body.contains(script)) document.body.removeChild(script);
    };
  }, []);

  const validate = (): boolean => {
    const newErrors: FormErrors = {};
    if (!form.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = "Valid email is required";
    }
    if (!form.fullName.trim()) newErrors.fullName = "Full name is required";
    if (!form.address.trim()) newErrors.address = "Address is required";
    if (!form.city.trim()) newErrors.city = "City is required";
    if (!form.state.trim()) newErrors.state = "State is required";
    if (!form.pincode.trim() || !/^\d{5,6}$/.test(form.pincode)) {
      newErrors.pincode = "Valid pincode is required";
    }
    if (!form.phone.trim() || !/^\+?[\d\s\-]{8,15}$/.test(form.phone)) {
      newErrors.phone = "Valid phone number is required";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setLoading(true);

    try {
      const res = await fetch("/api/payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: total,
          currency: "INR",
          receipt: `fluid_${Date.now()}`,
        }),
      });
      const data = await res.json();

      if (!razorpayLoaded || !window.Razorpay) {
        alert("Payment gateway loading. Please try again.");
        setLoading(false);
        return;
      }

      const options = {
        key: data.key || "rzp_test_",
        amount: data.amount || total,
        currency: data.currency || "INR",
        name: "Fluid Wellness",
        description: "The Essential Bottle – Matte Black 750ml",
        order_id: data.id,
        handler: function (response: any) {
          setLoading(false);
          alert(
            `Order Confirmed! 🎉\nPayment ID: ${response.razorpay_payment_id || "demo_payment"}\nThank you, ${form.fullName}!`
          );
        },
        prefill: {
          name: form.fullName,
          email: form.email,
          contact: form.phone,
        },
        notes: {
          address: `${form.address}, ${form.city}, ${form.state} - ${form.pincode}`,
        },
        theme: { color: "#2563eb" },
        modal: {
          ondismiss: () => setLoading(false),
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      console.error(err);
      alert("Something went wrong. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="bg-gray-100 font-inter text-[#111827] antialiased min-h-screen flex flex-col">
      {/* ── HEADER ── */}
      <header className="bg-white border-b border-[#e5e7eb] w-full">
        <div className="flex justify-between items-center w-full px-6 py-4 max-w-7xl mx-auto">
          <button
            onClick={() => router.push("/")}
            className="text-2xl font-black tracking-tighter text-[#111827] hover:opacity-80 transition-opacity"
          >
            Fluid
          </button>
          <div className="flex items-center space-x-6">
            <a
              href="/"
              className="text-[#6b7280] font-medium hover:text-[#111827] hover:bg-gray-100 transition-colors px-3 py-2 rounded-md hidden md:block"
            >
              Shop
            </a>
            <a
              href="/"
              className="text-[#6b7280] font-medium hover:text-[#111827] hover:bg-gray-100 transition-colors px-3 py-2 rounded-md hidden md:block"
            >
              About
            </a>
            <a
              href="#"
              className="text-[#2563eb] font-medium hover:text-[#1d4ed8] hover:bg-gray-100 transition-colors px-3 py-2 rounded-md flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-sm">help</span>
              Help
            </a>
          </div>
        </div>
      </header>

      {/* ── MAIN ── */}
      <main className="flex-grow w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Progress indicator */}
        <div className="mb-8 flex items-center gap-2 text-sm text-[#6b7280]">
          <a href="/" className="hover:text-[#2563eb] transition-colors">Home</a>
          <span>/</span>
          <span className="text-[#111827] font-semibold">Checkout</span>
        </div>

        <div className="flex flex-col lg:flex-row gap-12 items-start">
          {/* Left Column */}
          <div className="w-full lg:w-3/5 space-y-8">

            {/* Contact Information */}
            <section className="bg-white p-8 rounded-xl shadow-sm border border-[#e5e7eb]">
              <h2 className="text-2xl font-bold mb-6 font-inter tracking-tight text-[#111827]">
                Contact Information
              </h2>
              <div>
                <label
                  className="block text-sm font-medium text-[#6b7280] mb-2"
                  htmlFor="email"
                >
                  Email Address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  className={`w-full border rounded-lg shadow-sm py-3 px-4 text-[16px] outline-none transition-all ${
                    errors.email
                      ? "border-red-500 focus:ring-2 focus:ring-red-200"
                      : "border-[#e5e7eb] focus:border-[#2563eb] focus:ring-2 focus:ring-blue-100"
                  }`}
                />
                {errors.email && (
                  <p className="mt-1 text-xs text-red-500">{errors.email}</p>
                )}
              </div>
            </section>

            {/* Shipping Address */}
            <section className="bg-white p-8 rounded-xl shadow-sm border border-[#e5e7eb]">
              <h2 className="text-2xl font-bold mb-6 font-inter tracking-tight text-[#111827]">
                Shipping Address
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-[#6b7280] mb-2" htmlFor="fullName">
                    Full Name
                  </label>
                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    value={form.fullName}
                    onChange={handleChange}
                    className={`w-full border rounded-lg shadow-sm py-3 px-4 text-[16px] outline-none transition-all ${
                      errors.fullName
                        ? "border-red-500 focus:ring-2 focus:ring-red-200"
                        : "border-[#e5e7eb] focus:border-[#2563eb] focus:ring-2 focus:ring-blue-100"
                    }`}
                  />
                  {errors.fullName && (
                    <p className="mt-1 text-xs text-red-500">{errors.fullName}</p>
                  )}
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-[#6b7280] mb-2" htmlFor="address">
                    Address
                  </label>
                  <input
                    id="address"
                    name="address"
                    type="text"
                    value={form.address}
                    onChange={handleChange}
                    placeholder="Street address or P.O. Box"
                    className={`w-full border rounded-lg shadow-sm py-3 px-4 text-[16px] outline-none transition-all ${
                      errors.address
                        ? "border-red-500 focus:ring-2 focus:ring-red-200"
                        : "border-[#e5e7eb] focus:border-[#2563eb] focus:ring-2 focus:ring-blue-100"
                    }`}
                  />
                  {errors.address && (
                    <p className="mt-1 text-xs text-red-500">{errors.address}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#6b7280] mb-2" htmlFor="city">
                    City
                  </label>
                  <input
                    id="city"
                    name="city"
                    type="text"
                    value={form.city}
                    onChange={handleChange}
                    className={`w-full border rounded-lg shadow-sm py-3 px-4 text-[16px] outline-none transition-all ${
                      errors.city
                        ? "border-red-500 focus:ring-2 focus:ring-red-200"
                        : "border-[#e5e7eb] focus:border-[#2563eb] focus:ring-2 focus:ring-blue-100"
                    }`}
                  />
                  {errors.city && (
                    <p className="mt-1 text-xs text-red-500">{errors.city}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#6b7280] mb-2" htmlFor="state">
                    State / Province
                  </label>
                  <input
                    id="state"
                    name="state"
                    type="text"
                    value={form.state}
                    onChange={handleChange}
                    className={`w-full border rounded-lg shadow-sm py-3 px-4 text-[16px] outline-none transition-all ${
                      errors.state
                        ? "border-red-500 focus:ring-2 focus:ring-red-200"
                        : "border-[#e5e7eb] focus:border-[#2563eb] focus:ring-2 focus:ring-blue-100"
                    }`}
                  />
                  {errors.state && (
                    <p className="mt-1 text-xs text-red-500">{errors.state}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#6b7280] mb-2" htmlFor="pincode">
                    Pincode / ZIP
                  </label>
                  <input
                    id="pincode"
                    name="pincode"
                    type="text"
                    value={form.pincode}
                    onChange={handleChange}
                    className={`w-full border rounded-lg shadow-sm py-3 px-4 text-[16px] outline-none transition-all ${
                      errors.pincode
                        ? "border-red-500 focus:ring-2 focus:ring-red-200"
                        : "border-[#e5e7eb] focus:border-[#2563eb] focus:ring-2 focus:ring-blue-100"
                    }`}
                  />
                  {errors.pincode && (
                    <p className="mt-1 text-xs text-red-500">{errors.pincode}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#6b7280] mb-2" htmlFor="phone">
                    Phone Number
                  </label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    value={form.phone}
                    onChange={handleChange}
                    className={`w-full border rounded-lg shadow-sm py-3 px-4 text-[16px] outline-none transition-all ${
                      errors.phone
                        ? "border-red-500 focus:ring-2 focus:ring-red-200"
                        : "border-[#e5e7eb] focus:border-[#2563eb] focus:ring-2 focus:ring-blue-100"
                    }`}
                  />
                  {errors.phone && (
                    <p className="mt-1 text-xs text-red-500">{errors.phone}</p>
                  )}
                </div>
              </div>
            </section>

            {/* Shipping Method */}
            <section className="bg-white p-8 rounded-xl shadow-sm border border-[#e5e7eb]">
              <h2 className="text-2xl font-bold mb-6 font-inter tracking-tight text-[#111827]">
                Shipping Method
              </h2>
              <div className="space-y-4">
                <label
                  className={`flex items-center justify-between p-4 border rounded-lg cursor-pointer transition-colors ${
                    form.shipping === "standard"
                      ? "border-[#2563eb] bg-blue-50"
                      : "border-[#e5e7eb] hover:border-[#2563eb]"
                  }`}
                >
                  <div className="flex items-center">
                    <input
                      type="radio"
                      name="shipping"
                      value="standard"
                      checked={form.shipping === "standard"}
                      onChange={handleChange}
                      className="h-5 w-5 text-[#2563eb] border-[#e5e7eb]"
                    />
                    <div className="ml-4 flex flex-col">
                      <span className="font-semibold text-[#111827]">Standard</span>
                      <span className="text-sm text-[#6b7280]">3-5 business days</span>
                    </div>
                  </div>
                  <span className="font-semibold text-[#111827]">Free</span>
                </label>

                <label
                  className={`flex items-center justify-between p-4 border rounded-lg cursor-pointer transition-colors ${
                    form.shipping === "express"
                      ? "border-[#2563eb] bg-blue-50"
                      : "border-[#e5e7eb] hover:border-[#2563eb]"
                  }`}
                >
                  <div className="flex items-center">
                    <input
                      type="radio"
                      name="shipping"
                      value="express"
                      checked={form.shipping === "express"}
                      onChange={handleChange}
                      className="h-5 w-5 text-[#2563eb] border-[#e5e7eb]"
                    />
                    <div className="ml-4 flex flex-col">
                      <span className="font-semibold text-[#111827]">Express</span>
                      <span className="text-sm text-[#6b7280]">1-2 business days</span>
                    </div>
                  </div>
                  <span className="font-semibold text-[#111827]">₹15.00</span>
                </label>
              </div>
            </section>
          </div>

          {/* Right Column – Order Summary */}
          <div className="w-full lg:w-2/5 lg:sticky lg:top-8">
            <div className="bg-white p-8 rounded-xl shadow-lg border border-[#e5e7eb] relative overflow-hidden">
              {/* decoration */}
              <div className="absolute -top-12 -right-12 w-32 h-32 bg-blue-500/5 rounded-full blur-2xl pointer-events-none" />

              <h2 className="text-2xl font-bold mb-8 font-inter tracking-tight text-[#111827]">
                Order Summary
              </h2>

              {/* Product */}
              <div className="flex items-center mb-8 pb-8 border-b border-[#e5e7eb]">
                <div className="w-20 h-20 bg-gray-100 rounded-lg border border-[#e5e7eb] overflow-hidden flex-shrink-0">
                  <img
                    src="/product-1.jpeg"
                    alt="Fluid Minimalist Bottle"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="ml-6 flex-grow">
                  <h3 className="font-semibold text-lg text-[#111827] font-inter">
                    Fluid Minimalist Bottle
                  </h3>
                  <p className="text-sm text-[#6b7280] mt-1">Matte Black • 750ml</p>
                </div>
                <div className="text-lg font-bold text-[#111827]">₹2,999</div>
              </div>

              {/* Line Items */}
              <div className="space-y-4 mb-8 text-[16px]">
                <div className="flex justify-between items-center text-[#6b7280]">
                  <span>Subtotal</span>
                  <span className="font-medium text-[#111827]">₹2,999.00</span>
                </div>
                <div className="flex justify-between items-center text-[#6b7280]">
                  <span>Shipping</span>
                  <span className="font-medium text-[#111827]">{displayShipping}</span>
                </div>
                <div className="flex justify-between items-center pt-4 border-t border-[#e5e7eb]">
                  <span className="text-xl font-bold text-[#111827] font-inter">Total</span>
                  <span className="text-2xl font-black text-[#111827] font-inter tracking-tight">
                    ₹{form.shipping === "express" ? "3,014.00" : "2,999.00"}
                  </span>
                </div>
              </div>

              {/* Checkout Button */}
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="w-full bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-bold py-4 px-6 rounded-lg shadow-md hover:shadow-lg transition-all duration-200 flex justify-center items-center gap-2 group disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-xl group-hover:scale-110 transition-transform">lock</span>
                    Secure Checkout
                  </>
                )}
              </button>

              {/* Trust Badges */}
              <div className="mt-8 flex justify-center items-center gap-6 text-[#6b7280]">
                {[
                  { icon: "verified_user", label: "256-bit SSL" },
                  { icon: "autorenew", label: "Easy Returns" },
                  { icon: "credit_card", label: "Secure Pay" },
                ].map((badge) => (
                  <div key={badge.label} className="flex flex-col items-center gap-1 group">
                    <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center group-hover:bg-blue-50 transition-colors">
                      <span className="material-symbols-outlined text-xl text-[#2563eb]">
                        {badge.icon}
                      </span>
                    </div>
                    <span className="text-xs font-medium">{badge.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* ── FOOTER ── */}
      <footer className="bg-white border-t border-[#e5e7eb] mt-auto w-full">
        <div className="flex flex-col md:flex-row justify-between items-center w-full px-6 py-8 max-w-7xl mx-auto gap-4">
          <div className="text-lg font-bold text-[#111827] tracking-tight">Fluid</div>
          <div className="flex flex-wrap justify-center gap-6 text-xs text-[#6b7280]">
            {["Privacy Policy", "Terms of Service", "Shipping Info"].map((link) => (
              <a
                key={link}
                href="#"
                className="hover:text-[#2563eb] hover:underline transition-all focus:outline-none focus:ring-2 focus:ring-[#2563eb] focus:ring-offset-2 rounded"
              >
                {link}
              </a>
            ))}
          </div>
          <div className="text-xs text-[#6b7280]">© 2024 Fluid. All rights reserved.</div>
        </div>
      </footer>
    </div>
  );
}