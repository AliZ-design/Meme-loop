import { get, put, head, BlobNotFoundError } from "@vercel/blob";
import { createHash, randomUUID } from "node:crypto";
import { seed, apply, view } from "../public/game.js";

const path = "loop-v1.json",
  privateRead = { access: "private", useCache: false };
const local = process.env.LOCAL_DEMO === "1";
let memory = seed();
const images = new Map();
async function read(forUpdate) {
  if (local) return { state: structuredClone(memory), tag: memory };
  // Read the canonical write validator before reading uncached content.
  // A write between these calls invalidates the validator and forces a retry.
  let version;
  if (forUpdate) {
    try {
      version = (await head(path)).etag;
    } catch (e) {
      if (!(e instanceof BlobNotFoundError)) throw e;
    }
  }
  const r = await get(path, privateRead);
  return r
    ? { state: await new Response(r.stream).json(), tag: version }
    : { state: seed() };
}
async function write(state, tag) {
  if (local) {
    if (memory !== tag) return false;
    memory = state;
    return true;
  }
  try {
    await put(path, JSON.stringify(state), {
      access: "private",
      addRandomSuffix: false,
      contentType: "application/json",
      allowOverwrite: !!tag,
      ifMatch: tag,
    });
    return true;
  } catch (e) {
    console.warn("write conflict", e.name, e.message, !!tag);
    if (
      e.name.includes("Precondition") ||
      /already exists|precondition/i.test(e.message)
    )
      return false;
    throw e;
  }
}
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  const send = (s, data) => {
    res.statusCode = s;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify(data));
  };
  try {
    const img = new URL(req.url, "https://localhost").searchParams.get("img");
    if (req.method === "GET" && img && /^img-[0-9a-f-]{36}\.webp$/.test(img)) {
      const bytes = local
        ? images.get(img)
        : (await get(img, { access: "private" }))?.stream;
      if (!bytes) return send(404, {});
      res.setHeader("Content-Type", "image/webp");
      return res.end(Buffer.from(await new Response(bytes).arrayBuffer()));
    }
    if (!["GET", "POST"].includes(req.method)) return send(405, {});
    const key = req.headers["x-loop"];
    if (!/^[a-zA-Z0-9-]{32,80}$/.test(key || ""))
      return send(400, { error: "شناسه‌ی ناشناس نامعتبره." });
    const me = createHash("sha256").update(key).digest("hex").slice(0, 20);
    let action = req.body;
    if (
      req.method === "POST" &&
      (!action ||
        typeof action !== "object" ||
        !req.headers["content-type"]?.startsWith("application/json"))
    )
      return send(400, {});
    let bytes,
      uploaded = false;
    if (action?.type === "add") {
      if (action.upload) {
        if (typeof action.upload !== "string" || action.upload.length > 620000)
          return send(413, { error: "حجم تصویر زیاده." });
        bytes = Buffer.from(action.upload, "base64");
        if (
          bytes.toString("ascii", 0, 4) !== "RIFF" ||
          bytes.toString("ascii", 8, 12) !== "WEBP"
        )
          return send(400, { error: "تصویر معتبر نیست." });
        action.pic = "img-" + randomUUID() + ".webp";
      } else if (typeof action.pic !== "number")
        return send(400, { error: "تصویر لازمه." });
    }
    for (let i = 0; i < 4; i++) {
      const { state, tag } = await read(req.method === "POST");
      if (req.method === "GET") return send(200, view(state, me));
      const error = apply(state, me, action);
      if (error) return send(409, { ...view(state, me), error });
      if (bytes && !uploaded) {
        if (local) images.set(action.pic, bytes);
        else
          await put(action.pic, bytes, {
            access: "private",
            addRandomSuffix: false,
            contentType: "image/webp",
          });
        uploaded = true;
      }
      if (await write(state, tag)) return send(200, view(state, me));
    }
    send(409, { error: "دوباره تلاش کن." });
  } catch (e) {
    console.error(e.name, e.message);
    send(503, { error: "اتصال به زنجیره برقرار نشد." });
  }
}
