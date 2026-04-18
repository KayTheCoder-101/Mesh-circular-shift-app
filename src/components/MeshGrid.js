import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Pause, RotateCcw, ArrowRight, ArrowDown } from "lucide-react";
import { fullShift } from "../utils/shiftLogic";

function isPerfectSquare(n) {
  return Number.isInteger(Math.sqrt(n));
}

export default function MeshGrid({ p, q, setP, setQ }) {
  // ✅ ALL HOOKS FIRST
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(900);
  const [error, setError] = useState("");

  const isValid = isPerfectSquare(p);
  const size = isValid ? Math.sqrt(p) : 0;

  const { initial, afterRow, final } = isValid
    ? fullShift(p, q)
    : { initial: [], afterRow: [], final: [] };

  // 🎬 Auto-play
  useEffect(() => {
    if (!playing) return;

    const timer = setTimeout(() => {
      setStep((prev) => (prev >= 2 ? 0 : prev + 1));
    }, speed);

    return () => clearTimeout(timer);
  }, [step, playing, speed]);

  // 🔄 Reset on param change
  useEffect(() => {
    setStep(0);
    setPlaying(false);
  }, [p, q]);

  // ❗ Validation AFTER hooks
  if (!isValid) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0B0F19]">
        <div className="text-red-400 text-lg">
          p must be a perfect square
        </div>
      </div>
    );
  }

  const getData = () =>
    step === 0 ? initial : step === 1 ? afterRow : final;

  const stepLabels = [
    "Initial State",
    "Row Shift",
    "Column Shift (Final)"
  ];

  const rowShiftAmt = q % size;
  const colShiftAmt = Math.floor(q / size);

  // 🎯 Handlers
  const handlePChange = (val) => {
    const num = Number(val);
    if (num < 4 || num > 64) {
      setError("p must be 4–64");
      return;
    }
    if (!isPerfectSquare(num)) {
      setError("p must be perfect square");
      return;
    }
    setError("");
    setP(num);
  };

  const handleQChange = (val) => {
    const num = Number(val);
    if (num < 1 || num >= p) {
      setError(`q must be 1–${p - 1}`);
      return;
    }
    setError("");
    setQ(num);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0B0F19] to-[#05070F] p-6 text-white">

      {/* 🌟 MAIN CONTAINER */}
      <div className="w-full max-w-[1300px] bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl shadow-2xl p-6">

        {/* HEADER */}
        <div className="text-center mb-6">
          <h1 className="text-3xl font-semibold">
            ⚡ Mesh Circular Shift Visualizer
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            Interactive 2D mesh communication simulation
          </p>
        </div>

        {/* 🧱 GRID LAYOUT */}
        <div className="grid grid-cols-12 gap-6">

          {/* LEFT PANEL */}
          <div className="col-span-12 md:col-span-3 space-y-5">

            {/* CONTROLS */}
            <Card title="Playback">
              <div className="flex flex-wrap gap-2">
                <Button onClick={() => { setStep(0); setPlaying(false); }}>
                  <RotateCcw size={14}/> Reset
                </Button>

                <Button blue onClick={() => { setStep(1); setPlaying(false); }}>
                  <ArrowRight size={14}/> Row
                </Button>

                <Button green onClick={() => { setStep(2); setPlaying(false); }}>
                  <ArrowDown size={14}/> Col
                </Button>

                <Button purple onClick={() => setPlaying(!playing)}>
                  {playing ? <><Pause size={14}/> Pause</> : <><Play size={14}/> Play</>}
                </Button>
              </div>

              <div className="mt-4">
                <input
                  type="range"
                  min="300"
                  max="1500"
                  value={speed}
                  onChange={(e) => setSpeed(Number(e.target.value))}
                  className="w-full accent-purple-500"
                />
              </div>
            </Card>

            {/* PARAMETERS */}
            <Card title="Parameters">
              <input
                type="number"
                value={p}
                onChange={(e) => handlePChange(e.target.value)}
                className="input"
              />
              <input
                type="number"
                value={q}
                onChange={(e) => handleQChange(e.target.value)}
                className="input mt-2"
              />
              {error && <p className="text-red-400 text-xs">{error}</p>}
            </Card>

            {/* COMPLEXITY */}
            <Card title="Complexity">
              <Stat label="Row Steps" value={rowShiftAmt} color="blue"/>
              <Stat label="Column Steps" value={colShiftAmt} color="green"/>
              <Stat label="Total" value={rowShiftAmt + colShiftAmt}/>
            </Card>

          </div>

          {/* CENTER MESH */}
          <div className="col-span-12 md:col-span-6 flex flex-col items-center justify-center">

            {/* STEP BADGE */}
            <motion.div
              key={step}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4 px-4 py-2 rounded-full bg-white/10"
            >
              {stepLabels[step]}
            </motion.div>

            {/* GRID */}
            <div
              className="grid gap-3"
              style={{ gridTemplateColumns: `repeat(${size}, 70px)` }}
            >
              <AnimatePresence mode="wait">
                {getData().map((val, idx) => {
                  const row = Math.floor(idx / size);
                  const col = idx % size;

                  return (
                    <motion.div
                      key={`${step}-${idx}`}
                      initial={{ scale: 0.7, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.7, opacity: 0 }}
                      className={`
                        w-[70px] h-[70px] rounded-2xl flex flex-col items-center justify-center
                        border transition-all duration-300
                        ${step === 1 ? "bg-blue-500/10 border-blue-400/40" :
                          step === 2 ? "bg-green-500/10 border-green-400/40" :
                          "bg-white/5 border-white/10"}
                      `}
                    >
                      <div className="font-bold">{val}</div>
                      <div className="text-[10px] text-gray-400">
                        ({row},{col})
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>

          </div>

          {/* RIGHT PANEL */}
          <div className="col-span-12 md:col-span-3 space-y-5">

            <Card title="Execution Log">
              <Log text={`Grid initialized (${p})`} />
              <Log text={`Shift q=${q}`} />

              {step >= 1 && <Log text="Row shift applied" color="blue"/>}
              {step >= 2 && <Log text="Column shift applied" color="green"/>}
            </Card>

          </div>

        </div>
      </div>
    </div>
  );
}

/* COMPONENTS */

function Card({ title, children }) {
  return (
    <div className="bg-white/5 p-4 rounded-2xl border border-white/10">
      <h2 className="text-xs text-gray-400 mb-3 uppercase">{title}</h2>
      {children}
    </div>
  );
}

function Button({ children, blue, green, purple, ...props }) {
  const color =
    blue ? "bg-blue-500/30 text-blue-300" :
    green ? "bg-green-500/30 text-green-300" :
    purple ? "bg-purple-500/30 text-purple-300" :
    "bg-white/10 text-white";

  return (
    <button
      {...props}
      className={`px-3 py-2 rounded-xl text-sm flex items-center gap-1 hover:scale-105 transition ${color}`}
    >
      {children}
    </button>
  );
}

function Stat({ label, value, color }) {
  const colorClass =
    color === "blue" ? "text-blue-300" :
    color === "green" ? "text-green-300" :
    "text-white";

  return (
    <div className="flex justify-between text-sm">
      <span className="text-gray-400">{label}</span>
      <span className={colorClass}>{value}</span>
    </div>
  );
}

function Log({ text, color }) {
  return (
    <div className={`text-xs p-2 rounded bg-white/5 ${
      color === "blue" ? "text-blue-300" :
      color === "green" ? "text-green-300" :
      "text-gray-300"
    }`}>
      {text}
    </div>
  );
}