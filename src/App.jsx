import React, { useState } from 'react';
export default function App() {
  const [count, setCount] = useState(0);
  return (
    <div className="min-h-screen bg-[#0A0A0C] text-white flex flex-col items-center justify-center p-6">
      <h1 className="text-3xl font-black">Tap<span className="text-[#C6FF00]">Drop</span></h1>
      <button onClick={() => setCount((c) => c + 1)} className="mt-4 px-4 py-2 rounded-xl bg-[#C6FF00] text-zinc-950 font-black text-xs">
        Ready ({count})
      </button>
    </div>
  );
}
