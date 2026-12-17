"use client";

import React, { useState } from "react";
import { CardView } from "./CardView";
import { Smartphone, Sparkles } from "lucide-react";

const PRESETS = [
  {
    id: "studio",
    label: "Design Studio",
    businessName: "Northstar Creative",
    slug: "northstar",
    bio: "Brand identity, web experiences & product design for ambitious founders.",
    phone: "+1 (415) 555-0192",
    email: "hello@northstar.studio",
    themeColor: "#2563eb",
    bgColor: "#ffffff",
    links: [
      { id: "1", title: "Book a 20-min Discovery Call", url: "https://cal.com" },
      { id: "2", title: "2026 Portfolio & Case Studies", url: "https://dribbble.com" },
      { id: "3", title: "Follow on X / Twitter", url: "https://x.com" },
    ],
  },
  {
    id: "coffee",
    label: "Roastery & Cafe",
    businessName: "Roast & Co.",
    slug: "roast-co",
    bio: "Small-batch specialty coffee roasted weekly in Portland. Open daily 7am–5pm.",
    phone: "+1 (503) 555-0148",
    email: "orders@roastandco.example",
    themeColor: "#92400e",
    bgColor: "#fffbeb",
    links: [
      { id: "1", title: "Order Ahead for Pickup", url: "https://example.com/order" },
      { id: "2", title: "Monthly Bean Subscription", url: "https://example.com/subscribe" },
      { id: "3", title: "Directions & Hours", url: "https://maps.google.com" },
    ],
  },
  {
    id: "dark",
    label: "Tech Founder",
    businessName: "Elena Vance — CTO",
    slug: "elena-vance",
    bio: "Building developer infrastructure at ScaleFlow. Angel investor & advisor.",
    phone: "+1 (650) 555-0134",
    email: "elena@scaleflow.dev",
    themeColor: "#10b981",
    bgColor: "#0f172a",
    links: [
      { id: "1", title: "Schedule Founder Office Hours", url: "https://cal.com" },
      { id: "2", title: "GitHub & Open Source", url: "https://github.com" },
      { id: "3", title: "Read Engineering Blog", url: "https://example.com/blog" },
    ],
  },
  {
    id: "christmas",
    label: "Dec · Christmas",
    businessName: "Holly & Pine Bakery",
    slug: "holly-pine",
    bio: "Holiday gift boxes, artisan pastries & seasonal catering. Happy Holidays!",
    phone: "+1 (212) 555-0177",
    email: "orders@hollypine.example",
    themeColor: "#b91c1c",
    bgColor: "#fef2f2",
    links: [
      { id: "1", title: "Order Holiday Gift Boxes", url: "https://example.com/holiday" },
      { id: "2", title: "Festive Catering Menu", url: "https://example.com/catering" },
      { id: "3", title: "Visit Our Bakery", url: "https://maps.google.com" },
    ],
  },
];

export function LandingDemo() {
  const [selectedId, setSelectedId] = useState(PRESETS[0].id);
  const [customTitle, setCustomTitle] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const activePreset = PRESETS.find((p) => p.id === selectedId) ?? PRESETS[0];

  const handleSelectPreset = (id: string) => {
    setSelectedId(id);
    setCustomTitle(null);
    setToast(null);
  };

  const handleDemoAction = (message: string) => {
    setToast(message);
    setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 3000);
  };

  return (
    <div className="flex flex-col items-center">
      {/* Interactive Preset Switcher */}
      <div className="mb-4 flex flex-wrap items-center justify-center gap-2">
        {PRESETS.map((preset) => {
          const isActive = preset.id === activePreset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => handleSelectPreset(preset.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer border ${
                isActive
                  ? "bg-slate-900 text-white border-slate-900 shadow-sm"
                  : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
              }`}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      {/* Live Quick-Edit Input */}
      <div className="mb-4 w-full max-w-[330px] flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3 py-2 shadow-xs">
        <Sparkles className="w-4 h-4 text-blue-600 shrink-0" />
        <input
          type="text"
          value={customTitle ?? activePreset.businessName}
          onChange={(e) => setCustomTitle(e.target.value)}
          placeholder="Type a business name..."
          aria-label="Try editing demo business name"
          className="w-full text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none bg-transparent"
        />
      </div>

      {/* Phone Mockup Frame */}
      <div className="relative w-[330px] rounded-[2.75rem] bg-slate-900 p-3 shadow-2xl ring-1 ring-slate-900/10">
        <div className="mx-auto mb-2.5 h-5 w-24 rounded-full bg-slate-800 flex items-center justify-center">
          <div className="h-1.5 w-10 rounded-full bg-slate-700" />
        </div>
        <div className="h-[540px] w-full overflow-y-auto rounded-[2rem] bg-white">
          <CardView
            businessName={customTitle ?? activePreset.businessName}
            bio={activePreset.bio}
            phone={activePreset.phone}
            email={activePreset.email}
            themeColor={activePreset.themeColor}
            bgColor={activePreset.bgColor}
            slug={activePreset.slug}
            links={activePreset.links}
            mode="demo"
            onDemoAction={handleDemoAction}
          />
        </div>
        {toast && (
          <div className="absolute bottom-6 left-6 right-6 rounded-xl bg-slate-900/95 text-white text-xs px-3.5 py-2.5 shadow-lg border border-white/10 text-center">
            {toast}
          </div>
        )}
      </div>

      <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-500">
        <Smartphone className="w-3.5 h-3.5" />
        Interactive preview — tap any button or edit the title above
      </p>
    </div>
  );
}
