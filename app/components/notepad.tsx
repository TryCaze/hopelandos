"use client";

import React, { useEffect, useRef, useState } from "react";

type NotesAppProps = {
  onRequestExit?: () => void;
  initialFileName?: string;
  initialText?: string;
};

export default function NotesApp({
  initialFileName = "Untitled",
}: NotesAppProps) {
  const [text, setText] = useState("");
  const [fileName, setFileName] = useState(initialFileName);
  const [isDirty, setIsDirty] = useState(false);
  const [lastFind, setLastFind] = useState<{ term: string; from: number } | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load saved text from the local storage
    useEffect(() => {
    const saved = localStorage.getItem("notepadText");
    if (saved) {
      setText(saved);
    }
  }, []);

  // Save to the local storage whenever the text changes
    useEffect(() => {
    localStorage.setItem("notepadText", text);
  }, [text]);

  // Track dirty state
  useEffect(() => {
    setIsDirty(true);
  }, [text]);

  // Warn on tab close if there are unsaved changes
  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [isDirty]);

  // Utils
  const ensureTxt = (name: string) =>
    name.toLowerCase().endsWith(".txt") ? name : `${name}.txt`;

  const getSelection = () => {
    const el = textareaRef.current;
    if (!el) return null;
    const { selectionStart, selectionEnd, value } = el;
    return { start: selectionStart, end: selectionEnd, value, el };
  };

  const focusTextarea = () => textareaRef.current?.focus();

  const insertAtSelection = (insert: string) => {
    const sel = getSelection();
    if (!sel) return;
    const { el, start, end, value } = sel;
    const newValue = value.slice(0, start) + insert + value.slice(end);
    setText(newValue);
    requestAnimationFrame(() => {
      el.selectionStart = el.selectionEnd = start + insert.length;
      el.focus();
    });
  };

  const handleNew = () => {
    if (isDirty && text.length > 0 && !confirm("Create a new file? Unsaved changes will be lost.")) {
      return;
    }
    setText("");
    setFileName("Untitled.txt");
    setIsDirty(false);
  };

  const handleOpenClick = () => {
    fileInputRef.current?.click();
  };

  const handleOpenFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const content = (ev.target?.result ?? "") as string;
      setText(content);
      setFileName(file.name);
      setIsDirty(false);
      // reset input so selecting the same file again still triggers change
      if (fileInputRef.current) fileInputRef.current.value = "";
    };
    reader.readAsText(file);
  };

  const downloadFile = (content: string, filename: string) => {
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = ensureTxt(filename);
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleSave = () => {
    downloadFile(text, fileName === "Untitled" ? "Untitled.txt" : fileName);
    setIsDirty(false);
  };

  const handleSaveAs = () => {
    const suggested = fileName || "Untitled.txt";
    const newFileName = prompt("Enter file name:", suggested) ?? "";
    if (newFileName.trim()) {
      setFileName(ensureTxt(newFileName.trim()));
      downloadFile(text, newFileName.trim());
      setIsDirty(false);
    }
  };

  const handlePrint = () => {
    const w = window.open("", "_blank");
    if (!w) return;
    const escaped = text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
    w.document.write(`
      <html>
        <head>
          <title>${fileName}</title>
          <meta charset="utf-8" />
          <style>
            body { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace; margin: 24px; }
            pre { white-space: pre-wrap; word-wrap: break-word; }
          </style>
        </head>
        <body>
          <h1 style="font-size:16px;margin:0 0 12px 0;">${fileName}</h1>
          <pre>${escaped}</pre>
          <script>window.onload = () => { window.print(); setTimeout(() => window.close(), 300); };</script>
        </body>
      </html>
    `);
    w.document.close();
  };

  const handlePageSetup = () => {
    return;
  };

  const handleExit = () => {
    return;
  };

  const handleUndo = () => {
    return;
  };

  const handleCut = async () => {
    return;
  };

  const handleCopy = async () => {
    return;
  };

  const handlePaste = async () => {
    return;
  };

  const handleDelete = () => {
    return;
  };

  const handleSelectAll = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.focus();
    el.selectionStart = 0;
    el.selectionEnd = el.value.length;
  };

  const handleTimeDate = () => {
    const now = new Date();
    insertAtSelection(now.toLocaleString());
  };

  const findFrom = (term: string, startIndex: number) => {
    const hay = text;
    const idx = hay.toLowerCase().indexOf(term.toLowerCase(), startIndex);
    return idx;
  };

  const handleFind = () => {
    const term = prompt("Find:") ?? "";
    if (!term) return;
    const startPos = textareaRef.current?.selectionEnd ?? 0;
    const idx = findFrom(term, startPos);
    if (idx === -1) {
      alert("Not found");
      return;
    }
    setLastFind({ term, from: idx + term.length });
    requestAnimationFrame(() => {
      const el = textareaRef.current!;
      el.focus();
      el.selectionStart = idx;
      el.selectionEnd = idx + term.length;
    });
  };

  const handleFindNext = () => {
    if (!lastFind) {
      handleFind();
      return;
    }
    const idx = findFrom(lastFind.term, lastFind.from);
    if (idx === -1) {
      alert("No further matches");
      return;
    }
    setLastFind({ term: lastFind.term, from: idx + lastFind.term.length });
    requestAnimationFrame(() => {
      const el = textareaRef.current!;
      el.focus();
      el.selectionStart = idx;
      el.selectionEnd = idx + lastFind.term.length;
    });
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const mod = e.metaKey || e.ctrlKey;
    const k = e.key.toLowerCase();

    if (mod && k === "s") {
      e.preventDefault();
      if (e.shiftKey) handleSaveAs();
      else handleSave();
    } else if (mod && k === "o") {
      e.preventDefault();
      handleOpenClick();
    } else if (mod && k === "n") {
      e.preventDefault();
      handleNew();
    } else if (mod && k === "p") {
      e.preventDefault();
      handlePrint();
    } else if (k === "f5") {
      e.preventDefault();
      handleTimeDate();
    }
  };

  return (
    <div className="h-full flex flex-col" onKeyDown={onKeyDown}>
      <input
        ref={fileInputRef}
        type="file"
        accept=".txt,text/plain"
        className="hidden"
        onChange={handleOpenFile}
      />

      {/* Menu bar */}
      <div className="flex items-center px-2 py-1 bg-[#d9f8ec] text-[#134c39] text-xs border-b border-[#8ee7c7]">
        {/* FILE */}
        <div className="relative px-2 py-0.5 mx-0.5 hover:bg-[#b5f0da] rounded group">
          <button className="focus:outline-none">FILE</button>
          <div className="absolute left-0 top-full mt-1 bg-white border border-[#23936a] shadow-lg rounded z-50 min-w-[160px] hidden group-hover:block">
            <div className="py-1">
              <MenuButton onClick={handleNew} label="New" />
              <MenuButton onClick={handleOpenClick} label="Open..." />
              <div className="border-t border-[#8ee7c7] my-1" />
              <MenuButton onClick={handleSave} label="Save" />
              <MenuButton onClick={handleSaveAs} label="Save As..." />
              <div className="border-t border-[#8ee7c7] my-1" />
              <MenuButton onClick={handlePageSetup} label="Page Setup..." />
              <MenuButton onClick={handlePrint} label="Print" />
              <div className="border-t border-[#8ee7c7] my-1" />
              <MenuButton onClick={handleExit} label="Exit" />
            </div>
          </div>
        </div>

        {/* EDIT */}
        <div className="relative px-2 py-0.5 mx-0.5 hover:bg-[#b5f0da] rounded group">
          <button className="focus:outline-none">EDIT</button>
          <div className="absolute left-0 top-full mt-1 bg-white border border-[#23936a] shadow-lg rounded z-50 min-w-[160px] hidden group-hover:block">
            <div className="py-1">
              <MenuButton onClick={handleUndo} label="Undo" />
              <div className="border-t border-[#8ee7c7] my-1" />
              <MenuButton onClick={handleCut} label="Cut" />
              <MenuButton onClick={handleCopy} label="Copy" />
              <MenuButton onClick={handlePaste} label="Paste" />
              <MenuButton onClick={handleDelete} label="Delete" />
              <div className="border-t border-[#8ee7c7] my-1" />
              <MenuButton onClick={handleSelectAll} label="Select All" />
              <div className="border-t border-[#8ee7c7] my-1" />
              <MenuButton onClick={handleTimeDate} label="Time/Date" />
            </div>
          </div>
        </div>

        {/* SEARCH */}
        <div className="relative px-2 py-0.5 mx-0.5 hover:bg-[#b5f0da] rounded group">
          <button className="focus:outline-none">SEARCH</button>
          <div className="absolute left-0 top-full mt-1 bg-white border border-[#23936a] shadow-lg rounded z-50 min-w-[160px] hidden group-hover:block">
            <div className="py-1">
              <MenuButton onClick={handleFind} label="Find..." />
              <MenuButton onClick={handleFindNext} label="Find Next" />
            </div>
          </div>
        </div>

        {/* HELP */}
        <div className="relative px-2 py-0.5 mx-0.5 hover:bg-[#b5f0da] rounded group">
          <button className="focus:outline-none">HELP</button>
          <div className="absolute left-0 top-full mt-1 bg-white border border-[#23936a] shadow-lg rounded z-50 min-w-[160px] hidden group-hover:block">
            <div className="py-1">
              <MenuButton
                onClick={() =>
                  window.open("https://en.wikipedia.org/wiki/Notepad_(software)", "_blank")
                }
                label="View Help"
              />
            </div>
          </div>
        </div>

        <div className="ml-auto text-xs truncate">{fileName}</div>
      </div>

      {/* Text area */}
      <textarea
        ref={textareaRef}
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="flex-1 p-2 resize-none focus:outline-none text-gray-800 font-mono text-sm"
        placeholder="Type your text here..."
      />
    </div>
  );
}

function MenuButton({
  onClick,
  label,
  disabled,
}: {
  onClick: () => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="w-full text-left px-3 py-1.5 hover:bg-[#b5f0da] disabled:opacity-50 disabled:cursor-not-allowed text-sm"
    >
      {label}
    </button>
  );
}