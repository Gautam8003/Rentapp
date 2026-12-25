import React from "react";

const RentAppLogo = ({ showTagline = true, compact = false, inverse = false }) => {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div className="relative flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-primary via-indigo-600 to-royal text-white shadow-md shadow-primary/25 shrink-0">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M5 19V6.5C5 5.67 5.67 5 6.5 5H13C15.76 5 18 7.01 18 9.5C18 11.99 15.76 14 13 14H5"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M12.5 14L17.5 19"
            stroke="#5EEAD4"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={`font-extrabold tracking-tight ${
            compact ? "text-lg" : "text-xl"
          } ${inverse ? "text-white" : "text-foreground"}`}
        >
          Rent<span className={inverse ? "text-teal-300" : "text-primary"}> App</span>
        </span>
        {showTagline && (
          <span
            className={`text-[10px] font-medium tracking-wide mt-0.5 hidden sm:block ${
              inverse ? "text-slate-300" : "text-muted-foreground"
            }`}
          >
            Peer-to-Peer Marketplace
          </span>
        )}
      </div>
    </div>
  );
};

export default RentAppLogo;
