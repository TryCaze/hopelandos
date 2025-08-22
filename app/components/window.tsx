"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

export type RetroPastelWindowProps = {
  isOpen: boolean;
  onClose: () => void;
  onMinimize?: () => void;
  onMaximize?: () => void;
  title?: string;
  children?: React.ReactNode;
  defaultSize?: { width: number; height: number };
  minSize?: { width: number; height: number };
  initialPosition?: { x: number; y: number };
  icon?: React.ReactNode;
  allowResize?: boolean;
  zIndex?: number;
  onFocus?: () => void;
};

const clamp = (val: number, min: number, max: number) => Math.min(Math.max(val, min), max);

export default function RetroPastelWindow({
  isOpen,
  onClose,
  onMinimize,
  onMaximize,
  title = "Untitled - Notepad",
  children,
  defaultSize = { width: 520, height: 320 },
  minSize = { width: 320, height: 220 },
  initialPosition = { x: 64, y: 64 },
  icon,
  allowResize = true,
  zIndex = 40,
  onFocus,
}: RetroPastelWindowProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef<{ dx: number; dy: number } | null>(null);
  const resizingRef = useRef<{ startX: number; startY: number; startW: number; startH: number } | null>(null);

  const [pos, setPos] = useState(initialPosition);
  const [size, setSize] = useState(defaultSize);
  const [isButtonPressed, setIsButtonPressed] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setPos(initialPosition);
      setSize(defaultSize);
    }
  }, [isOpen, initialPosition.x, initialPosition.y, defaultSize.width, defaultSize.height]);

  const onTitlePointerDown = (e: React.PointerEvent) => {
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    const rect = wrapRef.current?.getBoundingClientRect();
    const dx = e.clientX - (rect?.left ?? 0);
    const dy = e.clientY - (rect?.top ?? 0);
    draggingRef.current = { dx, dy };
    onFocus?.();
  };

  const onPointerMove = (e: PointerEvent) => {
    if (draggingRef.current && wrapRef.current) {
      const { dx, dy } = draggingRef.current;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const newX = clamp(e.clientX - dx, 0, vw - size.width);
      const newY = clamp(e.clientY - dy, 0, vh - size.height);
      setPos({ x: newX, y: newY });
    }
    if (resizingRef.current) {
      const { startX, startY, startW, startH } = resizingRef.current;
      const nextW = clamp(startW + (e.clientX - startX), minSize.width, Math.min(window.innerWidth - pos.x, 1600));
      const nextH = clamp(startH + (e.clientY - startY), minSize.height, Math.min(window.innerHeight - pos.y, 1200));
      setSize({ width: nextW, height: nextH });
    }
  };

  const onPointerUp = () => {
    draggingRef.current = null;
    resizingRef.current = null;
  };

  useEffect(() => {
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
    };
  });

  const onResizePointerDown = (e: React.PointerEvent) => {
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    resizingRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      startW: size.width,
      startH: size.height,
    };
    onFocus?.();
  };

  const handleButtonClick = (action: string) => {
    if (action === "close") {
      onClose();
    } else if (action === "minimize" && onMinimize) {
      onMinimize();
    } else if (action === "maximize" && onMaximize) {
      onMaximize();
    }
  };

  const spring = {
    type: "spring" as const,
    stiffness: 380,
    damping: 28,
    mass: 0.9,
  };

  // Updated styling with your color palette
  const backgroundColor = "bg-[#b5f0da]"; // mint-200
  const frame = "rounded-xl border-[3px] border-[#1c7051]"; // mint-800, smaller border
  const innerBevel = "before:content-[''] before:absolute before:inset-[3px] before:pointer-events-none before:border-[2px] before:border-[#23936a] before:rounded-lg"; // mint-700, smaller bevel
  const dropShadow = "shadow-[0_8px_16px_rgba(0,0,0,0.15)]";

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={wrapRef}
          role="dialog"
          aria-label={title}
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          transition={spring}
          className={`fixed ${backgroundColor} ${frame} ${dropShadow} ${innerBevel} overflow-hidden select-none`}
          style={{
            left: pos.x,
            top: pos.y,
            width: size.width,
            height: size.height,
            zIndex,
          }}
          onMouseDown={onFocus}
        >
          {/* Title bar */}
          <div
            onPointerDown={onTitlePointerDown}
            className="relative flex items-center px-3 py-1.5 cursor-grab active:cursor-grabbing bg-gradient-to-b from-[#23936a] to-[#1c7051] text-white"
            style={{
              boxShadow: "inset 0 1px 0 rgba(255,255,255,0.2), inset 0 -1px 0 rgba(0,0,0,0.1)",
            }}
          >
            <div className="flex items-center gap-2">
              {/* Close button */}
              <motion.button
                onClick={() => handleButtonClick("close")}
                onPointerDown={() => setIsButtonPressed("close")}
                onPointerUp={() => setIsButtonPressed(null)}
                aria-label="Close"
                className="h-4 w-4 rounded-full border border-black/20 flex items-center justify-center relative"
                style={{ background: "#ff3d92" }} // pink-500
                animate={{
                  y: isButtonPressed === "close" ? 1 : 0,
                  boxShadow: isButtonPressed === "close" 
                    ? "inset 0 1px 0 rgba(0,0,0,0.2)" 
                    : "inset 0 1px 0 rgba(255,255,255,0.4), 0 1px 1px rgba(0,0,0,0.1)"
                }}
                transition={{ duration: 0.1 }}
              >
                <div className="h-0.5 w-1 bg-black/40" />
              </motion.button>
              
              {/* Minimize button */}
              <motion.button
                onClick={() => handleButtonClick("minimize")}
                onPointerDown={() => setIsButtonPressed("minimize")}
                onPointerUp={() => setIsButtonPressed(null)}
                aria-label="Minimize"
                className="h-4 w-4 rounded-full border border-black/20 flex items-center justify-center"
                style={{ background: "#ffed5c" }} // yellow-300
                animate={{
                  y: isButtonPressed === "minimize" ? 1 : 0,
                  boxShadow: isButtonPressed === "minimize" 
                    ? "inset 0 1px 0 rgba(0,0,0,0.2)" 
                    : "inset 0 1px 0 rgba(255,255,255,0.4), 0 1px 1px rgba(0,0,0,0.1)"
                }}
                transition={{ duration: 0.1 }}
              >
                <div className="h-0.5 w-2 bg-black/40" />
              </motion.button>
              
              {/* Maximize button */}
              <motion.button
                onClick={() => handleButtonClick("maximize")}
                onPointerDown={() => setIsButtonPressed("maximize")}
                onPointerUp={() => setIsButtonPressed(null)}
                aria-label="Maximize"
                className="h-4 w-4 rounded-full border border-black/20 flex items-center justify-center"
                style={{ background: "#3cd29a" }} // mint-500
                animate={{
                  y: isButtonPressed === "maximize" ? 1 : 0,
                  boxShadow: isButtonPressed === "maximize" 
                    ? "inset 0 1px 0 rgba(0,0,0,0.2)" 
                    : "inset 0 1px 0 rgba(255,255,255,0.4), 0 1px 1px rgba(0,0,0,0.1)"
                }}
                transition={{ duration: 0.1 }}
              >
                <div className="h-1 w-1 border border-black/40" />
              </motion.button>
            </div>

            {/* Title moved to the right */}
            <div className="ml-auto flex items-center gap-1.5">
              {icon}
              <div className="truncate text-sm font-medium">
                {title}
              </div>
            </div>
          </div>

          {/* Content area */}
          <div className="relative h-[calc(100%-56px)] overflow-auto bg-white/90">
            {children}
          </div>

          {allowResize && (
            <div
              onPointerDown={onResizePointerDown}
              className="absolute bottom-1 right-1 h-4 w-4 cursor-nwse-resize grid place-items-center"
              title="Resize"
            >
              <div className="grid gap-[1px] rotate-45">
                <div className="h-[1px] w-1 bg-[#806e00]" /> {/* yellow-800 */}
                <div className="h-[1px] w-2 bg-[#806e00]" /> {/* yellow-800 */}
                <div className="h-[1px] w-3 bg-[#806e00]" /> {/* yellow-800 */}
              </div>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}