"use client";

import { JSX, useState } from "react";
import TweeterApp from "./components/tweeter";
import ChatApp from "./components/messenger";
import NotesApp from "./components/notepad";
import RetroPastelWindow from "./components/window";
import Image from "next/image"
import Taskbar from "./components/taskbar";
import Miku from "./components/miku";

type WindowConfig = {
  id: string;
  title: string;
  icon: React.ReactNode;
  defaultSize: { width: number; height: number };
  initialPosition: { x: number; y: number };
  component: JSX.Element;
  name: string;
};

type WindowState = {
  isOpen: boolean;
  isMinimized: boolean;
  zIndex: number;
};

// Initialize all windows with default state
const initialWindowState = {
  tweeter: { isOpen: false, isMinimized: false, zIndex: 50 },
  chat: { isOpen: false, isMinimized: false, zIndex: 50 },
  notes: { isOpen: false, isMinimized: false, zIndex: 50 },
  miku: { isOpen: false, isMinimized: false, zIndex: 50 },
};

export default function Page() {
  const [windows, setWindows] = useState<Record<string, WindowState>>(initialWindowState);
  const [maxZIndex, setMaxZIndex] = useState(50);

  const configs: Record<string, WindowConfig> = {
    tweeter: {
      id: "tweeter",
      title: "Tweeter",
      icon: <Image src="/images/png/msn3-3.png" alt="Tweeter" height={32} width={32} />,
      defaultSize: { width: 780, height: 580 },
      initialPosition: { x: 80, y: 80 },
      component: <TweeterApp />,
      name: "Tweeter",
    },
    chat: {
      id: "chat",
      title: "!Nvite",
      icon: <Image src="/images/png/outlook_express_tack_drive-0.png" alt="!Nvite" height={32} width={32} />,
      defaultSize: { width: 720, height: 480 },
      initialPosition: { x: 200, y: 140 },
      component: <ChatApp />,
      name: "!Nvite"
    },
    notes: {
      id: "notes",
      title: "Notepad",
      icon: <Image src="/images/png/notepad-2.png" alt="Notes" height={32} width={32} />,
      defaultSize: { width: 480, height: 320 },
      initialPosition: { x: 140, y: 240 },
      component: <NotesApp />,
      name: "Notepad"
    },
    miku: {
      id: "miku",
      title: "miku.png",
      icon: <Image src="/images/png/image_old_gif-0.png" alt="Image" height={32} width={32} />,
      defaultSize: {width: 480, height: 480},
      initialPosition: {x: 140, y: 240},
      component: <Miku />,
      name: "miku.png"
    }
  };

  const bringToFront = (id: string) => {
    const newZIndex = maxZIndex + 1;
    setMaxZIndex(newZIndex);
    setWindows(prev => ({
      ...prev,
      [id]: {
        ...prev[id],
        zIndex: newZIndex
      }
    }));
  };

  const openWindow = (id: string) => {
    const newZIndex = maxZIndex + 1;
    setMaxZIndex(newZIndex);
    setWindows(prev => ({
      ...prev,
      [id]: {
        isOpen: true,
        isMinimized: false,
        zIndex: newZIndex
      }
    }));
  };

  const closeWindow = (id: string) => {
    setWindows(prev => ({
      ...prev,
      [id]: {
        ...prev[id],
        isOpen: false,
        isMinimized: false
      }
    }));
  };

  const minimizeWindow = (id: string) => {
    setWindows(prev => ({
      ...prev,
      [id]: {
        ...prev[id],
        isMinimized: true
      }
    }));
  };

  const restoreWindow = (id: string) => {
    const newZIndex = maxZIndex + 1;
    setMaxZIndex(newZIndex);
    setWindows(prev => ({
      ...prev,
      [id]: {
        ...prev[id],
        isMinimized: false,
        zIndex: newZIndex
      }
    }));
  };

  const toggleWindow = (id: string) => {
    if (windows[id]?.isMinimized) {
      restoreWindow(id);
    } else if (windows[id]?.isOpen) {
      minimizeWindow(id);
    } else {
      openWindow(id);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#ffe0ef] via-[#fff38f] to-[#d9f8ec] flex">
      <Taskbar 
        windows={Object.entries(windows)
          .filter(([id, state]) => state.isOpen)
          .map(([id, state]) => ({
            id,
            name: configs[id].name,
            icon: configs[id].icon,
            isMinimized: state.isMinimized
          }))}
        onWindowClick={toggleWindow}
      />
      
      {/* Launcher icons on the left */}
      <div className="p-6">
        <div className="grid grid-cols-2 gap-6">
          {Object.values(configs).map((cfg) => (
            <button
              key={cfg.id}
              onClick={() => openWindow(cfg.id)}
              className="flex flex-col items-center group"
            >
              {/* Icon with 3D button frame */}
              <div
                className="
                  rounded-xl border-2 p-2 
                  bg-[#fff38f] border-[#806e00] 
                  shadow-[0_6px_0_#806e00] 
                  active:translate-y-[4px] active:shadow-[0_2px_0_#806e00] 
                  transition-all duration-150
                "
              >
                {cfg.icon}
              </div>
              {/* Label below the icon */}
              <span className="mt-2 text-sm text-black font-medium">
                {cfg.name}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Windows */}
      <div className="flex-1 relative">
        {Object.values(configs).map((cfg) => (
          <RetroPastelWindow
            key={cfg.id}
            isOpen={windows[cfg.id]?.isOpen && !windows[cfg.id]?.isMinimized}
            onClose={() => closeWindow(cfg.id)}
            onMinimize={() => minimizeWindow(cfg.id)}
            title={cfg.title}
            defaultSize={cfg.defaultSize}
            minSize={{ width: 320, height: 220 }}
            initialPosition={cfg.initialPosition}
            icon={cfg.icon}
            allowResize={true}
            zIndex={windows[cfg.id]?.zIndex || 50}
            onFocus={() => bringToFront(cfg.id)}
          >
            {cfg.component}
          </RetroPastelWindow>
        ))}
      </div>
    </main>
  );
}