import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Pause, RotateCcw, ArrowRight, ArrowDown } from "lucide-react";
import { fullShift } from "../utils/shiftLogic";
 
function isPerfectSquare(n) {
  return Number.isInteger(Math.sqrt(n));
}
 
export default function MeshGrid({ p, q, setP, setQ }) {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(900);
  const [error, setError] = useState("");
 
  const isValid = isPerfectSquare(p);
  const size = isValid ? Math.sqrt(p) : 0;
 
  const { initial, afterRow, final } = isValid
    ? fullShift(p, q)
    : { initial: [], afterRow: [], final: [] };
 
  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => {
      setStep((prev) => (prev >= 2 ? 0 : prev + 1));
    }, speed);
    return () => clearTimeout(timer);
  }, [step, playing, speed]);
 
  // Reset step when p or q changes
  useEffect(() => {
    setStep(0);
    setPlaying(false);
  }, [p, q]);
 
  if (!isValid) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#0B0F19]">
        <div className="text-red-400 text-center text-lg">p must be a perfect square</div>
      </div>
    );
  }
 
  const getData = () =>
    step === 0 ? initial : step === 1 ? afterRow : final;
 
  const stepLabels = ["Initial state", "After row shift", "After column shift"];
 
  const stepBadgeColors = [
    "bg-white/10 text-white",
    "bg-blue-500/20 text-blue-300 border border-blue-500/30",
    "bg-green-500/20 text-green-300 border border-green-500/30",
  ];
 
  const handlePChange = (value) => {
    const num = Number(value);
    if (num < 4 || num > 64) { setError("p must be between 4 and 64"); return; }
    if (!isPerfectSquare(num)) { setError("p must be a perfect square (4, 9, 16, 25, 36, 49, 64)"); return; }
    setError("");
    if (q >= num) setQ(1);
    setP(num);
  };
 
  const handleQChange = (value) => {
    const num = Number(value);
    if (num < 1 || num >= p) { setError(`q must be between 1 and ${p - 1}`); return; }
    setError("");
    setQ(num);
  };
 
  const rowShiftAmt = q % size;
  const colShiftAmt = Math.floor(q / size);
 
  return (
    <div className="min-h-screen text-white p-6" style={{ fontFamily: "'Inter', sans-serif" }}>
 
      {/* HEADER */}
      <div className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight text-white">
          Mesh Circular Shift Visualizer
        </h1>
        <p className="text-gray-400 text-sm mt-1">
          2D mesh topology — circular shift simulation
        </p>
      </div>
 
      {/* MAIN 3-PANEL LAYOUT */}
      <div className="grid grid-cols-12 gap-5">
 
        {/* ===== LEFT PANEL ===== */}
        <div className="col-span-3 space-y-4">
 
          {/* PLAYBACK CONTROLS */}
          <div className="bg-white/5 backdrop-blur-xl p-4 rounded-2xl border border-white/10">
            <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-4">
              Playback
            </h2>
 
            <div className="flex gap-2 flex-wrap">
              <button onClick={() => { setStep(0); setPlaying(false); }} className="btn" title="Reset">
                <RotateCcw size={14} /> Reset
              </button>
              <button onClick={() => { setStep(1); setPlaying(false); }} className="btn-blue">
                <ArrowRight size={14} /> Row
              </button>
              <button onClick={() => { setStep(2); setPlaying(false); }} className="btn-green">
                <ArrowDown size={14} /> Col
              </button>
              <button onClick={() => setPlaying(!playing)} className="btn-purple">
                {playing ? <><Pause size={14} /> Pause</> : <><Play size={14} /> Play</>}
              </button>
            </div>
 
            <div className="mt-5">
              <div className="flex justify-between text-xs text-gray-400 mb-2">
                <span>Animation speed</span>
                <span className="text-white">{speed}ms</span>
              </div>
              <input
                type="range"
                min="300"
                max="1500"
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                className="w-full accent-purple-500"
              />
              <div className="flex justify-between text-[10px] text-gray-600 mt-1">
                <span>Fast</span>
                <span>Slow</span>
              </div>
            </div>
          </div>
 
          {/* PARAMETERS */}
          <div className="bg-white/5 backdrop-blur-xl p-4 rounded-2xl border border-white/10">
            <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-4">
              Parameters
            </h2>
 
            <div className="space-y-3">
              <div>
                <label className="text-xs text-gray-400 block mb-1">p — grid size (perfect square)</label>
                <input
                  type="number"
                  value={p}
                  min={4}
                  max={64}
                  onChange={(e) => handlePChange(e.target.value)}
                  className="w-full bg-white/10 border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-purple-500/50"
                />
              </div>
              <div>
                <label className="text-xs text-gray-400 block mb-1">q — shift amount (1 to p−1)</label>
                <input
                  type="number"
                  value={q}
                  min={1}
                  max={p - 1}
                  onChange={(e) => handleQChange(e.target.value)}
                  className="w-full bg-white/10 border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-purple-500/50"
                />
              </div>
              {error && (
                <p className="text-red-400 text-xs mt-1">{error}</p>
              )}
            </div>
          </div>
 
          {/* COMPLEXITY STATS */}
          <div className="bg-white/5 backdrop-blur-xl p-4 rounded-2xl border border-white/10">
            <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-4">
              Complexity
            </h2>
 
            <div className="space-y-2">
              <motion.div
                layout
                className="p-3 rounded-xl text-sm bg-blue-500/10 border border-blue-500/20"
              >
                <div className="text-xs text-blue-400/70 mb-0.5">Row shift steps</div>
                <div className="text-blue-300 font-semibold text-lg">{rowShiftAmt}</div>
              </motion.div>
 
              <motion.div
                layout
                className="p-3 rounded-xl text-sm bg-green-500/10 border border-green-500/20"
              >
                <div className="text-xs text-green-400/70 mb-0.5">Column shift steps</div>
                <div className="text-green-300 font-semibold text-lg">{colShiftAmt}</div>
              </motion.div>
 
              <motion.div
                layout
                className="p-3 rounded-xl text-sm bg-gradient-to-r from-blue-500/20 to-green-500/20 border border-white/10"
              >
                <div className="text-xs text-gray-400 mb-0.5">Total mesh steps</div>
                <div className="text-white font-semibold text-lg">{rowShiftAmt + colShiftAmt}</div>
              </motion.div>
            </div>
          </div>
        </div>
 
        {/* ===== CENTER MESH ===== */}
        <div className="col-span-6 flex flex-col items-center">
 
          {/* STEP BADGE */}
          <motion.div
            key={step}
            initial={{ opacity: 0, y: -8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.25 }}
            className={`mb-6 px-5 py-2 rounded-full text-sm font-medium ${stepBadgeColors[step]}`}
          >
            {stepLabels[step]}
          </motion.div>
 
          {/* GRID */}
          <div
            className="grid gap-2.5"
            style={{ gridTemplateColumns: `repeat(${size}, 68px)` }}
          >
            <AnimatePresence mode="wait">
              {getData().map((val, idx) => {
                const row = Math.floor(idx / size);
                const col = idx % size;
 
                return (
                  <motion.div
                    key={`${step}-${idx}`}
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.7 }}
                    transition={{ duration: 0.3, delay: idx * 0.008 }}
                    className={`
                      w-[68px] h-[68px] rounded-2xl flex flex-col items-center justify-center
                      border transition-all duration-300 cursor-default
                      ${step === 0
                        ? "bg-white/5 border-white/10 hover:border-white/30"
                        : step === 1
                        ? "bg-blue-500/10 border-blue-500/30 hover:border-blue-500/60"
                        : "bg-green-500/10 border-green-500/30 hover:border-green-500/60"
                      }
                    `}
                  >
                    <div className={`font-semibold text-base ${
                      step === 1 ? "text-blue-200" : step === 2 ? "text-green-200" : "text-white"
                    }`}>
                      {val}
                    </div>
                    <div className="text-[9px] text-gray-500 mt-0.5">
                      ({row},{col})
                    </div>
                    {step === 1 && (
                      <ArrowRight className="text-blue-400 mt-0.5" size={10} />
                    )}
                    {step === 2 && (
                      <ArrowDown className="text-green-400 mt-0.5" size={10} />
                    )}
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
 
          {/* STEP DOTS */}
          <div className="flex gap-2 mt-8">
            {[0, 1, 2].map((s) => (
              <button
                key={s}
                onClick={() => { setStep(s); setPlaying(false); }}
                className={`w-2 h-2 rounded-full transition-all duration-200 ${
                  step === s
                    ? s === 0 ? "bg-white w-6" : s === 1 ? "bg-blue-400 w-6" : "bg-green-400 w-6"
                    : "bg-white/20"
                }`}
              />
            ))}
          </div>
        </div>
 
        {/* ===== RIGHT PANEL ===== */}
        <div className="col-span-3 space-y-4">
 
          {/* EXECUTION LOG */}
          <div className="bg-white/5 backdrop-blur-xl p-4 rounded-2xl border border-white/10">
            <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-4">
              Execution log
            </h2>
 
            <div className="space-y-2">
              <LogItem text={`Mesh initialized (p=${p})`} />
              <LogItem text={`Shift parameter q=${q}`} />
              <LogItem text={`Grid size: ${size}×${size}`} />
 
              <div className="border-t border-white/5 my-3" />
 
              <AnimatePresence>
                {step >= 1 && (
                  <LogItem
                    key="row"
                    text={`Row shift ×${rowShiftAmt} applied`}
                    color="blue"
                    icon="→"
                  />
                )}
                {step >= 2 && (
                  <LogItem
                    key="col"
                    text={`Column shift ×${colShiftAmt} applied`}
                    color="green"
                    icon="↓"
                  />
                )}
                {step === 2 && (
                  <LogItem
                    key="done"
                    text="Full shift complete"
                    color="purple"
                    icon="✓"
                  />
                )}
              </AnimatePresence>
            </div>
          </div>
 
          {/* GRID INFO */}
          <div className="bg-white/5 backdrop-blur-xl p-4 rounded-2xl border border-white/10">
            <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-4">
              Grid info
            </h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-400">Nodes</span>
                <span className="text-white font-medium">{p}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Dimensions</span>
                <span className="text-white font-medium">{size}×{size}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Row shift</span>
                <span className="text-blue-300 font-medium">{rowShiftAmt} positions</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Col shift</span>
                <span className="text-green-300 font-medium">{colShiftAmt} positions</span>
              </div>
            </div>
          </div>
        </div>
 
      </div>
    </div>
  );
}
 
/* ========== SUB-COMPONENTS ========== */
 
function LogItem({ text, color, icon }) {
  const colorMap = {
    blue: "text-blue-300",
    green: "text-green-300",
    purple: "text-purple-300",
  };
  const dotMap = {
    blue: "bg-blue-400",
    green: "bg-green-400",
    purple: "bg-purple-400",
  };
 
  return (
    <motion.div
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -8 }}
      transition={{ duration: 0.2 }}
      className={`flex items-start gap-2 p-2 bg-white/5 rounded-lg text-xs ${
        colorMap[color] || "text-gray-300"
      }`}
    >
      <span className={`mt-0.5 w-1.5 h-1.5 rounded-full flex-shrink-0 ${
        dotMap[color] || "bg-gray-500"
      }`} />
      <span>{icon && <span className="mr-1">{icon}</span>}{text}</span>
    </motion.div>
  );
}