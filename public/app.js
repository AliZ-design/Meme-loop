import {
  avatars,
  seed,
  view,
  apply,
  boards,
  progress,
  names,
  weights,
} from "./game.js";
import { openMap } from "./map.js";
const $ = (s) => document.querySelector(s),
  modal = $("#modal");
const paths = {
  trophy:
    "M7 3h10v6a5 5 0 0 1-10 0zM7 5H3v2a5 5 0 0 0 5 5m9-7h4v2a5 5 0 0 1-5 5m-4 2v6m-5 1h10",
  help: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 2.8q-1 .4-1 2m0 3v.1",
  users:
    "M14 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M12 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M16 3.2a4 4 0 0 1 0 7.6m1 4.4a5 5 0 0 1 5 5",
  image:
    "M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2M3 17l5-5 4 4 4-5 5 6M15 7a1 1 0 1 0 2 0 1 1 0 1 0-2 0",
  map: "M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5",
  route:
    "M5 9a3 3 0 1 0 0-6 3 3 0 1 0 0 6m14 12a3 3 0 1 0 0-6 3 3 0 1 0 0 6M8 6h9a3 3 0 0 1 0 6H7a3 3 0 0 0 0 6h9",
  left: "m15 6-6 6 6 6",
  right: "m9 6 6 6-6 6",
  x: "M6 6l12 12m0-12L6 18",
  share:
    "M9 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0M21 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M21 19a3 3 0 1 1-6 0 3 3 0 1 1 6 0M9 11l6-4m-6 6 6 4",
  flag: "M5 21V4q4-2 7 0t7 0v10q-4 2-7 0t-7 0",
  arrow: "M20 12H4m7-7-7 7 7 7",
  plus: "M4 12h16M12 4v16",
  minus: "M4 12h16",
  upload: "M12 16V3m-5 5 5-5 5 5M4 15v5h16v-5",
  branch:
    "M6 3v12m0 0a3 3 0 1 1 0 6 3 3 0 1 1 0-6M18 9a3 3 0 1 1 0-6 3 3 0 1 1 0 6M6 15q12 0 12-6",
};
const icon = (k) =>
  `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[k]}"/></svg>`;
