import React, { useEffect, useMemo, useState, useCallback } from "react";
import { motion } from "framer-motion";
import {
  Play,
  Pause,
  RotateCcw,
  ArrowRight,
  ArrowDown,
} from "lucide-react";
import { fullShift } from "../utils/shiftLogic";

/* ================= CONSTANTS ================= */
const PERFECT_SQUARES = [4, 9, 16, 25, 36, 49, 64];

/* ================= MAIN ================= */
export default function MeshGrid({ p, q, setP, setQ }) {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(800);
  const [highlight, setHighlight] = useState(false);

  const size = Math.sqrt(p);

  /* ================= SHIFT ================= */
  const { initial, afterRow, final } = useMemo(() => {
    return fullShift(p, q);
  }, [p, q]);

  const gridData = step === 0 ? initial : step === 1 ? afterRow : final;

  /* ================= AUTO PLAY ================= */
  useEffect(() => {
    if (!playing) return;

    const t = setTimeout(() => {
      setStep((s) => (s >= 2 ? 0 : s + 1));
    }, speed);

    return () => clearTimeout(t);
  }, [step, playing, speed]);

  /* ================= PARAM REACTIONS ================= */
  useEffect(() => {
    setStep(0);
    setPlaying(false);

    if (q >= p) {
      setQ(p - 1);
    }
  }, [p, q, setQ]);

  useEffect(() => {
    if (!playing) setStep(1);
  }, [q, playing]);

  useEffect(() => {
    setHighlight(true);
    const t = setTimeout(() => setHighlight(false), 300);
    return () => clearTimeout(t);
  }, [p, q]);

  /* ================= HANDLERS ================= */
  const handleP = useCallback((val) => {
    const num = Number(val);
    setP(num);
  }, [setP]);

  const handleQ = useCallback((val) => {
    const num = Number(val);
    setQ(num);
  }, [setQ]);

  const handleReset = () => {
    setStep(0);
    setPlaying(false);
  };

  /* ================= UI ================= */
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#070A12] via-[#0B1020] to-black text-white p-6">

      <div className="w-full max-w-[1250px]">
        <div className="rounded-3xl border border-white/10 bg-white/5 backdrop-blur-2xl shadow-[0_0_80px_rgba(0,0,0,0.6)] p-6">

          {/* HEADER */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-semibold">
              ⚡ Mesh Circular Shift Visualizer
            </h1>
            <p className="text-sm text-gray-400">
              Real-time node transformation
            </p>
          </div>

          <div className="grid grid-cols-12 gap-8 items-center">

            {/* LEFT PANEL */}
            <div className="col-span-12 md:col-span-3 space-y-5">

              <Glass title="Controls">
                <div className="flex flex-wrap gap-2">

                  <ActionBtn onClick={handleReset}>
                    <RotateCcw size={14}/> Reset
                  </ActionBtn>

                  <ActionBtn blue onClick={() => setStep(1)}>
                    <ArrowRight size={14}/> Row
                  </ActionBtn>

                  <ActionBtn green onClick={() => setStep(2)}>
                    <ArrowDown size={14}/> Col
                  </ActionBtn>

                  <ActionBtn purple onClick={() => setPlaying(p => !p)}>
                    {playing ? <Pause size={14}/> : <Play size={14}/>}
                  </ActionBtn>
                </div>

                <input
                  type="range"
                  min="300"
                  max="1500"
                  value={speed}
                  onChange={(e) => setSpeed(Number(e.target.value))}
                  className="w-full mt-4 accent-purple-500"
                />
              </Glass>

              {/* PARAMETERS */}
              <Glass title="Parameters">
                <DropdownP value={p} onChange={handleP} />
                <DropdownQ value={q} onChange={handleQ} p={p} />
              </Glass>

              <Glass title="Complexity">
                <Stat label="Grid" value={`${size}×${size}`} />
                <Stat label="Row Shift" value={q % size} color="blue" />
                <Stat label="Column Shift" value={Math.floor(q / size)} color="green" />
              </Glass>

            </div>

            {/* CENTER GRID */}
            <div className="col-span-12 md:col-span-6 flex justify-center items-center">

              <motion.div
                key={size}
                layout
                className="relative"
              >
                <motion.div
                  layout
                  transition={{ type: "spring", stiffness: 120, damping: 18 }}
                  className="grid gap-3 justify-center"
                  style={{
                    gridTemplateColumns: `repeat(${size}, minmax(55px, 1fr))`,
                    width: `${size * 70}px`,
                  }}
                >
                  {gridData.map((val, i) => (
                    <motion.div
                      key={val}
                      layout
                      transition={{ delay: i * 0.01 }}
                      className={`
                        aspect-square rounded-2xl flex flex-col items-center justify-center
                        border text-sm font-semibold backdrop-blur-xl
                        ${step === 1
                          ? "bg-blue-500/10 border-blue-400/30"
                          : step === 2
                          ? "bg-green-500/10 border-green-400/30"
                          : "bg-white/5 border-white/10"}
                      `}
                    >
                      {val}

                      {step === 1 && <ArrowRight size={12} className="text-blue-400 mt-1" />}
                      {step === 2 && <ArrowDown size={12} className="text-green-400 mt-1" />}
                    </motion.div>
                  ))}
                </motion.div>

                {/* glow */}
                <motion.div
                  animate={{ opacity: highlight ? 0.25 : 0 }}
                  className="absolute inset-0 rounded-2xl bg-purple-500 blur-2xl pointer-events-none"
                />
              </motion.div>

            </div>

            {/* RIGHT PANEL */}
            <div className="col-span-12 md:col-span-3">

              <Glass title="Logs">
                <Terminal text={`Grid → ${size}×${size}`} />
                <Terminal text={`Nodes → ${p}`} />
                <Terminal text={`Shift → ${q}`} />
                {step >= 1 && <Terminal text="Row shift executed" blue />}
                {step >= 2 && <Terminal text="Column shift executed" green />}
              </Glass>

            </div>

          </div>
        </div>
      </div>
    </div>
  );
}

