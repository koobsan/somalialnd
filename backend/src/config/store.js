import fs from 'node:fs';
import path from 'node:path';
const DATA_DIR = path.resolve('data');
fs.mkdirSync(DATA_DIR, { recursive: true });
function fileFor(collection){ return path.join(DATA_DIR, `${collection}.json`); }
export function readCollection(collection){
  const file=fileFor(collection);
  if(!fs.existsSync(file)) fs.writeFileSync(file,'[]','utf8');
  try { return JSON.parse(fs.readFileSync(file,'utf8')); } catch { return []; }
}
export function writeCollection(collection, rows){ fs.writeFileSync(fileFor(collection), JSON.stringify(rows,null,2),'utf8'); }
