"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

declare global {
  interface Window {
    Razorpay: any;
  }
}

export default function HomePage() {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeThumb, setActiveThumb] = useState(0);
  const [razorpayLoaded, setRazorpayLoaded] = useState(false);

  const thumbnails = [
    "/product-1.jpeg",
    "/product-2.jpeg",
    "/product-3.jpeg",
    "/product-4.jpeg",
  ];

  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => setRazorpayLoaded(true);
    document.body.appendChild(script);
    return () => {
      document.body.removeChild(script);
    };
  }, []);

  const handleBuyNow = async () => {
    try {
      const res = await fetch("/api/payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: 3800, currency: "INR" }),
      });
      const data = await res.json();

      if (!razorpayLoaded || !window.Razorpay) {
        router.push("/checkout");
        return;
      }

      const options = {
        key: data.key || "rzp_test_",
        amount: data.amount || 3800,
        currency: data.currency || "INR",
        name: "Fluid Wellness",
        description: "The Essential Bottle",
        order_id: data.id,
        handler: function (response: any) {
          alert("Payment successful! Order ID: " + (response.razorpay_order_id || "demo"));
        },
        prefill: {
          name: "",
          email: "",
          contact: "",
        },
        theme: { color: "#000000" },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (e) {
      router.push("/checkout");
    }
  };

  const scrollTo = (id: string) => {
    setMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="bg-[#f8f9ff] text-[#0d1c2d] font-inter min-h-screen">
      {/* ── TOP NAV ── */}
      <header className="fixed top-0 w-full z-50 bg-[#f8f9ff]/80 backdrop-blur-md shadow-[0_4px_24px_-4px_rgba(0,0,0,0.06)]">
        <div className="max-w-[1280px] mx-auto flex justify-between items-center px-5 md:px-16 py-5">
          <div className="font-manrope font-bold text-2xl tracking-tighter text-[#0d1c2d]">Fluid</div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex gap-8">
            <button
              onClick={() => scrollTo("shop")}
              className="font-bold border-b-2 border-[#0d1c2d] pb-1 text-sm tracking-widest uppercase text-[#0d1c2d]"
            >
              Shop
            </button>
            <button
              onClick={() => scrollTo("benefits")}
              className="text-[#5e6367] hover:text-[#0d1c2d] transition-colors text-sm tracking-widest uppercase font-semibold"
            >
              Benefits
            </button>
            <button
              onClick={() => scrollTo("reviews")}
              className="text-[#5e6367] hover:text-[#0d1c2d] transition-colors text-sm tracking-widest uppercase font-semibold"
            >
              Reviews
            </button>
          </nav>

          {/* Desktop CTA */}
          <div className="hidden md:block">
            <button
              onClick={handleBuyNow}
              className="bg-[#0d1c2d] text-white text-sm font-bold tracking-widest uppercase px-6 py-3 rounded-full hover:opacity-80 transition-opacity"
            >
              Buy Now
            </button>
          </div>

          {/* Hamburger */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden p-2 text-[#0d1c2d]"
            aria-label="Toggle menu"
          >
            <span className="material-symbols-outlined">{menuOpen ? "close" : "menu"}</span>
          </button>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="md:hidden bg-[#f8f9ff] border-t border-[#e5efff] px-5 py-4 flex flex-col gap-4">
            <button onClick={() => scrollTo("shop")} className="text-left font-bold text-sm uppercase tracking-widest py-2">Shop</button>
            <button onClick={() => scrollTo("benefits")} className="text-left text-sm uppercase tracking-widest py-2 text-[#5e6367]">Benefits</button>
            <button onClick={() => scrollTo("reviews")} className="text-left text-sm uppercase tracking-widest py-2 text-[#5e6367]">Reviews</button>
            <button
              onClick={handleBuyNow}
              className="bg-[#0d1c2d] text-white text-sm font-bold tracking-widest uppercase px-6 py-3 rounded-full w-full"
            >
              Buy Now
            </button>
          </div>
        )}
      </header>

      {/* ── HERO ── */}
      <section
        id="shop"
        className="pt-32 pb-28 px-5 md:px-16 max-w-[1280px] mx-auto grid md:grid-cols-2 gap-6 items-center min-h-[90vh]"
      >
        <div className="space-y-8 z-10 relative">
          <span className="inline-block bg-[#6bd8cb]/20 text-[#0c9488] font-bold text-xs tracking-[0.1em] uppercase px-4 py-2 rounded-lg">
            100% Eco-Friendly
          </span>
          <h1 className="font-manrope font-bold text-[36px] md:text-[48px] leading-[1.1] tracking-[-0.02em] text-[#0d1c2d]">
            Purity in Every Sip. <br /> Wellness Redefined.
          </h1>
          <p className="text-[18px] leading-[1.6] text-[#45464d] max-w-md font-jakarta">
            Experience hydration elevated. The Fluid bottle combines premium minimalism with sustainable engineering, keeping your drinks perfect for hours while respecting the planet.
          </p>
          <div className="flex flex-wrap gap-4">
            <button
              onClick={handleBuyNow}
              className="bg-[#0d1c2d] text-white text-sm font-bold tracking-widest uppercase px-8 py-4 rounded-full hover:opacity-90 transition-opacity shadow-[0_32px_64px_-15px_rgba(0,0,0,0.2)]"
            >
              Shop Now
            </button>
            <button
              onClick={() => scrollTo("benefits")}
              className="border border-[#76777d] text-[#0d1c2d] text-sm font-bold tracking-widest uppercase px-8 py-4 rounded-full hover:bg-[#e5efff] transition-colors"
            >
              Learn More
            </button>
          </div>
        </div>

        <div className="relative w-full aspect-square rounded-2xl overflow-hidden shadow-[0_64px_128px_-30px_rgba(0,0,0,0.1)]">
          <img
            src="/product-1.jpeg"
            alt="Fluid Water Bottle"
            className="object-cover w-full h-full"
          />
        </div>
      </section>

      {/* ── TRUST STRIP ── */}
      <section className="bg-[#e5efff] py-12 px-5 md:px-16">
        <div className="max-w-[1280px] mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-4">
            <span className="material-symbols-outlined text-[#0d1c2d] text-3xl">local_shipping</span>
            <span className="font-bold text-sm tracking-widest uppercase text-[#0d1c2d]">Free Delivery India-wide</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="material-symbols-outlined text-[#0d1c2d] text-3xl">assignment_return</span>
            <span className="font-bold text-sm tracking-widest uppercase text-[#0d1c2d]">Easy 30-Day Returns</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="material-symbols-outlined text-[#0d1c2d] text-3xl">lock</span>
            <span className="font-bold text-sm tracking-widest uppercase text-[#0d1c2d]">Secure Payments</span>
          </div>
        </div>
      </section>

      {/* ── BENEFITS ── */}
      <section id="benefits" className="py-28 px-5 md:px-16 max-w-[1280px] mx-auto">
        <div className="text-center mb-16">
          <h2 className="font-manrope font-semibold text-[32px] leading-[1.2] tracking-[-0.01em] text-[#0d1c2d] mb-4">
            Engineered for Excellence
          </h2>
          <p className="text-[18px] leading-[1.6] text-[#45464d] max-w-2xl mx-auto font-jakarta">
            Every detail of the Fluid bottle is designed to enhance your daily rituals, blending seamless utility with uncompromising style.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              icon: "thermostat",
              title: "24h Cold / 12h Hot",
              desc: "Advanced double-wall vacuum insulation keeps your beverages at the perfect temperature all day long.",
            },
            {
              icon: "eco",
              title: "BPA Free & Eco-Friendly",
              desc: "Crafted from pro-grade stainless steel, ensuring pure taste and zero flavor transfer, while reducing single-use plastics.",
            },
            {
              icon: "water_drop",
              title: "Leak-Proof Design",
              desc: "Our precision-engineered cap guarantees a secure seal, so you can toss it in your bag with absolute confidence.",
            },
            {
              icon: "design_services",
              title: "Premium Matte Finish",
              desc: "A soft-touch, sweat-free exterior that looks sophisticated and feels incredibly comfortable in hand.",
            },
          ].map((card) => (
            <div
              key={card.title}
              className="bg-white p-8 rounded-2xl shadow-[0_32px_64px_-15px_rgba(0,0,0,0.04)] text-center border border-[#e5efff] hover:-translate-y-2 transition-transform duration-300"
            >
              <div className="w-16 h-16 bg-[#e5efff] rounded-full flex items-center justify-center mx-auto mb-6 text-[#0d1c2d]">
                <span
                  className="material-symbols-outlined text-3xl"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  {card.icon}
                </span>
              </div>
              <h3 className="font-manrope font-semibold text-[24px] leading-[1.3] text-[#0d1c2d] mb-3">
                {card.title}
              </h3>
              <p className="text-[16px] leading-[1.5] text-[#45464d] font-jakarta">{card.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── PRODUCT DETAIL SECTION ── */}
      <section className="py-16 px-5 md:px-16 max-w-[1280px] mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-16">
          {/* Images */}
          <div className="md:col-span-7 flex flex-col gap-3">
            <div className="w-full aspect-[4/5] md:aspect-square bg-[#e5efff] rounded-xl overflow-hidden">
              <img
                src={thumbnails[activeThumb]}
                alt="Fluid Water Bottle"
                className="object-cover w-full h-full"
              />
            </div>
            <div className="grid grid-cols-4 gap-3">
              {thumbnails.map((src, i) => (
                <button
                  key={i}
                  onClick={() => setActiveThumb(i)}
                  className={`aspect-square bg-[#e5efff] rounded-lg overflow-hidden border-2 transition-colors ${
                    activeThumb === i
                      ? "border-[#0d1c2d]"
                      : "border-transparent hover:border-[#76777d]"
                  }`}
                >
                  {i < 3 ? (
                    <img
                      src={src}
                      alt={`Thumbnail ${i + 1}`}
                      className="object-cover w-full h-full"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <span className="material-symbols-outlined text-[#76777d]">play_circle</span>
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Details */}
          <div className="md:col-span-5 flex flex-col pt-4 md:pt-8">
            <p className="font-bold text-xs tracking-[0.1em] uppercase text-[#5a5f62] mb-2">Fluid</p>
            <h2 className="font-manrope font-bold text-[36px] md:text-[48px] leading-[1.1] tracking-[0.02em] text-[#0d1c2d] mb-4">
              The Essential Bottle
            </h2>
            <div className="flex items-center gap-2 mb-6">
              <div className="flex text-[#6bd8cb]">
                {[...Array(5)].map((_, i) => (
                  <span
                    key={i}
                    className="material-symbols-outlined text-[20px]"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    star
                  </span>
                ))}
              </div>
              <button
                onClick={() => scrollTo("reviews")}
                className="text-[#45464d] text-[16px] hover:text-[#0d1c2d] underline-offset-4 hover:underline"
              >
                124 Reviews
              </button>
            </div>
            <div className="flex items-baseline gap-4 mb-6">
              <span className="font-manrope font-bold text-[32px] text-[#0d1c2d]">₹2,999</span>
              <span className="text-[18px] text-[#76777d] line-through">₹3,499</span>
              <span className="bg-[#dfe3e7] text-[#171c1f] font-bold text-xs px-2 py-1 rounded uppercase tracking-wider">
                Save 15%
              </span>
            </div>
            <p className="text-[18px] leading-[1.6] text-[#45464d] mb-6 max-w-md font-jakarta">
              Artfully crafted for the modern minimalist. Sustainable, vacuum-insulated, and designed to stay with you for a lifetime.
            </p>
            <div className="flex flex-wrap gap-2 mb-8">
              {["BPA Free", "24h Cold / 12h Hot", "Recycled Steel"].map((tag) => (
                <span
                  key={tag}
                  className="bg-[#eef4ff] text-[#0d1c2d] text-[16px] px-4 py-2 rounded-full border border-[#d4e4fa] font-jakarta"
                >
                  {tag}
                </span>
              ))}
            </div>
            <div className="flex flex-col sm:flex-row gap-4 mb-8">
              <button
                onClick={handleBuyNow}
                className="flex-1 bg-[#0d1c2d] text-white font-bold text-[18px] py-4 px-6 rounded hover:bg-[#1a2d42] transition-colors shadow-sm"
              >
                Add to Cart
              </button>
              <button
                onClick={handleBuyNow}
                className="flex-1 bg-white border-2 border-[#c6c6cd] text-[#0d1c2d] font-bold text-[18px] py-4 px-6 rounded hover:border-[#0d1c2d] hover:text-[#0d1c2d] transition-colors"
              >
                Buy Now
              </button>
            </div>
            <div className="flex flex-col gap-3 py-6 border-t border-[#d4e4fa]">
              {[
                { icon: "local_shipping", text: "Free Shipping on orders above ₹999" },
                { icon: "verified", text: "Lifetime Warranty" },
                { icon: "eco", text: "Eco-Friendly Packaging" },
              ].map((item) => (
                <div key={item.text} className="flex items-center gap-3 text-[#45464d]">
                  <span className="material-symbols-outlined">{item.icon}</span>
                  <span className="text-[16px] font-jakarta">{item.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── SPECS ── */}
      <section className="bg-[#eef4ff] py-20 px-5 md:px-16">
        <div className="max-w-[1280px] mx-auto">
          <h2 className="font-manrope font-semibold text-[32px] text-[#0d1c2d] mb-12 text-center md:text-left">
            Technical Specifications
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 border-t border-[#d4e4fa]">
            {[
              { label: "Capacity", value: "750ml" },
              { label: "Material", value: "18/8 Stainless Steel" },
              { label: "Weight", value: "365g" },
              { label: "Dimensions", value: '25cm × 7.5cm' },
            ].map((spec) => (
              <div key={spec.label} className="py-6 border-b border-[#d4e4fa] md:border-b-0">
                <p className="font-bold text-xs tracking-[0.1em] uppercase text-[#5a5f62] mb-2">{spec.label}</p>
                <p className="text-[18px] leading-[1.6] text-[#0d1c2d] font-jakarta">{spec.value}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section id="reviews" className="py-28 bg-[#eef4ff] px-5 md:px-16">
        <div className="max-w-[1280px] mx-auto">
          <h2 className="font-manrope font-semibold text-[32px] leading-[1.2] tracking-[-0.01em] text-[#0d1c2d] text-center mb-16">
            Loved by the Conscious
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                text: '"The build quality is exceptional. It feels luxurious to hold, and the insulation is no joke. My iced coffee stayed frozen during a 6-hour summer drive."',
                name: "Aisha P.",
                src: "https://lh3.googleusercontent.com/aida-public/AB6AXuA0sL2YGAfVgmZoK2k6yPbbQtAhgtN-1y70Gf3NFhm0GJH7ykVBB4L7EKMe8vuawkeQp_EU8_4nR4nKO8__plT-_qdi6vfP2KODGSxKscYxqrtU-nO4cJ4zeUyNT1ZQfWqLuTx5tv9EEcIgJJo4SmSDK0NynmovGE5bJBNrf7LaxaMd5yogMSSZFRCfC000gHBBUfvYwwWeJ1pRobs2nFlymlB3xv6JPre7UKuAM4Kiog-Lo2Qlmvk6WDaqjJ5cuGN0jpj9SbbHS5bn",
              },
              {
                text: '"Finally, a bottle that looks good enough to bring into board meetings and tough enough for weekend treks. The eco-impact is a huge plus for me."',
                name: "Rohan K.",
                src: "https://lh3.googleusercontent.com/aida-public/AB6AXuCQxqzq_CsZ8fqnmkdxbVwWL3Yh6nb-_73MQC9H0f2L3LYHSKEh2mMgwtcE6D3uIDtsiSJJd3ukKuBiGLATxeOdfP6RlBDYfTGOv3yk8KitXXjKff_5L9Nl07nuhsFHnhos5lT92WWZeDIfoQFdI2HtXcKc6vQ1Jw95FeaAe_vNkJcgRbNh6VDJ2kZfiU_RF7DKitqWniA65aCXp4QgrphE_dWFMKF_uFpZVqiRNxA33Tf_eqS1QtSKPi_Hv2UGdHNa5nlCAztxoenZ",
              },
              {
                text: '"The matte finish is beautiful and surprisingly scratch-resistant. It\'s the perfect accessory for my yoga sessions. Highly recommend to everyone."',
                name: "Meera S.",
                src: "https://lh3.googleusercontent.com/aida-public/AB6AXuC8EFpnP6FbUDtfhzEzLh0DpRn4k4tJRLj-0JfFE-zWouFEwcjMkSze5MMX_aALBp6YssoH5Xi77-iy73KHbrwFymeO539mIRwdcW85AATrnMUocjWb4DVC1iwIljz1Mk35TLIk9d5uim25nmrHxPMTHkoI63uGFWVpgO6Qs0PLpgsRheqT5UBsPlBeVOBvmvMVfDg0eWskoZcEfQJJE_TpjGa_q23hOABo55YVgIXNCBfCIYwDhfzu5-2HctBAcUA6Uo7j0FoiQPjO",
              },
            ].map((t) => (
              <div
                key={t.name}
                className="bg-white p-8 rounded-2xl shadow-[0_32px_64px_-15px_rgba(0,0,0,0.03)]"
              >
                <div className="flex text-[#6bd8cb] mb-4">
                  {[...Array(5)].map((_, i) => (
                    <span
                      key={i}
                      className="material-symbols-outlined"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      star
                    </span>
                  ))}
                </div>
                <p className="text-[16px] leading-[1.5] text-[#45464d] mb-6 italic font-jakarta">{t.text}</p>
                <div className="flex items-center gap-4">
                  <img
                    src={t.src}
                    alt={t.name}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                  <div>
                    <p className="font-bold text-sm tracking-widest uppercase text-[#0d1c2d]">{t.name}</p>
                    <p className="text-xs text-[#45464d]">Verified Buyer</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PRODUCT REVIEWS (product page style) ── */}
      <section className="py-20 max-w-[1280px] mx-auto px-5 md:px-16">
        <div className="text-center mb-12">
          <h2 className="font-manrope font-bold text-[32px] text-[#0d1c2d] mb-4">What the community says</h2>
          <p className="text-[18px] leading-[1.6] text-[#45464d] max-w-2xl mx-auto font-jakarta">
            Real experiences from verified purchasers.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              initials: "EA",
              name: "Elena A.",
              stars: 5,
              text: '"The matte texture is incredible to hold. It never slips and feels extremely premium. Plus, it kept my ice water cold for my entire 10-hour shift."',
            },
            {
              initials: "MR",
              name: "Marcus R.",
              stars: 5,
              text: '"I\'ve tried many bottles, but the minimalist design of this one won me over. It fits perfectly in my bag, doesn\'t leak, and the heat retention for my morning coffee is unmatched."',
            },
            {
              initials: "SL",
              name: "Sarah L.",
              stars: 4,
              text: '"Beautiful aesthetic and great performance. The only reason for 4 stars is I wish there was a slightly larger size option, but this 24oz is perfect for everyday commuting."',
            },
          ].map((r) => (
            <div
              key={r.name}
              className="bg-white border border-[#d4e4fa] rounded-lg p-8 hover:shadow-[0_20px_40px_rgba(0,0,0,0.06)] transition-shadow duration-300"
            >
              <div className="flex text-[#6bd8cb] mb-4">
                {[...Array(5)].map((_, i) => (
                  <span
                    key={i}
                    className="material-symbols-outlined text-[16px]"
                    style={{
                      fontVariationSettings: i < r.stars ? "'FILL' 1" : "'FILL' 0",
                      color: i < r.stars ? "#6bd8cb" : "#76777d",
                    }}
                  >
                    star
                  </span>
                ))}
              </div>
              <p className="text-[16px] leading-[1.6] text-[#0d1c2d] mb-6 italic font-jakarta">{r.text}</p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[#dce0e4] text-[#45464d] rounded-full flex items-center justify-center font-bold text-sm">
                  {r.initials}
                </div>
                <div>
                  <p className="font-bold text-[16px] text-[#0d1c2d]">{r.name}</p>
                  <p className="text-xs text-[#5a5f62] flex items-center gap-1 font-bold uppercase tracking-widest">
                    <span className="material-symbols-outlined text-[14px]">verified</span>
                    Verified Buyer
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA BANNER ── */}
      <section className="bg-[#131b2e] py-28 px-5 md:px-16 text-center">
        <div className="max-w-2xl mx-auto">
          <h2 className="font-manrope font-bold text-[36px] md:text-[48px] leading-[1.1] tracking-[-0.02em] text-white mb-6">
            Join the Fluid Movement
          </h2>
          <p className="text-[18px] leading-[1.6] text-[#3f465c] mb-10 font-jakarta">
            Make a conscious choice for your hydration and the environment. Experience the pinnacle of design and performance.
          </p>
          <button
            onClick={handleBuyNow}
            className="bg-white text-[#0d1c2d] font-bold text-sm tracking-widest uppercase px-10 py-5 rounded-full hover:bg-[#d4e4fa] transition-colors shadow-xl"
          >
            Get Your Bottle
          </button>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="bg-[#eef4ff] py-16 px-5 md:px-16">
        <div className="max-w-[1280px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          <div>
            <div className="font-manrope font-bold text-[24px] text-[#0d1c2d] mb-4">Fluid</div>
            <p className="text-xs text-[#45464d] font-jakarta">© 2024 Fluid Wellness. Crafted for the conscious soul.</p>
          </div>
          <div className="flex flex-wrap gap-6 md:justify-end">
            {["Sustainability", "Privacy Policy", "Shipping Info", "Contact Us"].map((link) => (
              <a
                key={link}
                href="#"
                className="text-xs text-[#5e6367] hover:text-[#0d1c2d] transition-colors font-jakarta"
              >
                {link}
              </a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}