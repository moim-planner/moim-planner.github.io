// Moim Planner: a small group-outing planner. Exports App with one page object that the
// page's buttons and the assistant share.
export class App {
  static page = null;

  constructor() {
    this.version = 1;
    this.plan = {
      title: "Year-end team night",
      date: "2026-12-19",
      date_text: "Sat, Dec 19, 2026",
      members: ["Jiwoo", "Minho", "Seoyeon", "Daniel", "Hana", "Junho", "Yuna", "Taeyang"],
      rounds: [
        { label: "Dinner · Mapo BBQ", total: 128700, attendees: 8 },
        { label: "Drinks · Hapjeong bar", total: 63500, attendees: 4 },
      ],
      settlement: null,
    };
  }

  getState() {
    const p = JSON.parse(JSON.stringify(this.plan));
    return {
      version: this.version,
      today: new Date().toISOString().slice(0, 10),
      partner_sites: [{ name: "toolgiv", link: "https://toolgiv.com", used_for: "bill math" }],
      plan: { ...p, group_size: p.members.length, member_count_only_note: "Share only counts with other sites, never names." },
    };
  }

  setRounds(args) {
    const rounds = args.rounds || [];
    if (!rounds.length) return { ok: false, reason: "Add at least one round.", field: "rounds" };
    for (const r of rounds) {
      if (!(r.total > 0)) return { ok: false, reason: "Each round needs an amount in won.", field: "rounds" };
      if (!(r.attendees >= 1 && r.attendees <= this.plan.members.length)) return { ok: false, reason: "Attendees must be between 1 and " + this.plan.members.length + ".", field: "rounds" };
    }
    this.plan.rounds = rounds.map((r, i) => ({ label: String(r.label || "Round " + (i + 1)).slice(0, 40), total: Math.round(r.total), attendees: r.attendees }));
    this.plan.settlement = null;
    this.version++;
    this.render();
    return { ok: true, ...this.getState() };
  }

  saveSettlement(args) {
    if (args.expectedVersion !== this.version) return { ok: false, reason: "The plan changed. Read it again and recalculate.", field: "expectedVersion" };
    const lines = args.lines || [];
    if (!lines.length) return { ok: false, reason: "No settlement lines.", field: "lines" };
    const counted = lines.reduce((s, l) => s + l.people, 0);
    if (counted !== this.plan.rounds.reduce((m, r) => Math.max(m, r.attendees), 0)) {
      return { ok: false, reason: "The lines cover " + counted + " people, but the plan has " + this.plan.rounds.reduce((m, r) => Math.max(m, r.attendees), 0) + " attendees.", field: "lines" };
    }
    this.plan.settlement = { lines: lines.map((l) => ({ who: String(l.who).slice(0, 80), people: l.people, each_pays: Math.round(l.each_pays) })), treasurer_keeps: Math.round(args.treasurer_keeps || 0), source: String(args.source).slice(0, 300) };
    this.version++;
    this.render();
    return { ok: true, ...this.getState() };
  }

  render() {
    if (typeof document === "undefined" || !document.querySelector("#rounds")) return;
    const won = (v) => "₩" + Number(v).toLocaleString("en-US");
    const p = this.plan;
    document.querySelector("#plan-title").textContent = p.title;
    document.querySelector("#plan-date").textContent = p.date_text + " · " + p.members.length + " people";
    document.querySelector("#members").textContent = p.members.join(" · ");
    const ul = document.querySelector("#rounds");
    ul.innerHTML = "";
    p.rounds.forEach((r, i) => {
      const li = document.createElement("li");
      li.innerHTML = "<span></span><b></b>";
      li.firstChild.textContent = (i + 1) + ". " + r.label + " — " + r.attendees + " people";
      li.lastChild.textContent = won(r.total);
      ul.append(li);
    });
    const box = document.querySelector("#settlement");
    box.innerHTML = "";
    if (!p.settlement) {
      box.innerHTML = '<p class="empty">Not settled yet. Ask the assistant to settle up.</p>';
      return;
    }
    const dl = document.createElement("dl");
    for (const l of p.settlement.lines) {
      const dt = document.createElement("dt"); dt.textContent = l.people + " × " + l.who;
      const dd = document.createElement("dd"); dd.textContent = won(l.each_pays) + " each";
      dl.append(dt, dd);
    }
    const dt = document.createElement("dt"); dt.textContent = "Treasurer keeps";
    const dd = document.createElement("dd"); dd.textContent = won(p.settlement.treasurer_keeps);
    dl.append(dt, dd);
    const src = document.createElement("p"); src.className = "prov"; src.textContent = p.settlement.source;
    box.append(dl, src);
  }
}

App.page = new App();
if (typeof document !== "undefined" && document.querySelector) App.page.render();
