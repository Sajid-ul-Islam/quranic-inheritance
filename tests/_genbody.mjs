import { readFileSync, writeFileSync } from "node:fs";
let u = readFileSync("index.html", "utf8");
const script = /<script>([\s\S]*)<\/script>/.exec(u);
if (!script) throw new Error("no script");
let body = script[1];
body = body.replace(/\r\r/g, "\r\n").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
while (body.endsWith("\n")) body = body.slice(0, -1);
const marker = "return calculateFaraid;";
let off = -1, anchor = false;
for (let i = body.length - 1; i >= 0; i--) {
  if (i + marker.length <= body.length && body.slice(i, i + marker.length) === marker) { anchor = true; off = i; break; }
}
console.log("anchor", anchor, "at", off);
if (anchor) {
  const incl = body.slice(0, off + marker.length);
  off = incl.lastIndexOf("}");
  if (off < 0) throw new Error("no brace after anchor");
  body = incl.slice(0, off + 1).trimStart();
  body = body.replace(/^[ \t]+/gm, "");
  while (body.startsWith("\n")) body = body.slice(1);
  const fnStart = body.indexOf("function calculateFaraid(");
  if (fnStart < 0) throw new Error("no fn start");
  body = body.slice(fnStart);
  console.log("post anchor len", body.length);
} else {
  let b = -1;
  for (let i = 0; i < body.length; i++) {
    if (body.length - i >= 29 && body.slice(i, i + 29) === "function calculateFaraid(") { b = i; break; }
  }
  console.log("fnStart", b);
  if (b < 0) throw new Error("no fn start");
  off = body.lastIndexOf("}");
  if (off < 0) throw new Error("no closing brace");
  body = body.slice(b, off + 1).trim();
  console.log("pre anchor len", body.length);
}
console.log(body.startsWith("function calculateFaraid("), body.endsWith("}"));
writeFileSync("tests/_body.mjs", `export const body = ${JSON.stringify(body)};\n`, "utf8");
