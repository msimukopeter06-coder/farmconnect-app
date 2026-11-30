const fs=require("fs"),path=require("path");
/* Usage: npm i lucide-static, then node build-icons.js [path/to/lucide-static/icons/] */
const dir=process.argv[2]||"node_modules/lucide-static/icons/";
const want=["house","cloud-sun","shopping-cart","land-plot","truck","sprout","info","wheat","phone","message-circle","map-pin","map","triangle-alert","cloud-rain","bug","user-plus","user-round","log-in","log-out","trash-2","ruler","globe","package","calendar","radio","arrow-right","circle-check","paw-print","egg","carrot","apple","flower-2","car","book-open","images"];
const miss=want.filter(n=>!fs.existsSync(dir+n+".svg"));
if(miss.length){console.error("MISSING",miss);process.exit(1)}
let out="/* FarmConnect Zambia: icon set. Icons are from Lucide (https://lucide.dev, ISC licence).\n   Generated file. Use ic(\"name\") in JS, or <i class=\"ic\" data-ic=\"name\"></i> in HTML. */\nconst ICONS={\n";
out+=want.map(n=>{const s=fs.readFileSync(dir+n+".svg","utf8");
 const inner=s.replace(/^[\s\S]*?<svg[^>]*>/,"").replace(/<\/svg>\s*$/,"").replace(/\s*\n\s*/g,"").replace(/\s*\/>/g,"/>").replace(/"/g,"'");
 return JSON.stringify(n)+":\""+inner+"\""}).join(",\n");
out+="\n};\n";
out+=`function icoSvg(n){return '<svg class="ic" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+(ICONS[n]||"")+'</svg>'}
function ic(n){const s=document.createElement("span");s.className="ico";s.innerHTML=icoSvg(n);return s}
function paintIcons(root){(root||document).querySelectorAll("i[data-ic]").forEach(i=>{const s=document.createElement("span");s.className="ico";s.innerHTML=icoSvg(i.dataset.ic);i.replaceWith(s)})}
`;
fs.writeFileSync(path.join(__dirname,"..","components","js","icons.js"),out);
console.log("icons:",want.length,"bytes:",out.length);
