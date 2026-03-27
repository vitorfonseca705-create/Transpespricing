const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

const T_RED = '#E03A3E';
const T_BLUE = '#2A62B8';
const T_DARK_BLUE = '#1E4A8B';
const T_LIGHT_BLUE = '#F0F5FA';
const T_HOVER_BLUE = '#E1EBF5';
const T_BORDER_BLUE = '#C2D6ED';

// Replace colors globally
content = content.replace(/#0061A4/g, T_BLUE);
content = content.replace(/#004A7D/g, T_DARK_BLUE);
content = content.replace(/#F0F7FF/g, T_LIGHT_BLUE);
content = content.replace(/#E6F0FF/g, T_HOVER_BLUE);
content = content.replace(/#CCE3FF/g, T_BORDER_BLUE);

// Specific button replacements to use Red
content = content.replace(
  `bg-[${T_BLUE}] text-white text-xs font-bold px-8 py-3 rounded-full shadow-xl shadow-[${T_BLUE}]/20 hover:bg-[${T_DARK_BLUE}]`,
  `bg-[${T_RED}] text-white text-xs font-bold px-8 py-3 rounded-full shadow-xl shadow-[${T_RED}]/20 hover:bg-[#C82A2E]`
);

content = content.replace(
  `bg-[${T_BLUE}] text-white font-bold py-4 rounded-2xl hover:bg-[${T_DARK_BLUE}]`,
  `bg-[${T_RED}] text-white font-bold py-4 rounded-2xl hover:bg-[#C82A2E]`
);

// Sidebar logo icon to Red
content = content.replace(
  `<div className="bg-[${T_BLUE}] p-3 rounded-2xl shadow-lg shadow-[${T_BLUE}]/20">`,
  `<div className="bg-[${T_RED}] p-3 rounded-2xl shadow-lg shadow-[${T_RED}]/20">`
);

// Update Header to include Transpes logo styling
content = content.replace(
  `<h1 className="text-3xl font-black text-[#1A1C1E] tracking-tight">Simulador de Fretes</h1>`,
  `<h1 className="text-3xl font-black tracking-tight flex items-center"><span className="text-[${T_RED}]">trans</span><span className="text-[${T_BLUE}]">pes</span><span className="text-[#1A1C1E] ml-3 font-medium text-2xl">| Simulador</span></h1>`
);

fs.writeFileSync('src/App.tsx', content);
console.log('Colors replaced successfully!');
