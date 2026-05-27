import React from "react";

interface BarcodeProps {
  value: string;
}

export function Barcode({ value }: BarcodeProps) {
  // Simple deterministic visual pattern to simulate real Code128 lines
  const stringHash = (str: string) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = (hash * 31 + str.charCodeAt(i)) & 0xffffff;
    }
    return hash;
  };

  const getBarcodeBinary = (val: string) => {
    const hash = stringHash(val || "SHOE");
    const binary: number[] = [];
    // Standard barcode start guard
    binary.push(1, 0, 1, 1);
    
    // Hash-based generated bars
    for (let i = 0; i < 24; i++) {
      const bit = (hash >> (i % 24)) & 1;
      if (bit === 1) {
        binary.push(1, 1, 0);
      } else {
        binary.push(1, 0, 0);
      }
    }
    // Barcode end guard
    binary.push(1, 1, 0, 1);
    return binary;
  };

  const bars = getBarcodeBinary(value);

  const handleDownload = () => {
    const svgElement = document.getElementById(`barcode-${value}`);
    if (!svgElement) return;
    const svgString = new XMLSerializer().serializeToString(svgElement);
    const svgBlob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
    const blobUrl = URL.createObjectURL(svgBlob);
    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = `BARCODE-${value}.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex flex-col items-center justify-center p-3 bg-white text-black rounded-lg border border-neutral-800 inline-block">
      <div className="text-[10px] font-mono font-bold tracking-widest text-neutral-500 mb-1 uppercase">
        SHOE MAFIA SKU/BCN
      </div>
      
      <svg
        id={`barcode-${value}`}
        width="160"
        height="50"
        viewBox="0 0 160 50"
        xmlns="http://www.w3.org/2000/svg"
        className="mx-auto"
      >
        <rect width="160" height="50" fill="#ffffff" />
        <g fill="#000000">
          {bars.map((bar, idx) => {
            if (bar === 0) return null;
            // Draw bar starting at x, width 2
            const x = 10 + idx * 3;
            return <rect key={idx} x={x} y="5" width="2.5" height="40" />;
          })}
        </g>
      </svg>
      
      <div className="text-[11px] font-mono mt-1 font-bold tracking-wider select-text select-all">
        {value}
      </div>
      
      <button
        onClick={handleDownload}
        className="mt-2 text-[9px] uppercase tracking-wider font-extrabold bg-[#050505] text-[#00FFAA] px-2 py-1 rounded hover:bg-[#00FFAA] hover:text-[#050505] transition-all"
        title="Download high-quality vector svg"
      >
        Download SVG
      </button>
    </div>
  );
}
