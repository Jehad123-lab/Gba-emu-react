import fs from 'fs';

let code = fs.readFileSync('src/emulator/video/software.js', 'utf8');
code = code.replace(/return addr = (.*?);/g, 'var addr = $1;\n\t\t\t\treturn addr;');
fs.writeFileSync('src/emulator/video/software.js', code);

console.log("fixed software.js");
