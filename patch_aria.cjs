const fs = require('fs');
const content = fs.readFileSync('App.tsx', 'utf-8');
const oldStr = '<span className="absolute bottom-2 right-2 text-xs text-slate-400 pointer-events-none bg-white/80 dark:bg-slate-900/80 px-1 rounded">';
const newStr = '<span className="absolute bottom-2 right-2 text-xs text-slate-400 pointer-events-none bg-white/80 dark:bg-slate-900/80 px-1 rounded" aria-hidden="true">';
fs.writeFileSync('App.tsx', content.replace(oldStr, newStr));