const ghost = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 21V11a9 9 0 0 1 18 0v10l-4-3-5 3-5-3Z"/><path fill="#241c35" d="M7 10h3v4H7zm7 0h3v4h-3z"/></svg>`;
const alien = `<svg class="mascot" viewBox="0 0 84 76" shape-rendering="crispEdges"><path fill="#a884ff" d="M15 9h6v6h-6zm6 6h6v6h-6zm42-6h6v6h-6zm-6 6h6v6h-6zM21 21h42v6h6v6h6v6h6v18h-6V45h-6v12h-6v6H51v-6h6v-6H27v6h6v6H21v-6h-6V45H9v12H3V39h6v-6h6v-6h6Z"/><path fill="#efe2ff" d="M21 21h42v5H21zm-6 6h6v6h-6zm-6 6h6v6H9z"/><path fill="#231333" d="M23 33h10v10H23zm28 0h10v10H51z"/><path fill="#fbdb71" d="M41 1h3v6h6v3h-6v6h-3v-6h-6V7h6zM5 15h3v4h4v3H8v4H5v-4H1v-3h4zM74 60h3v5h5v3h-5v5h-3v-5h-5v-3h5z"/></svg>`;
const fa = (n) => Number(n).toLocaleString("fa-IR"),
  esc = (s) =>
    String(s ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
const emoji = ["😂", "😡", "🥶"],
  em = (k) => `<span class="emoji">${emoji[k]}</span>`;
const src = (n) =>
  typeof n.pic === "number"
    ? "/m/" + n.pic + ".webp"
    : "/api/loop?img=" + encodeURIComponent(n.pic);
const key = (localStorage.loopKey ||= crypto.randomUUID());
let data,
  offline,
  busy = false,
  selected,
  tab = 0,
  toastTimer,
  quiz,
  stopMap;
const latest = () => data.nodes.at(-1),
  find = (id) => data.nodes.find((x) => x.id === Number(id)),
  current = () => find(selected) || latest();
const user = (u) =>
  u.startsWith("s")
    ? avatars[+u.slice(1)]
    : "ناشناس " + u.slice(-4).toUpperCase() + (u === data.me ? " (تو)" : "");
const face = (u) =>
  `<span class="face" style="filter:hue-rotate(${parseInt(u.slice(-1), 16) * 39 || 0}deg)">${ghost}</span>`;
const count = () => Math.min(5, progress(data.nodes, data.me, data.votes));
const btn = (action, i, label, cl = "icon") =>
  `<button class="${cl}" data-action="${action}" aria-label="${label}" title="${label}">${icon(i)}</button>`;
$("#help").innerHTML = icon("help");
$(".avatar").innerHTML = ghost;
$("#rank").innerHTML = icon("trophy") + " لیدربورد";
function notify(s) {
  const t = $("#toast");
  (modal.open ? modal : document.body).append(t);
  t.textContent = s;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    t.textContent = "";
  }, 3400);
}
function close() {
  document.body.append($("#toast"));
  $("#toast").textContent = "";
  stopMap?.();
  stopMap = null;
  modal.close();
  modal.className = "";
  modal.innerHTML = "";
}
function show(title, html, cl = "") {
  close();
  modal.className = cl;
  modal.innerHTML = `<div class="row"><h2>${title}</h2>${btn("close", "x", "بستن")}</div>${html}`;
  modal.showModal();
}
modal.oncancel = (e) => {
  e.preventDefault();
  close();
};
modal.onclick = (e) => {
  if (e.target === modal) {
    const b = modal.getBoundingClientRect();
    if (
      e.clientX < b.left ||
      e.clientX > b.right ||
      e.clientY < b.top ||
      e.clientY > b.bottom
    )
      close();
  }
};
async function request(action) {
  if (offline) {
    const err = action && apply(offline, "local", action);
    localStorage.loopPreview = JSON.stringify(offline);
    return { ...view(offline, "local"), error: err };
  }
  const r = await fetch("/api/loop", {
    method: action ? "POST" : "GET",
    headers: { "X-Loop": key, "Content-Type": "application/json" },
    body: action ? JSON.stringify(action) : undefined,
    signal: AbortSignal.timeout(16000),
  });
  const json = await r.json();
  if (!json.nodes) throw Error(json.error || "خطای اتصال");
  return json;
}
async function save(action) {
  if (busy) return false;
  busy = true;
  document.body.classList.add("saving");
  try {
    const d = await request(action);
    data = d;
    if (d.error) {
      render();
      notify(d.error);
      return false;
    }
    return true;
  } catch (e) {
    notify("ذخیره نشد. اتصال رو بررسی کن و دوباره بزن.");
    return false;
  } finally {
    busy = false;
    document.body.classList.remove("saving");
  }
}
function focus(id, update = true) {
  close();
  selected = find(id)?.id || latest().id;
  if (update)
    history.replaceState(
      null,
      "",
      selected === latest().id ? location.pathname : "#m" + selected,
    );
  render(true);
  if (scrollY > $("#track").offsetHeight) $("#track").scrollIntoView();
}
function rail(center) {
  const nodes = data.nodes,
    idx = nodes.indexOf(current()),
    old = $("#strip")?.scrollLeft || 0;
  $("#track").innerHTML =
    `<div class="row"><h2 class="label">${icon("route")} مسیر میم‌ها</h2><button class="outline" data-action="map">${icon("map")} نمایش کل زنجیره</button></div>
 <div class="rail">${btn("prev", "right", "میم قبلی", "square")}<div id="strip">${nodes.map((n) => `<button class="thumb ${n.fork ? "fork" : ""} ${n.id === selected ? "active" : ""} ${n === latest() ? "live" : ""}" data-id="${n.id}" aria-label="میم ${n.id}" aria-current="${selected === n.id}"><img src="${src(n)}" loading="lazy" alt=""><span dir="ltr">#${n.id}</span></button>`).join("")}</div>${btn("next", "left", "میم بعدی", "square")}</div>`;
  $("[data-action=prev]").disabled = idx === 0;
  $("[data-action=next]").disabled = idx === nodes.length - 1;
  const strip = $("#strip");
  strip.scrollLeft = old;
  if (center) {
    const a = $(".thumb.active");
    strip.scrollLeft +=
      a.getBoundingClientRect().left +
      a.offsetWidth / 2 -
      strip.getBoundingClientRect().left -
      strip.clientWidth / 2;
  }
}
function picture(n, zoom = false) {
  return `<div class="picture"><img class="${typeof n.pic === "string" ? "upload" : ""}" src="${src(n)}" alt="میم ${fa(n.id)}"><strong dir="auto" ${!n.overlay ? "hidden" : ""}>${esc(n.overlay)}</strong>${zoom ? btn("photo", "map", "بزرگ‌نمایی", "zoom") : ""}</div>`;
}
function reactions(n) {
  return `<div class="actions">${names.map((name, i) => `<button data-kind="${i}" data-node="${n.id}" class="reaction r${i}" aria-pressed="${data.votes[n.id] === i}" ${n.author === data.me || n.hidden ? "disabled" : ""}>${em(i)}<span class="name">${name}</span><b>${fa(n.counts[i])}</b></button>`).join("")}</div>`;
}
const caption = (n) => `<div class="caption" dir="auto">${esc(n.text)}</div>`;
function progressBar() {
  return `<div class="progress">${Array.from({ length: 5 }, (_, i) => `<span class="${i < count() ? "on" : ""}"></span>`).join("")}<b dir="ltr">${count()} / 5</b></div>`;
}
function render(center = false) {
  const n = current(),
    end = n === latest(),
    ready = count() >= 5;
  $("#stats").innerHTML =
    `<span>${icon("image")}<b>${fa(data.nodes.length)}</b> میم</span><i></i><span>${icon("users")}<b>${fa(new Set(data.nodes.map((x) => x.author)).size)}</b> میم‌ساز</span>`;
  rail(center);
  $("#focus").innerHTML =
    `<div class="meta"><div class="label">${end ? '<span class="liveTag"><i class="dot"></i>آخرین میم</span>' : '<span class="archive">آرشیو</span>'}<span class="num" dir="ltr">#${n.id}</span></div>
 <div class="tools small"><span class="user">${face(n.author)}${user(n.author)}</span>${btn("share", "share", "اشتراک‌گذاری")}${btn("report", "flag", "گزارش میم")}</div></div>
 ${n.branch > 1 ? `<button class="branchLink" data-id="${n.branch - 1}">${icon("branch")} شاخه‌ی ${fa(n.branch)} از میم ${fa(n.branch - 1)}</button>` : ""}
 ${picture(n, true)}${caption(n)}${reactions(n)}
 ${n.author === data.me ? '<div class="sub">به میم خودت نمی‌تونی واکنش بدی.</div>' : ""}
 ${!end ? `<div class="row sub">${n.parent ? `<button data-id="${n.parent}">${icon("branch")} پاسخ به میم ${fa(n.parent)}</button>` : "شروع زنجیره"}<button class="more" data-action="last">آخرین میم ${icon("left")}</button></div>` : ""}`;
  $("#unlock").innerHTML =
    `${alien}<h2>${ready ? "نوبت توئه!" : "قفل ارسال رو باز کن"}</h2>
 <p>${ready ? (end ? "با یه میم جواب بده و مسیر داستان رو عوض کن." : "فقط آخرین میم زنجیره جواب می‌گیره.") : "برای ارسال میم، به ۵ میم قبلی از بقیه واکنش بده."}</p>
 ${progressBar()}<button class="primary" data-action="${ready ? (end ? "add" : "last") : "quiz"}">${ready ? (end ? icon("branch") + " پاسخ با میم" : "برو به آخرین میم") : count() ? "ادامه‌ی واکنش‌ها" : "شروع واکنش‌ها"} ${icon("arrow")}</button>`;
  paintBest();
}
function tabs(k, full = false) {
  return `<div class="tabs">${[...names, ...(full ? ["کاربرها"] : [])].map((v, i) => `<button class="${i === k ? "active" : ""}" data-${full ? "board" : "tab"}="${i}">${i < 3 ? em(i) : icon("users")} ${v}</button>`).join("")}</div>`;
}
function entries(k, max) {
  return boards(data.nodes)
    [k].slice(0, max)
    .map((n, i) =>
      k === 3
        ? `<div class="entry"><b class="place">${i + 1}</b>${face(n[0])}<span class="title">${user(n[0])}</span><span class="score">${fa(n[1])} امتیاز</span></div>`
        : `<button class="entry r${k}" data-id="${n.id}"><b class="place">${i + 1}</b><img src="${src(n)}" alt=""><span class="title">${esc(n.text || n.overlay || "میم " + fa(n.id))}</span><span class="score">${fa(n.counts[k])} ${em(k)}</span></button>`,
    )
    .join("");
}
function paintBest() {
  $("#best").innerHTML =
    `<div class="row"><h2 class="label">${icon("trophy")} میم‌های برتر</h2><button class="more" data-action="board">دیدن همه ${icon("left")}</button></div>${tabs(tab)}<div id="tops">${entries(tab, 3)}</div>`;
}
function board(k) {
  show(
    "لیدربورد",
    `${tabs(k, true)}<p>${k === 3 ? "امتیاز کل از مجموع رتبه‌های میم‌هات با ضریب خنده‌دار ۳، منفور ۶ و شوهرعمه‌ای ۹ به دست میاد." : `۱۰ میم ${names[k]} با بیشترین واکنش ${em(k)} · ضریب ${fa(weights[k])}`}</p><div>${entries(k, 10)}</div><button class="more" data-action="help">امتیازها چطور حساب می‌شن؟</button>`,
  );
}
function quick() {
  const options = data.nodes
    .slice(0, -1)
    .reverse()
    .filter(
      (n) => !n.hidden && n.author !== data.me && data.votes[n.id] == null,
    );
  quiz = options[0];
  if (count() === 5) {
    focus(latest().id);
    notify("قفل ارسال باز شد! حالا با میم جواب بده.");
    return;
  }
  if (!quiz) return;
  show(
    "واکنش به میم‌های قبلی",
    `${progressBar()}<div class="row"><b>میم ${fa(quiz.id)}</b><button class="more" data-action="skip">رد کردن ${icon("left")}</button></div><div id="round"></div>`,
    "quick",
  );
  let pos = 0;
  function draw() {
    quiz = options[pos];
    $("#round").innerHTML = picture(quiz) + caption(quiz) + reactions(quiz);
    $(".quick .row b").textContent = "میم " + fa(quiz.id);
  }
  draw();
  $("[data-action=skip]").onclick = () => {
    pos = (pos + 1) % options.length;
    draw();
  };
}
async function react(k, id) {
  if (busy) return;
  const had = count(),
    round = modal.classList.contains("quick");
  if (!(await save({ type: "react", kind: k, id }))) return;
  render();
  if (round && modal.classList.contains("quick")) quick();
  else if (had < 5 && count() === 5) notify("قفل ارسال باز شد!");
  else if (id === latest().id && count() < 5)
    notify("ثبت شد! برای باز کردن قفل، به میم‌های قبلی واکنش بده.");
}
function compose() {
  if (current() !== latest() || count() < 5) return;
  const id = latest().id;
  let pic = 0,
    upload;
  show(
    "پاسخ به میم " + fa(id),
    `<p>یه تصویر انتخاب کن یا از دستگاهت آپلود کن.</p><div class="templates"><button id="upload" title="آپلود عکس">${icon("upload")}</button><input hidden type="file" accept="image/png,image/jpeg,image/webp" id="file">${Array.from({ length: 9 }, (_, i) => `<button data-pic="${i}" class="${i === 0 ? "active" : ""}"><img alt="قالب ${i + 1}" src="/m/${i}.webp"></button>`).join("")}</div>
 ${picture({ pic, id })}
 <input id="overlay" type="text" maxlength="68" placeholder="متن روی عکس (اختیاری)" aria-label="متن روی عکس">
 <label>کپشن اختیاری <span id="len" dir="ltr">0 / 140</span></label><textarea rows="2" id="text" placeholder="جوابت چیه؟" aria-label="کپشن"></textarea>
 <label class="switch"><input type="checkbox" id="fork">از همین میم شاخه‌ی تازه بساز</label>
 <div class="sub">میم برای همه نمایش داده می‌شه. اطلاعات شخصی و عکس دیگران رو بدون اجازه نذار.</div><div class="error"></div><button class="primary" id="submit">${icon("branch")} ارسال ناشناس</button>`,
    "compose",
  );
  const file = $("#file"),
    submit = $("#submit"),
    error = $(".error"),
    img = $(".compose .picture img"),
    overlay = $("#overlay"),
    text = $("#text");
  $("#upload").onclick = () => file.click();
  function choose(b) {
    $(".templates .active")?.classList.remove("active");
    b.classList.add("active");
    error.textContent = "";
  }
  document.querySelectorAll("[data-pic]").forEach(
    (b) =>
      (b.onclick = () => {
        pic = +b.dataset.pic;
        upload = undefined;
        img.src = src({ pic });
        img.className = "";
        choose(b);
      }),
  );
  file.onchange = async () => {
    if (!file.files[0]) return;
    submit.disabled = true;
    try {
      const f = file.files[0];
      if (
        f.size > 12000000 ||
        !["image/webp", "image/jpeg", "image/png"].includes(f.type)
      )
        throw Error();
      const bmp = await createImageBitmap(f),
        c = document.createElement("canvas"),
        s = Math.min(1, 950 / Math.max(bmp.width, bmp.height));
      c.width = bmp.width * s;
      c.height = bmp.height * s;
      c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
      bmp.close();
      let url = c.toDataURL("image/webp", 0.82);
      if (!url.startsWith("data:image/webp") || url.length > 620000)
        throw Error();
      upload = url.split(",")[1];
      img.src = url;
      img.className = "upload";
      choose($("#upload"));
    } catch {
      error.textContent = "یه عکس JPG، PNG یا WebP کوچک‌تر انتخاب کن.";
    } finally {
      submit.disabled = false;
    }
  };
  overlay.oninput = () => {
    const o = $(".compose strong");
    o.hidden = !overlay.value;
    o.textContent = overlay.value;
  };
  text.oninput = () => {
    text.value = [...text.value].slice(0, 140).join("");
    $("#len").textContent = [...text.value].length + " / 140";
  };
  submit.onclick = async () => {
    if (offline && upload) {
      error.textContent = "در نسخه‌ی آفلاین از قالب آماده استفاده کن.";
      return;
    }
    submit.disabled = true;
    if (
      await save({
        type: "add",
        id,
        pic,
        upload,
        fork: $("#fork").checked,
        text: text.value,
        overlay: overlay.value,
      })
    ) {
      focus(latest().id);
      notify("میم تو به زنجیره اضافه شد!");
    } else if (latest().id !== id) {
      error.textContent = "زنجیره جلو رفت. آخرین میم رو ببین.";
      submit.textContent = "آخرین میم";
      submit.disabled = false;
      submit.onclick = () => focus(latest().id);
    } else submit.disabled = false;
  };
}
function help() {
  show(
    "بازی چطوریه؟",
    `<ul><li>از تایم‌لاین هر میمی رو باز کن. توی نقشه با دو انگشت یا چرخ ماوس زوم کن و روی میم بزن.</li><li>روی پنج میم متفاوتِ قبل از آخرین میم، از بقیه واکنش بذار. برای هر میم یک رأی داری و می‌تونی عوضش کنی. قفل فقط یک بار باز می‌شه.</li><li>فقط به آخرین میم جواب بده. می‌تونی همون مسیر رو ادامه بدی یا از اونجا شاخه‌ی تازه بسازی. بعد از ارسال، میم تو آخرین میم کل بازی می‌شه. یک تصویر لازمه. کپشن تا ۱۴۰ کاراکتر اختیاریه.</li><li>در هر جدول، رتبه‌های اول تا دهم ۱۰ تا ۱ امتیاز دارن. رأی مساوی به نفع میم قدیمی‌تره.</li><li>امتیاز هر رتبه با ضریب خنده‌دار ۳، منفور ۶ و شوهرعمه‌ای ۹ جمع می‌شه. مثلاً رتبه‌ی دوم منفور ۵۴ امتیاز می‌گیره.</li><li>شناسه‌ات به همین مرورگر وصله. برای گزارش محتوای نامناسب پرچم رو بزن.</li></ul><button class="primary" data-action="close">گرفتم</button>`,
  );
}
const actions = {
  close,
  help,
  quiz: quick,
  add: compose,
  last: () => focus(latest().id),
  prev: () => focus(current().id - 1),
  next: () => focus(current().id + 1),
  board: () => board(tab),
  me: () => {
    const u = boards(data.nodes)[3].find(([id]) => id === data.me);
    show(
      user(data.me),
      `<p>${fa(data.nodes.filter((n) => n.author === data.me).length)} میم · ${fa(u?.[1] || 0)} امتیاز</p><p>شناسه‌ات توی این مرورگر ذخیره شده. اگه داده‌های سایت رو پاک کنی، شناسه‌ی جدید می‌گیری.</p><button class="primary" data-board="3">جدول کاربرها</button>`,
    );
  },
  photo: () =>
    show(
      "میم " + fa(selected),
      `<div class="picture"><img class="full" src="${src(current())}" alt="">${current().overlay ? `<strong>${esc(current().overlay)}</strong>` : ""}</div>`,
    ),
  share: async () => {
    const url = location.origin + "/#m" + selected;
    try {
      if (navigator.share) await navigator.share({ title: "MemeLoop", url });
      else {
        await navigator.clipboard.writeText(url);
        notify("لینک میم کپی شد.");
      }
    } catch (e) {
      if (e.name !== "AbortError")
        show(
          "لینک میم",
          `<input type="text" readonly value="${esc(url)}" dir="ltr">`,
        );
    }
  },
  report: () => {
    const id = selected;
    if (data.reported.includes(id)) return notify("گزارشت قبلاً ثبت شده.");
    show(
      "گزارش میم " + fa(id),
      '<p>این میم محتوای آزاردهنده یا اطلاعات شخصی داره؟</p><button class="primary" id="sendReport">ثبت گزارش</button>',
    );
    $("#sendReport").onclick = async () => {
      if (await save({ type: "report", id })) {
        close();
        render();
        notify("گزارش ثبت شد.");
      }
    };
  },
  map: () => {
    show(
      "نقشه‌ی زنجیره · " + fa(data.nodes.length) + " میم",
      '<div id="space"><div id="plane"></div></div><div class="zoomTools">' +
        btn("minus", "minus", "کوچک‌تر", "square") +
        "<b></b>" +
        btn("plus", "plus", "بزرگ‌تر", "square") +
        btn("fit", "map", "نمای کامل", "square") +
        "</div>",
      "canvas",
    );
    stopMap = openMap(data.nodes, selected, src, focus);
  },
};
document.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b || b.disabled || !data) return;
  if (
    busy &&
    (b.dataset.kind != null || ["quiz", "add"].includes(b.dataset.action))
  )
    return notify("یه لحظه صبر کن تا زنجیره به‌روز بشه.");
  const d = b.dataset;
  if (d.id) focus(+d.id);
  if (d.kind != null) react(+d.kind, +d.node);
  if (d.tab != null) {
    tab = +d.tab;
    paintBest();
  }
  if (d.board != null) board(+d.board);
  actions[d.action]?.();
});
window.onhashchange = () => {
  if (data) focus(location.hash.slice(2), false);
};
window.onkeydown = (e) => {
  if (!data || modal.open) return;
  if (e.key === "ArrowRight" && selected > 1) actions.prev();
  if (e.key === "ArrowLeft" && current() !== latest()) actions.next();
};
async function boot() {
  data = view(seed(), "initial");
  focus(location.hash.slice(2), false);
  busy = true;
  try {
    data = await request();
  } catch {
    offline = JSON.parse(localStorage.loopPreview || "null") || seed();
    data = view(offline, "local");
    $("#notice").textContent = "اتصال برقرار نشد · نسخه‌ی محلی";
    notify("نسخه‌ی محلی باز شد. برای اتصال مجدد صفحه رو تازه کن.");
  }
  busy = false;
  focus(location.hash.slice(2), false);
}
boot();
setInterval(async () => {
  if (busy || offline || modal.open || document.hidden) return;
  const prev = data;
  try {
    const next = await request();
    if (data !== prev || modal.open || busy) return;
    const follow = current() === latest() && !location.hash;
    if (JSON.stringify(data) === JSON.stringify(next)) return;
    data = next;
    if (follow) selected = latest().id;
    render(follow);
  } catch {}
}, 30000);
