import React, { useState } from "react";

function isPerfectSquare(n) {
  return Number.isInteger(Math.sqrt(n));
}

function ControlPanel({ p, q, setP, setQ }) {
  const [error, setError] = useState("");

  const handlePChange = (value) => {
    const num = Number(value);

    if (num < 4 || num > 64) {
      setError("p must be between 4 and 64");
      return;
    }

    if (!isPerfectSquare(num)) {
      setError("p must be a perfect square (4, 9, 16, 25...)");
      return;
    }

    setError("");
    setP(num);
  };

  const handleQChange = (value) => {
    const num = Number(value);

    if (num < 1 || num >= p) {
      setError("q must be between 1 and p-1");
      return;
    }

    setError("");
    setQ(num);
  };

  return (
    <div>
      <h2>Controls</h2>

      <label>
        p:
        <input
          type="number"
          value={p}
          onChange={(e) => handlePChange(e.target.value)}
        />
      </label>

      <label style={{ marginLeft: "20px" }}>
        q:
        <input
          type="number"
          value={q}
          onChange={(e) => handleQChange(e.target.value)}
        />
      </label>

      {error && <p style={{ color: "red" }}>{error}</p>}
    </div>
  );
}

export default ControlPanel;