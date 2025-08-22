"use client";

import { useState, useEffect } from "react";
import Image from "next/image";

interface TaskbarWindow {
  id: string;
  name: string;
  icon: React.ReactNode;
  isMinimized: boolean;
}

interface TaskbarProps {
  windows: TaskbarWindow[];
  onWindowClick: (id: string) => void;
}

export default function Taskbar({ windows, onWindowClick }: TaskbarProps) {
  const [time, setTime] = useState(
    new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  );

  useEffect(() => {
    const interval = setInterval(() => {
      setTime(
        new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      );
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div
      className="fixed bottom-0 left-0 right-0 h-12 flex items-center px-3 justify-between"
      style={{
        background: "linear-gradient(to top, #d9f8ec, #b5f0da)", // mint-100 → mint-200
        borderTop: "3px solid #64ddb1", // mint-400
        boxShadow: "0 -3px 6px rgba(0,0,0,0.2)",
      }}
    >
      {/* Left-side: Start + App Icons */}
      <div className="flex items-center gap-2">
        {/* Start Button */}
        <button
          className="flex items-center gap-2 px-3 py-1 font-bold text-sm shadow-2xl"
          style={{
            background: "linear-gradient(to bottom, #ffb8d8, #ff8fc1)", // pink-200 → pink-300
            border: "2px solid #ff66a9", // pink-400
            color: "#500a29", // pink-900
          }}
        >
          <span className="text-xs">
            <Image
              src={"images/windows98.svg"}
              width={32}
              height={32}
              alt="windows98"
            />
          </span>
          START
        </button>

        {/* Open Windows */}
        <div className="flex gap-1">
          {windows.map((window) => (
            <button
              key={window.id}
              onClick={() => onWindowClick(window.id)}
              className={`flex items-center gap-1 px-2 py-1 rounded ${
                window.isMinimized 
                  ? "bg-gradient-to-b from-[#b5f0da] to-[#8ee7c7]" 
                  : "bg-gradient-to-b from-[#64ddb1] to-[#3cd29a]"
              } border border-[#23936a]`}
            >
              <div className="w-4 h-4 flex items-center justify-center">
                {window.icon}
              </div>
              <span className="text-xs text-[#134c39] font-medium">
                {window.name}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Right-side: Icons + Clock */}
      <div className="flex items-center gap-2">
        {/* Separator Line */}
        <div
          style={{
            width: "2px",
            height: "24px",
            backgroundColor: "#64ddb1",
          }}
        />

        {/* Right-side Icons */}
        <div className="flex gap-2 px-2">
          <button>
            <Image src="/images/png/recycle_bin_empty_cool-2.png" width={32} height={32} alt="" />
          </button>
          <button>
            <Image src="/images/png/loudspeaker_rays-0.png" width={32} height={32} alt="Speaker" />
          </button>
        </div>

        {/* Clock */}
        <div
          className="px-3 py-1 rounded-lg text-sm shadow"
          style={{
            background: "linear-gradient(to bottom, #ffe0ef, #ffb8d8)", // pink-100 → pink-200
            border: "2px solid #ff66a9", // pink-400
            color: "#500a29", // pink-900
          }}
        >
          {time}
        </div>
      </div>
    </div>
  );
}