import Image from "next/image";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import {
  Bike,
  CheckCircle2,
  ArrowRight,
  Cpu,
  Navigation,
  Wallet,
  IndianRupee,
  Clock,
} from "lucide-react";

export const metadata = {
  title: "Bettermend Delivery Pilot | Deliver & Earn in Kerala, India",
  description:
    "Join Bettermend as a local delivery pilot in Kerala, India. Receive nearby grocery, food, and parcel delivery requests with flexible hours and clear earnings.",
};

const keyCapabilities = [
  "Intelligent multi-stop pickup routing to minimize waiting times",
  "Guaranteed floor pricing: Base ₹30 up to 3.5 km + ₹5 extra per km",
  "100% retention of tips and surge incentives",
  "Shift-end instant cashout directly to any registered UPI ID",
];

const pilotHighlights = [
  {
    icon: IndianRupee,
    title: "Guaranteed Pay Floors",
    desc: "Transparent base ₹30 up to 3.5 km plus ₹5 extra per km on every delivery.",
  },
  {
    icon: Navigation,
    title: "Multi-Stop Route Optimizer",
    desc: "Smart Mapbox GPS routing to group nearby pickups and reduce idle wait times.",
  },
  {
    icon: Clock,
    title: "100% Tips & Surge Retained",
    desc: "Keep every rupee of customer tips and surge bonuses with zero hidden cuts.",
  },
  {
    icon: Wallet,
    title: "Instant Shift-End UPI Payouts",
    desc: "Withdraw your earnings directly to any registered UPI ID as soon as your shift ends.",
  },
];

export default function DeliveryPilotPage() {
  return (
    <div className="min-h-screen bg-[#eaedf2] text-slate-900 font-sans antialiased overflow-x-hidden">
      <Navbar activePage="ecosystem" />

      {/* 1. Hero Section */}
      <section className="pt-[110px] sm:pt-[130px] pb-6 px-4 sm:px-6 lg:px-8 w-full max-w-[1536px] 2xl:max-w-[1720px] mx-auto">
        <div className="bg-white rounded-[28px] sm:rounded-[38px] p-6 sm:p-10 lg:p-14 border border-slate-200/80 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-5 text-left">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-[#030C54] text-white">
                MOBILITY
              </span>
              <span className="text-xs font-bold text-slate-500 font-mono">
                Bettermend Ecosystem • Fleet Logistics
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black uppercase tracking-tight text-slate-950 font-montserrat leading-[1.08]">
              DELIVERY PARTNER
            </h1>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
              Transportation and delivery providers connecting people, places and services with smart multi-stop routes, fair pay floors, and instant shift-end UPI payouts.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#030C54] hover:bg-[#02083a] text-white font-black text-xs uppercase tracking-wider transition-all shadow-md"
              >
                <span>Join as Delivery Pilot</span>
                <ArrowRight size={14} />
              </Link>
              <Link
                href="/ecosystem"
                className="inline-flex items-center justify-center px-6 py-3 rounded-full border border-slate-300 text-slate-700 hover:bg-slate-50 font-bold text-xs uppercase tracking-wider transition-all"
              >
                Explore Full Ecosystem
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative w-full h-64 sm:h-80 rounded-[24px] overflow-hidden bg-slate-100 border border-slate-200/80 shadow-md">
              <Image
                src="/deliverypartner.jpeg"
                alt="Bettermend Delivery Pilot & Partner Fleet"
                fill
                priority
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Pillar Role & Key Capabilities */}
      <section className="py-4 px-4 sm:px-6 lg:px-8 w-full max-w-[1536px] 2xl:max-w-[1720px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white rounded-[28px] sm:rounded-[34px] p-6 sm:p-10 border border-slate-200/80 shadow-sm space-y-5 text-left">
            <div className="flex items-center gap-2.5 text-[#030C54]">
              <Bike size={20} />
              <span className="text-xs font-extrabold uppercase tracking-wider font-heading">
                Pillar Role &amp; Key Capabilities
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs sm:text-sm">
              <strong className="text-slate-900">Target Role:</strong>{" "}
              <span className="text-slate-700">
                Transportation and delivery providers connecting people and goods
              </span>
            </div>

            <div className="space-y-3">
              <h2 className="text-lg font-black text-slate-950 font-heading uppercase">
                Key Capabilities
              </h2>
              <ul className="space-y-3">
                {keyCapabilities.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-xs sm:text-sm text-slate-700">
                    <CheckCircle2 size={18} className="text-emerald-600 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-4 border-t border-slate-200 text-xs sm:text-sm flex items-start gap-2.5">
              <Cpu size={18} className="text-[#030C54] shrink-0 mt-0.5" />
              <div>
                <strong className="text-slate-900">Engineered On:</strong>{" "}
                <span className="font-mono text-slate-800">
                  Android Background Telemetry / Mapbox GPS Routing / UPI SDK
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
            {pilotHighlights.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={idx}
                  className="bg-white rounded-[22px] p-5 border border-slate-200/80 shadow-sm flex items-start gap-4 text-left"
                >
                  <div className="w-11 h-11 rounded-2xl bg-[#030C54]/5 border border-[#030C54]/15 text-[#030C54] flex items-center justify-center shrink-0">
                    <Icon size={20} />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-sm font-black text-slate-950 font-heading">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Pilot Support CTA */}
      <section className="py-4 px-4 sm:px-6 lg:px-8 w-full max-w-[1536px] 2xl:max-w-[1720px] mx-auto">
        <div className="bg-[#030C54] rounded-[28px] sm:rounded-[38px] p-8 sm:p-12 text-white text-center shadow-xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-[10px] font-extrabold uppercase tracking-wider">
            <Bike size={13} />
            <span>Delivery Pilot Onboarding • Kerala, India</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black uppercase font-heading tracking-tight">
            Deliver Locally With Clear Earnings
          </h2>
          <p className="text-xs sm:text-sm text-white/80 max-w-xl mx-auto leading-relaxed">
            Reach our pilot support desk at{" "}
            <a href="mailto:Pilotsupport@bettermend.in" className="underline text-white font-semibold">
              Pilotsupport@bettermend.in
            </a>{" "}
            or contact our regional team to start delivering in your sector.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/contact"
              className="px-7 py-3 rounded-full bg-white text-[#030C54] hover:bg-slate-100 font-black text-xs uppercase tracking-wider transition-all shadow-md"
            >
              Contact Fleet Team
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
