import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
process.env.LOCAL_DEMO = "1";
const { default: handler } = await import("./api/loop.js");
createServer(async (req, res) => {
  try {
    const path = new URL(req.url, "http://localhost").pathname;
    if (path === "/api/loop") {
      if (req.method === "POST") {
        let data = "";
        for await (const b of req) data += b;
        req.body = JSON.parse(data);
      }
      return handler(req, res);
    }
    if (!/^\/[\w./-]*$/.test(path) || path.includes("..")) throw Error();
    const file = path === "/" ? "/index.html" : path;
    res.setHeader(
      "Content-Type",
      {
        html: "text/html",
        js: "text/javascript",
        css: "text/css",
        webp: "image/webp",
        woff2: "font/woff2",
        svg: "image/svg+xml",
      }[file.split(".").pop()] || "text/plain",
    );
    res.end(await readFile("public" + file));
  } catch {
    res.writeHead(404);
    res.end();
  }
}).listen(4173, "127.0.0.1", () => console.log("http://127.0.0.1:4173"));
