import { readFile, writeFile, mkdir } from "node:fs/promises";
const base = new URL("./", import.meta.url);
const get = (file, mode) => readFile(new URL(file, base), mode);
const files = {
  "experience.html":"text/html",
  "experience.css":"text/css",
  "experience.js":"text/javascript",
  "experience-data.json":"application/json",
  "fast-cast-qr.png":"image/png",
  "fast-cast-logo.png":"image/png",
  "fast-cast-icon.png":"image/png",
  "index.html": "text/html",
  "studio.js": "text/javascript",
  "interview-example.js": "text/javascript",
  "hero.js": "text/javascript",
  "studio.css": "text/css",
  "onboarding.js": "text/javascript",
  "onboarding.css": "text/css",
  "hero.css": "text/css",
  "PretendardVariable.woff2": "font/woff2",
  "local-agent.zip": "application/zip",
  "approved-marketing.json": "application/json",
  "approved-team.json": "application/json",
  "OFL-Pretendard.txt": "text/plain",
};
for (const name of ["import", "share", "apply", "choice", "portfolio"])
  files["tour/" + name + ".png"] = "image/png";
const assets = {};
for (const [path, type] of Object.entries(files)) {
  const binary = /font|zip|image/.test(type);
  const buf = await get("dist/" + path);
  assets["/" + path] = {
    type,
    binary,
    body: buf.toString(binary ? "base64" : "utf8"),
  };
}
const templates = await get("content.mjs", "utf8");
const code = (await get("worker.mjs", "utf8")).replace(
  'import { templates } from "./content.mjs";',
  templates,
);
const handler = `
export default {async fetch(request,env){
 const url=new URL(request.url);
 if(url.pathname.startsWith("/api/"))return api(request,env);
 if(!["GET","HEAD"].includes(request.method))return new Response("Method not allowed",{status:405});
 const a=assets[url.pathname==="/"?"/index.html":url.pathname];
 if(!a)return new Response("페이지를 찾을 수 없습니다.",{status:404});
 const headers={"Content-Type":a.type+(a.binary?"":"; charset=utf-8"),"X-Content-Type-Options":"nosniff","Referrer-Policy":"same-origin","Cache-Control":a.binary?"public, max-age=3600":"no-cache","Content-Security-Policy":"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; connect-src 'self'; base-uri 'none'; form-action 'self'"};
 if(a.type==="application/zip")headers["Content-Disposition"]='attachment; filename="Fast-Cast-local.zip"';
 return new Response(request.method==="HEAD"?null:a.binary?Uint8Array.from(atob(a.body),v=>v.charCodeAt(0)):a.body,{headers});
}};
`;
await mkdir(new URL("dist/server/", base), { recursive: true });
await writeFile(
  new URL("dist/server/index.js", base),
  code + "\nconst assets=" + JSON.stringify(assets) + ";\n" + handler,
);