/* ================= DROPDOWNS ================= */

function DropdownP({ value, onChange }) {
  return (
    <div className="mb-3">
      <p className="text-xs text-gray-400 mb-1">p (nodes)</p>
      <select
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full px-3 py-2 rounded-xl bg-black/30 border border-white/10"
      >
        {PERFECT_SQUARES.map((num) => (
          <option key={num} value={num}>{num}</option>
        ))}
      </select>
    </div>
  );
}

function DropdownQ({ value, onChange, p }) {
  const options = Array.from({ length: p - 1 }, (_, i) => i + 1);

  return (
    <div className="mb-3">
      <p className="text-xs text-gray-400 mb-1">q (shift)</p>
      <select
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full px-3 py-2 rounded-xl bg-black/30 border border-white/10"
      >
        {options.map((num) => (
          <option key={num} value={num}>{num}</option>
        ))}
      </select>
    </div>
  );
}

/* ================= UI ================= */

function Glass({ title, children }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
      <h2 className="text-xs text-gray-400 mb-3 uppercase">{title}</h2>
      {children}
    </div>
  );
}

function ActionBtn({ children, blue, green, purple, ...props }) {
  return (
    <button
      {...props}
      className={`px-3 py-2 rounded-xl flex gap-1 items-center transition hover:scale-105
      ${blue ? "bg-blue-500/20 text-blue-300" :
        green ? "bg-green-500/20 text-green-300" :
        purple ? "bg-purple-500/20 text-purple-300" :
        "bg-white/10 text-white"}`}
    >
      {children}
    </button>
  );
}

function Stat({ label, value, color }) {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-gray-400">{label}</span>
      <span className={
        color === "blue" ? "text-blue-300" :
        color === "green" ? "text-green-300" :
        "text-white"
      }>
        {value}
      </span>
    </div>
  );
}

function Terminal({ text, blue, green }) {
  return (
    <div className={`text-xs p-2 rounded bg-black/30
      ${blue ? "text-blue-300" :
        green ? "text-green-300" :
        "text-gray-300"}`}>
      {text}
    </div>
  );
}