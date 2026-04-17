import React, { useState } from "react";
import MeshGrid from "./components/MeshGrid";
 
function App() {
  const [p, setP] = useState(16);
  const [q, setQ] = useState(5);
 
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0B0F19] to-[#05070F]">
      <MeshGrid p={p} q={q} setP={setP} setQ={setQ} />
    </div>
  );
}
 
export default App;