export const weights = [3, 6, 9];
export const names = ["خنده‌دار", "منفور", "شوهرعمه‌ای"];
export const avatars = [
  "پاندای خوابالو",
  "گربه‌ی بنفش",
  "پنگوئن فضایی",
  "ببر کاغذی",
  "کلاغ شب",
  "کوآلای خسته",
  "راکون زرنگ",
  "جوجه‌ی عصبانی",
  "روباه قطبی",
  "اردک عجیب",
  "کاپی‌بارا",
  "میمون موزی",
  "همستر گیمر",
  "گربه‌ی گیمِر",
];
const samples = [
  [0, 3, "از شنبه شروع می‌کنم.", 63, 6, 14],
  [1, 1, "داداش امروز شنبه‌ست.", 81, 3, 6],
  [2, 7, "منظورم شنبه‌ی ترم بعد بود.", 42, 39, 21],
  [2, 2, "ترم بعد؟ فردا امتحان داریم!", 57, 24, 2],
  [4, 8, "قهوه رو با قهوه‌ساز درست می‌کنن، امتحان رو با چی؟", 15, 9, 82],
  [4, 6, "جزوه رو تو گروه فرستادم، فقط ۳۰۰ صفحه‌ست.", 59, 81, 11],
  [6, 5, "صفحه‌ی اول خیلی آرامش داشت.", 109, 4, 17],
  [5, 3, "با اعتماد به نفس.", 74, 22, 53],
  [6, 4, "من از دیشب فقط دارم دعوای گروه رو می‌خونم.", 133, 8, 9],
  [9, 7, "یه لحظه... استاد هم تو گروهه؟", 145, 5, 12],
  [10, 1, "اون که اسمش «بچه‌ها سلام»ـه خودشه.", 99, 33, 32],
  [11, 8, "بچه‌ها سلام. نمره‌ها رو بدم یا خودتون می‌رید؟", 49, 114, 41],
  [12, 3, "با اجازه من می‌رم حذف اضطراری.", 117, 7, 13],
  [12, 2, "استاد من تازه فهمیدم این درس رو برداشتم!", 162, 17, 4],
  [14, 6, "یکی گفت اگه همه با هم نخونیم، نمودار نجاتمون می‌ده.", 78, 61, 22],
  [15, 5, "من سهم خودمو انجام دادم.", 193, 11, 7],
  [16, 4, "ساعت ۴ صبحه، کی هنوز داره جزوه می‌خونه؟", 72, 19, 15],
  [17, 0, "وقتی می‌بینی تنها کسی که باهات آنلاینه، خودِ استاده", 128, 23, 47],
];
export function seed() {
  return {
    nodes: samples.map(([parent, pic, text, ...counts], i) => ({
      id: i + 1,
      parent,
      pic,
      text,
      counts,
      author: "s" + (i === 17 ? 13 : i % 13),
      time: 0,
    })),
    ballots: {},
    flags: {},
  };
}
export function boards(nodes) {
  const scores = new Map(),
    lists = weights.map((w, k) => {
      const list = nodes
        .filter((n) => !n.hidden && n.counts[k] > 0)
        .sort((a, b) => b.counts[k] - a.counts[k] || a.id - b.id)
        .slice(0, 10);
      list.forEach(({ author }, i) =>
        scores.set(author, (scores.get(author) || 0) + (10 - i) * w),
      );
      return list;
    });
  return [
    ...lists,
    [...scores.entries()].sort(
      (a, b) => b[1] - a[1] || a[0].localeCompare(b[0]),
    ),
  ];
}
export function progress(nodes, me, votes) {
  return nodes.filter(
    (n) =>
      n.id !== nodes.at(-1).id &&
      !n.hidden &&
      n.author !== me &&
      votes[n.id] != null,
  ).length;
}
export function view(state, me) {
  const { nodes, ballots, flags } = state;
  return {
    nodes: nodes.map((n) =>
      n.hidden
        ? { ...n, text: "این میم برای بررسی پنهان شده", pic: 7, overlay: "" }
        : n,
    ),
    me,
    votes: ballots[me] || {},
    reported: flags[me] || [],
  };
}
export function apply(state, me, action) {
  const { nodes, flags, ballots } = state,
    last = nodes.at(-1),
    n = nodes.find((n) => n.id === action.id);
  const votes = ballots[me] || {};
  if (!n) return "میم پیدا نشد.";
  if (action.type === "report") {
    const reports = (flags[me] ??= []);
    if (!reports.includes(n.id)) reports.push(n.id);
    if (Object.values(flags).filter((a) => a.includes(n.id)).length >= 3)
      n.hidden = true;
  } else if (action.type === "react") {
    const k = action.kind;
    if (n.author === me || n.hidden || ![0, 1, 2].includes(k))
      return "این واکنش مجاز نیست.";
    const old = votes[n.id];
    if (old === k) return;
    if (old != null) n.counts[old]--;
    n.counts[k]++;
    votes[n.id] = k;
    ballots[me] = votes;
  } else if (action.type === "add") {
    if (n !== last)
      return "میم جدیدی اضافه شده. فقط به آخرین میم می‌تونی جواب بدی.";
    if (progress(nodes, me, votes) < 5)
      return "اول به ۵ میم قبلی از بقیه واکنش بده.";
    const { pic, text, overlay } = action;
    if (
      typeof text !== "string" ||
      [...text].length > 140 ||
      typeof overlay !== "string" ||
      [...overlay].length > 68
    )
      return "متن طولانیه.";
    if (
      !(Number.isInteger(pic) && pic >= 0 && pic <= 8) &&
      !(typeof pic === "string" && /^img-[0-9a-f-]{36}\.webp$/.test(pic))
    )
      return "یه تصویر انتخاب کن.";
    nodes.push({
      id: last.id + 1,
      parent: last.id,
      author: me,
      pic,
      fork: action.fork === true,
      branch: action.fork === true ? last.id + 1 : last.branch || 1,
      text: text.trim(),
      overlay: overlay.trim(),
      counts: [0, 0, 0],
      time: Date.now(),
    });
  } else return "درخواست نامعتبره.";
}
