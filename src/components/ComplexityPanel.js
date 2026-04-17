import React from "react";

function ComplexityPanel({ p, q }) {
  const sqrtP = Math.sqrt(p);

  const rowShift = q % sqrtP;
  const colShift = Math.floor(q / sqrtP);

  return (
    <div>
      <h2>Complexity</h2>
      <p>Row Shift: {rowShift}</p>
      <p>Column Shift: {colShift}</p>
      <p>Total Mesh Steps: {rowShift + colShift}</p>
    </div>
  );
}

export default ComplexityPanel;