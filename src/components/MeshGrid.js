import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Play, Pause, RotateCcw, ArrowRight, ArrowDown
} from "lucide-react";
import { fullShift } from "../utils/shiftLogic";

function isPerfectSquare(n) {
  return Number.isInteger(Math.sqrt(n));
}

export default function MeshGrid({ p, q, setP, setQ }) {

  // 🔥 ALL HOOKS FIRST
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(900);
  const [error, setError] = useState("");

  const isValid = isPerfectSquare(p);
  const size = isValid ? Math.sqrt(p) : 0;

  const { initial, afterRow, final } = isValid
    ? fullShift(p, q)
    : { initial: [], afterRow: [], final: [] };

  // 🎬 Auto play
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

  // ❗ VALIDATION AFTER HOOKS
  if (!isValid) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0B0F19]">
        <div className="text-red-400 text-lg">
          p must be a perfect square
        </div>
      </div>
    );
  }

  const getData = () => {
    if (step === 0) return initial;
    if (step === 1) return afterRow;
    return final;
  };

  const rowShiftAmt = q % size;
  const colShiftAmt = Math.floor(q / size);

  // 🎯 INPUT HANDLERS
  const handlePChange = (val) => {
    const num = Number(val);

    if (num < 4 || num > 64) {
      setError("p must be 4–64");
      return;
    }

    if (!isPerfectSquare(num)) {
      setError("must be perfect square (4,9,16...)");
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
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0B0F19] to-black text-white p-6">

      {/* 🌟 MAIN CONTAINER */}
      <div className="w-full max-w-[1300px] bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 shadow-2xl">

        {/* HEADER */}
        <div className="text-center mb-6">
          <h1 className="text-3xl font-semibold">
            ⚡ Mesh Shift Visualizer
          </h1>
          <p className="text-gray-400 text-sm">
            True movement animation (Framer Motion layout)
          </p>
        </div>

        {/* GRID LAYOUT */}
        <div className="grid grid-cols-12 gap-6">

          {/* LEFT PANEL */}
          <div className="col-span-12 md:col-span-3 space-y-4">

            {/* CONTROLS */}
            <Card title="Controls">

              <div className="flex flex-wrap gap-2">
                <Btn onClick={() => { setStep(0); setPlaying(false); }}>
                  <RotateCcw size={14}/> Reset
                </Btn>

                <Btn blue onClick={() => { setStep(1); setPlaying(false); }}>
                  <ArrowRight size={14}/> Row
                </Btn>

                <Btn green onClick={() => { setStep(2); setPlaying(false); }}>
                  <ArrowDown size={14}/> Col
                </Btn>

                <Btn purple onClick={() => setPlaying(!playing)}>
                  {playing ? <><Pause size={14}/> Pause</> : <><Play size={14}/> Play</>}
                </Btn>
              </div>

              {/* SPEED */}
              <input
                type="range"
                min="300"
                max="1500"
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                className="w-full mt-4 accent-purple-500"
              />
            </Card>

            {/* PARAMETERS */}
            <Card title="Parameters">

              <label className="text-xs text-gray-400">p (grid size)</label>
              <input
                type="number"
                value={p}
                onChange={(e) => handlePChange(e.target.value)}
                className="input"
              />

              <label className="text-xs text-gray-400 mt-2 block">q (shift)</label>
              <input
                type="number"
                value={q}
                onChange={(e) => handleQChange(e.target.value)}
                className="input"
              />

              {error && <p className="text-red-400 text-xs mt-1">{error}</p>}
            </Card>

            {/* COMPLEXITY */}
            <Card title="Complexity">
              <Stat label="Row" value={rowShiftAmt} blue />
              <Stat label="Column" value={colShiftAmt} green />
              <Stat label="Total" value={rowShiftAmt + colShiftAmt} />
            </Card>

          </div>

          {/* CENTER GRID */}
          <div className="col-span-12 md:col-span-6 flex justify-center items-center">

            <div
              className="grid gap-3"
              style={{
                gridTemplateColumns: `repeat(${size}, 70px)`
              }}
            >
              {getData().map((val) => (
                <motion.div
                  key={val}
                  layout   // 🔥 THIS ENABLES MOVEMENT
                  transition={{
                    type: "spring",
                    stiffness: 300,
                    damping: 25
                  }}
                  className={`
                    w-[70px] h-[70px] rounded-2xl flex flex-col items-center justify-center
                    border font-semibold
                    ${step === 1 ? "bg-blue-500/10 border-blue-400/40"
                      : step === 2 ? "bg-green-500/10 border-green-400/40"
                      : "bg-white/5 border-white/10"}
                  `}
                >
                  {val}

                  {step === 1 && <ArrowRight size={12} className="text-blue-400 mt-1"/>}
                  {step === 2 && <ArrowDown size={12} className="text-green-400 mt-1"/>}
                </motion.div>
              ))}
            </div>

          </div>

          {/* RIGHT PANEL */}
          <div className="col-span-12 md:col-span-3 space-y-4">

            <Card title="Logs">
              <Log text={`Grid ${size}×${size}`} />
              <Log text={`q = ${q}`} />
              {step >= 1 && <Log text="Row shift applied" blue />}
              {step >= 2 && <Log text="Column shift applied" green />}
            </Card>

          </div>

        </div>
      </div>
    </div>
  );
}

/* UI COMPONENTS */

function Card({ title, children }) {
  return (
    <div className="bg-white/5 p-4 rounded-2xl border border-white/10">
      <h2 className="text-xs text-gray-400 mb-3 uppercase">{title}</h2>
      {children}
    </div>
  );
}

function Btn({ children, blue, green, purple, ...props }) {
  const color =
    blue ? "bg-blue-500/30 text-blue-300" :
    green ? "bg-green-500/30 text-green-300" :
    purple ? "bg-purple-500/30 text-purple-300" :
    "bg-white/10 text-white";

  return (
    <button
      {...props}
      className={`px-3 py-2 rounded-xl flex gap-1 items-center hover:scale-105 transition ${color}`}
    >
      {children}
    </button>
  );
}

function Stat({ label, value, blue, green }) {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-gray-400">{label}</span>
      <span className={
        blue ? "text-blue-300" :
        green ? "text-green-300" :
        "text-white"
      }>
        {value}
      </span>
    </div>
  );
}

function Log({ text, blue, green }) {
  return (
    <div className={`text-xs p-2 rounded bg-white/5 ${
      blue ? "text-blue-300" :
      green ? "text-green-300" :
      "text-gray-300"
    }`}>
      {text}
    </div>
  );
}