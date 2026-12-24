"use client";
import React, { useState } from "react";
import { FiPackage } from "react-icons/fi";

const GRADIENT_BY_CATEGORY = {
  electronics: "from-indigo-600 via-blue-600 to-cyan-500",
  "power-tools": "from-amber-600 via-orange-600 to-slate-700",
  outfits: "from-fuchsia-600 via-indigo-600 to-purple-700",
  camping: "from-emerald-600 via-teal-600 to-cyan-700",
  vehicles: "from-slate-700 via-indigo-700 to-blue-600",
  books: "from-blue-700 via-indigo-600 to-violet-600",
  sports: "from-teal-600 via-emerald-600 to-blue-600",
  "home-party": "from-rose-500 via-amber-500 to-indigo-600",
};

const SafeImage = ({
  src,
  alt = "Marketplace item",
  className = "",
  category = "",
  loading = "lazy",
  width,
  height,
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    const gradient = GRADIENT_BY_CATEGORY[category] || "from-indigo-600 via-blue-600 to-teal-600";
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br ${gradient} text-white/95 select-none p-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <FiPackage className="w-8 h-8 mb-2 opacity-85" aria-hidden="true" />
        <span className="text-xs font-medium line-clamp-2 max-w-[180px] opacity-90">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading={loading}
      decoding="async"
      fetchPriority={loading === "eager" ? "high" : undefined}
      onError={() => setFailed(true)}
      className={className}
    />
  );
};

export default SafeImage;
