"use client";import { useState, useEffect, useMemo, useRef } from "react";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from "recharts";

// ─── SEED DATA ───────────────────────────────────────────────────────────────
const SEED_PARTNERS = [
  { id: "p1", name: "Sarah Chen", percentage: 50, committed: 35000, color: "#C8A882" },
  { id: "p2", name: "Marcus Obi",  percentage: 30, committed: 21000, color: "#7BA5A8" },
  { id: "p3", name: "Leila Farid", percentage: 20, committed: 14000, color: "#A8857B" },
];
const SEED_CONTRIBUTIONS = [
  { id: "c1", partnerId: "p1", date: "2025-01-10", amount: 15000, method: "Bank Transfer", notes: "First installment" },
  { id: "c2", partnerId: "p2", date: "2025-01-12", amount: 10000, method: "Bank Transfer", notes: "" },
  { id: "c3", partnerId: "p1", date: "2025-02-01", amount: 12000, method: "Cash",          notes: "Second installment" },
  { id: "c4", partnerId: "p3", date: "2025-02-05", amount: 8000,  method: "Apple Pay",     notes: "Partial" },
  { id: "c5", partnerId: "p2", date: "2025-02-20", amount: 7000,  method: "Bank Transfer", notes: "" },
];
const SEED_EXPENSES = [
  { id: "e1", title: "Espresso Machine",    category: "Coffee Machine", amount: 8500, date: "2025-02-10", notes: "La Marzocco Linea" },
  { id: "e2", title: "First Month Rent",    category: "Rent",           amount: 4200, date: "2025-02-01", notes: "Downtown location" },
  { id: "e3", title: "Security Deposit",    category: "Deposit",        amount: 8400, date: "2025-01-28", notes: "2 months deposit" },
  { id: "e4", title: "Interior Design",     category: "Renovation",     amount: 12000,date: "2025-02-15", notes: "Full renovation" },
  { id: "e5", title: "Chairs & Tables",     category: "Furniture",      amount: 3800, date: "2025-02-18", notes: "20 chairs, 8 tables" },
  { id: "e6", title: "Logo & Branding",     category: "Marketing",      amount: 1200, date: "2025-03-01", notes: "Agency fee" },
];

const EXPENSE_CATEGORIES = ["Equipment","Rent","Deposit","Renovation","Coffee Machine","Furniture","Marketing","Miscellaneous"];
const PAYMENT_METHODS    = ["Cash","Bank Transfer","Apple Pay","Credit Card","Wire"];
const VIEWS = ["dashboard","partners","contributions","expenses","history"];

const fmt = (n) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n ?? 0);
const fmtDate = (d) => d ? new Date(d + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "";
const uid = () => Math.random().toString(36).slice(2, 9);

// ─── AUTH ────────────────────────────────────────────────────────────────────
const USERS = [
  { username: "admin",   password: "brew2025", role: "admin" },
  { username: "partner", password: "partner1", role: "partner" },
];

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function BrewBalance() {
  const [user, setUser]           = useState(null);
  const [dark, setDark]           = useState(true);
  const [view, setView]           = useState("dashboard");
  const [partners, setPartners]   = useState(SEED_PARTNERS);
  const [contribs, setContribs]   = useState(SEED_CONTRIBUTIONS);
  const [expenses, setExpenses]   = useState(SEED_EXPENSES);
  const [toast, setToast]         = useState(null);
  const [mobileMenu, setMobileMenu] = useState(false);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Derived
  const totalContributed = useMemo(() => contribs.reduce((s, c) => s + c.amount, 0), [contribs]);
  const totalExpenses    = useMemo(() => expenses.reduce((s, e) => s + e.amount, 0), [expenses]);
  const balance          = totalContributed - totalExpenses;
  const totalCommitted   = useMemo(() => partners.reduce((s, p) => s + p.committed, 0), [partners]);

  const partnerStats = useMemo(() => partners.map(p => {
    const paid      = contribs.filter(c => c.partnerId === p.id).reduce((s, c) => s + c.amount, 0);
    const required  = p.committed;
    const remaining = Math.max(0, required - paid);
    const overpaid  = Math.max(0, paid - required);
    return { ...p, paid, required, remaining, overpaid };
  }), [partners, contribs]);

  if (!user) return <LoginScreen onLogin={(u) => setUser(u)} dark={dark} />;

  return (
    <div style={s.app(dark)}>
      <style>{globalStyles(dark)}</style>
      {toast && <Toast msg={toast.msg} type={toast.type} dark={dark} />}

      {/* SIDEBAR */}
      <aside style={s.sidebar(dark, mobileMenu)}>
        <div style={s.brand}>
          <span style={s.brandIcon}>☕</span>
          <div>
            <div style={s.brandName(dark)}>BrewBalance</div>
            <div style={s.brandSub(dark)}>Partner Ledger</div>
          </div>
        </div>
        <nav style={{ flex: 1 }}>
          {VIEWS.map(v => (
            <button key={v} style={s.navBtn(dark, view === v)} onClick={() => { setView(v); setMobileMenu(false); }}>
              <span style={s.navIcon}>{navIcon(v)}</span>
              <span style={{ textTransform: "capitalize" }}>{v}</span>
            </button>
          ))}
        </nav>
        <div style={s.sidebarFooter(dark)}>
          <div style={s.userBadge(dark)}>
            <span style={s.avatar}>{user.username[0].toUpperCase()}</span>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: dark ? "#f0ede8" : "#1a1512" }}>{user.username}</div>
              <div style={{ fontSize: 11, color: dark ? "#8a8070" : "#9a8a7a", textTransform: "capitalize" }}>{user.role}</div>
            </div>
          </div>
          <button style={s.iconBtn(dark)} onClick={() => setDark(!dark)} title="Toggle theme">
            {dark ? "☀️" : "🌙"}
          </button>
          <button style={s.iconBtn(dark)} onClick={() => setUser(null)} title="Logout">⏻</button>
        </div>
      </aside>

      {/* MOBILE HEADER */}
      <header style={s.mobileHeader(dark)}>
        <button style={s.hamburger(dark)} onClick={() => setMobileMenu(!mobileMenu)}>☰</button>
        <span style={s.brandName(dark)}>☕ BrewBalance</span>
        <button style={s.iconBtn(dark)} onClick={() => setDark(!dark)}>{dark ? "☀️" : "🌙"}</button>
      </header>

      {/* MAIN CONTENT */}
      <main style={s.main}>
        {view === "dashboard"     && <Dashboard dark={dark} partners={partners} partnerStats={partnerStats} contribs={contribs} expenses={expenses} totalContributed={totalContributed} totalExpenses={totalExpenses} balance={balance} totalCommitted={totalCommitted} setView={setView} />}
        {view === "partners"      && <Partners dark={dark} partners={partners} setPartners={setPartners} partnerStats={partnerStats} showToast={showToast} isAdmin={user.role === "admin"} />}
        {view === "contributions" && <Contributions dark={dark} partners={partners} contribs={contribs} setContribs={setContribs} partnerStats={partnerStats} showToast={showToast} isAdmin={user.role === "admin"} />}
        {view === "expenses"      && <Expenses dark={dark} expenses={expenses} setExpenses={setExpenses} showToast={showToast} isAdmin={user.role === "admin"} />}
        {view === "history"       && <History dark={dark} partners={partners} contribs={contribs} expenses={expenses} />}
      </main>

      {mobileMenu && <div style={s.overlay} onClick={() => setMobileMenu(false)} />}
    </div>
  );
}

// ─── LOGIN ────────────────────────────────────────────────────────────────────
function LoginScreen({ onLogin, dark }) {
  const [u, setU] = useState("admin");
  const [p, setP] = useState("brew2025");
  const [err, setErr] = useState("");
  const submit = () => {
    const found = USERS.find(x => x.username === u && x.password === p);
    found ? onLogin(found) : setErr("Invalid credentials");
  };
  return (
    <div style={{ minHeight: "100vh", background: dark ? "#0f0d0b" : "#f5f0ea", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'DM Serif Display', Georgia, serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=DM+Sans:wght@300;400;500;600&display=swap');`}</style>
      <div style={{ background: dark ? "#1a1612" : "#fff", borderRadius: 20, padding: "48px 40px", width: 360, boxShadow: "0 32px 80px rgba(0,0,0,0.4)", border: `1px solid ${dark ? "#2a2420" : "#e8e0d5"}` }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ fontSize: 48, marginBottom: 8 }}>☕</div>
          <div style={{ fontSize: 28, fontWeight: 700, color: dark ? "#f0ede8" : "#1a1512", fontFamily: "'DM Serif Display'" }}>BrewBalance</div>
          <div style={{ fontSize: 13, color: dark ? "#7a7060" : "#9a8a7a", marginTop: 4 }}>Partner Finance Ledger</div>
        </div>
        <input className="brew-input" style={s.input(dark)} placeholder="Username" value={u} onChange={e => setU(e.target.value)} />
        <input className="brew-input" style={s.input(dark)} type="password" placeholder="Password" value={p} onChange={e => setP(e.target.value)} onKeyDown={e => e.key === "Enter" && submit()} />
        {err && <div style={{ color: "#e07070", fontSize: 13, marginBottom: 12, textAlign: "center" }}>{err}</div>}
        <button style={s.primaryBtn} onClick={submit}>Sign In</button>
        <div style={{ fontSize: 12, color: dark ? "#6a6050" : "#b0a090", textAlign: "center", marginTop: 16 }}>
          admin / brew2025 &nbsp;·&nbsp; partner / partner1
        </div>
      </div>
    </div>
  );
}

// ─── DASHBOARD ────────────────────────────────────────────────────────────────
function Dashboard({ dark, partners, partnerStats, contribs, expenses, totalContributed, totalExpenses, balance, totalCommitted, setView }) {
  const pieData = partners.map(p => ({ name: p.name.split(" ")[0], value: p.percentage, color: p.color }));
  const barData = partnerStats.map(p => ({
    name: p.name.split(" ")[0],
    Paid: p.paid,
    Required: p.required,
    color: p.color,
  }));
  const expByCat = EXPENSE_CATEGORIES.map(cat => ({
    name: cat.length > 10 ? cat.slice(0, 10) + "…" : cat,
    value: expenses.filter(e => e.category === cat).reduce((s, e) => s + e.amount, 0),
  })).filter(x => x.value > 0);

  const recentAll = [
    ...contribs.map(c => ({ ...c, _type: "contribution", _partner: partners.find(p => p.id === c.partnerId)?.name })),
    ...expenses.map(e => ({ ...e, _type: "expense" })),
  ].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 6);

  return (
    <div style={s.page}>
      <PageHeader dark={dark} title="Dashboard" sub="Financial overview at a glance" />

      {/* KPI CARDS */}
      <div style={s.kpiGrid}>
        <KpiCard dark={dark} label="Total Collected" value={fmt(totalContributed)} icon="📥" color="#C8A882" sub={`of ${fmt(totalCommitted)} committed`} />
        <KpiCard dark={dark} label="Total Expenses"  value={fmt(totalExpenses)}    icon="📤" color="#E07070" sub={`${expenses.length} transactions`} />
        <KpiCard dark={dark} label="Cash Balance"    value={fmt(balance)}          icon="💰" color={balance >= 0 ? "#7BA87B" : "#E07070"} sub={balance >= 0 ? "Positive balance" : "Deficit"} />
        <KpiCard dark={dark} label="Funds Needed"    value={fmt(Math.max(0, totalCommitted - totalContributed))} icon="⏳" color="#7BA5A8" sub="Still to be collected" />
      </div>

      {/* CHARTS ROW */}
      <div style={s.chartsRow}>
        <div style={s.card(dark)}>
          <div style={s.cardTitle(dark)}>Ownership Share</div>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} dataKey="value" paddingAngle={3}>
                {pieData.map((d, i) => <Cell key={i} fill={d.color} />)}
              </Pie>
              <Tooltip formatter={(v) => `${v}%`} contentStyle={{ background: dark ? "#1a1612" : "#fff", border: "none", borderRadius: 8, fontSize: 13 }} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 13 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div style={s.card(dark)}>
          <div style={s.cardTitle(dark)}>Partner Contributions</div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={barData} barSize={16}>
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: dark ? "#8a8070" : "#9a8a7a" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: dark ? "#8a8070" : "#9a8a7a" }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${(v/1000).toFixed(0)}k`} />
              <Tooltip formatter={(v) => fmt(v)} contentStyle={{ background: dark ? "#1a1612" : "#fff", border: "none", borderRadius: 8, fontSize: 13 }} />
              <Bar dataKey="Required" fill={dark ? "#2a2420" : "#e8e0d5"} radius={4} />
              <Bar dataKey="Paid"     fill="#C8A882" radius={4} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div style={s.card(dark)}>
          <div style={s.cardTitle(dark)}>Expense Breakdown</div>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={expByCat} cx="50%" cy="50%" outerRadius={85} dataKey="value" paddingAngle={2}>
                {expByCat.map((d, i) => <Cell key={i} fill={["#C8A882","#7BA5A8","#A8857B","#7BA87B","#A87BA8","#A8A87B","#7B8FA8","#C8887B"][i % 8]} />)}
              </Pie>
              <Tooltip formatter={(v) => fmt(v)} contentStyle={{ background: dark ? "#1a1612" : "#fff", border: "none", borderRadius: 8, fontSize: 13 }} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* PARTNER STATUS */}
      <div style={s.card(dark)}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <div style={s.cardTitle(dark)}>Partner Status</div>
          <button style={s.linkBtn(dark)} onClick={() => setView("partners")}>View all →</button>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {partnerStats.map(p => (
            <PartnerStatusRow key={p.id} p={p} dark={dark} />
          ))}
        </div>
      </div>

      {/* RECENT ACTIVITY */}
      <div style={s.card(dark)}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <div style={s.cardTitle(dark)}>Recent Activity</div>
          <button style={s.linkBtn(dark)} onClick={() => setView("history")}>View all →</button>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {recentAll.map((item, i) => (
            <div key={i} style={s.txRow(dark)}>
              <span style={{ fontSize: 20 }}>{item._type === "contribution" ? "📥" : "📤"}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: dark ? "#f0ede8" : "#1a1512" }}>
                  {item._type === "contribution" ? item._partner : item.title}
                </div>
                <div style={{ fontSize: 12, color: dark ? "#7a7060" : "#9a8a7a" }}>
                  {fmtDate(item.date)} {item._type === "contribution" ? `· ${item.method}` : `· ${item.category}`}
                </div>
              </div>
              <div style={{ fontWeight: 700, fontSize: 15, color: item._type === "contribution" ? "#7BA87B" : "#E07070" }}>
                {item._type === "contribution" ? "+" : "−"}{fmt(item.amount)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function PartnerStatusRow({ p, dark }) {
  const pct = Math.min(100, Math.round((p.paid / p.required) * 100));
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 10, height: 10, borderRadius: "50%", background: p.color }} />
          <span style={{ fontSize: 14, fontWeight: 600, color: dark ? "#f0ede8" : "#1a1512" }}>{p.name}</span>
          <span style={{ fontSize: 12, color: dark ? "#7a7060" : "#9a8a7a" }}>({p.percentage}%)</span>
        </div>
        <div style={{ textAlign: "right" }}>
          <span style={{ fontSize: 14, fontWeight: 700, color: dark ? "#f0ede8" : "#1a1512" }}>{fmt(p.paid)}</span>
          <span style={{ fontSize: 12, color: dark ? "#7a7060" : "#9a8a7a" }}> / {fmt(p.required)}</span>
        </div>
      </div>
      <div style={{ height: 6, background: dark ? "#2a2420" : "#ede5da", borderRadius: 3, overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${pct}%`, background: p.color, borderRadius: 3, transition: "width 0.8s ease" }} />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4 }}>
        <span style={{ fontSize: 11, color: dark ? "#7a7060" : "#9a8a7a" }}>{pct}% paid</span>
        {p.remaining > 0
          ? <span style={{ fontSize: 11, color: "#E09060" }}>Owes {fmt(p.remaining)}</span>
          : p.overpaid > 0
            ? <span style={{ fontSize: 11, color: "#7BA87B" }}>Overpaid {fmt(p.overpaid)}</span>
            : <span style={{ fontSize: 11, color: "#7BA87B" }}>✓ Complete</span>
        }
      </div>
    </div>
  );
}

// ─── PARTNERS ─────────────────────────────────────────────────────────────────
function Partners({ dark, partners, setPartners, partnerStats, showToast, isAdmin }) {
  const [modal, setModal] = useState(null); // null | "add" | partner
  const emptyP = { name: "", percentage: "", committed: "", color: "#C8A882" };
  const [form, setForm] = useState(emptyP);

  const save = () => {
    if (!form.name || !form.percentage || !form.committed) return;
    const totalPct = partners.reduce((s, p) => s + Number(p.percentage), 0) + (modal === "add" ? Number(form.percentage) : 0);
    if (modal === "add" && totalPct > 100) { showToast("Total % exceeds 100%", "error"); return; }
    if (modal === "add") {
      setPartners([...partners, { ...form, id: uid(), percentage: Number(form.percentage), committed: Number(form.committed) }]);
    } else {
      setPartners(partners.map(p => p.id === modal.id ? { ...p, ...form, percentage: Number(form.percentage), committed: Number(form.committed) } : p));
    }
    setModal(null); showToast("Partner saved");
  };
  const del = (id) => { setPartners(partners.filter(p => p.id !== id)); showToast("Partner removed"); };

  const COLORS = ["#C8A882","#7BA5A8","#A8857B","#7BA87B","#A87BA8","#E09060"];

  return (
    <div style={s.page}>
      <PageHeader dark={dark} title="Partners" sub="Manage ownership and committed investment" action={isAdmin && <button style={s.primaryBtn} onClick={() => { setForm(emptyP); setModal("add"); }}>+ Add Partner</button>} />
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {partnerStats.map(p => (
          <div key={p.id} style={s.card(dark)}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <div style={{ width: 48, height: 48, borderRadius: 14, background: p.color + "30", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, border: `2px solid ${p.color}50` }}>
                  {p.name.split(" ").map(n => n[0]).join("")}
                </div>
                <div>
                  <div style={{ fontSize: 18, fontWeight: 700, color: dark ? "#f0ede8" : "#1a1512" }}>{p.name}</div>
                  <div style={{ fontSize: 13, color: dark ? "#8a8070" : "#9a8a7a" }}>{p.percentage}% ownership · Committed {fmt(p.committed)}</div>
                </div>
              </div>
              {isAdmin && (
                <div style={{ display: "flex", gap: 8 }}>
                  <button style={s.outlineBtn(dark)} onClick={() => { setForm({ name: p.name, percentage: p.percentage, committed: p.committed, color: p.color }); setModal(p); }}>Edit</button>
                  <button style={s.dangerBtn} onClick={() => del(p.id)}>Remove</button>
                </div>
              )}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 12, marginTop: 20 }}>
              <StatMini dark={dark} label="Total Committed" value={fmt(p.committed)} />
              <StatMini dark={dark} label="Paid So Far"     value={fmt(p.paid)} accent="#7BA87B" />
              <StatMini dark={dark} label="Remaining"       value={fmt(p.remaining)} accent={p.remaining > 0 ? "#E09060" : "#7BA87B"} />
              <StatMini dark={dark} label="Overpaid"        value={fmt(p.overpaid)} accent={p.overpaid > 0 ? "#7BA5A8" : undefined} />
            </div>
            <div style={{ marginTop: 16 }}>
              <div style={{ height: 8, background: dark ? "#2a2420" : "#ede5da", borderRadius: 4, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${Math.min(100, Math.round((p.paid/p.committed)*100))}%`, background: p.color, borderRadius: 4, transition: "width 1s ease" }} />
              </div>
              <div style={{ fontSize: 12, color: dark ? "#7a7060" : "#9a8a7a", marginTop: 6 }}>{Math.min(100, Math.round((p.paid/p.committed)*100))}% of commitment paid</div>
            </div>
          </div>
        ))}
      </div>

      {modal && (
        <Modal dark={dark} title={modal === "add" ? "Add Partner" : "Edit Partner"} onClose={() => setModal(null)} onSave={save}>
          <label style={s.label(dark)}>Name</label>
          <input className="brew-input" style={s.input(dark)} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Partner full name" />
          <label style={s.label(dark)}>Ownership %</label>
          <input className="brew-input" style={s.input(dark)} type="number" value={form.percentage} onChange={e => setForm({ ...form, percentage: e.target.value })} placeholder="e.g. 50" />
          <label style={s.label(dark)}>Committed Amount ($)</label>
          <input className="brew-input" style={s.input(dark)} type="number" value={form.committed} onChange={e => setForm({ ...form, committed: e.target.value })} placeholder="e.g. 35000" />
          <label style={s.label(dark)}>Color</label>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {COLORS.map(c => (
              <div key={c} onClick={() => setForm({ ...form, color: c })} style={{ width: 28, height: 28, borderRadius: "50%", background: c, cursor: "pointer", border: form.color === c ? "3px solid white" : "3px solid transparent", boxShadow: form.color === c ? `0 0 0 2px ${c}` : "none" }} />
            ))}
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── CONTRIBUTIONS ────────────────────────────────────────────────────────────
function Contributions({ dark, partners, contribs, setContribs, partnerStats, showToast, isAdmin }) {
  const [modal, setModal] = useState(false);
  const [filter, setFilter] = useState("all");
  const emptyF = { partnerId: partners[0]?.id, date: new Date().toISOString().slice(0,10), amount: "", method: "Bank Transfer", notes: "" };
  const [form, setForm] = useState(emptyF);

  const filtered = filter === "all" ? contribs : contribs.filter(c => c.partnerId === filter);
  const sorted = [...filtered].sort((a, b) => new Date(b.date) - new Date(a.date));

  const save = () => {
    if (!form.partnerId || !form.amount || !form.date) return;
    setContribs([...contribs, { ...form, id: uid(), amount: Number(form.amount) }]);
    setModal(false); showToast("Contribution recorded");
  };
  const del = (id) => { setContribs(contribs.filter(c => c.id !== id)); showToast("Entry removed"); };

  return (
    <div style={s.page}>
      <PageHeader dark={dark} title="Contributions" sub="Track incoming partner payments" action={isAdmin && <button style={s.primaryBtn} onClick={() => { setForm(emptyF); setModal(true); }}>+ Record Payment</button>} />

      {/* Quick stats */}
      <div style={s.kpiGrid}>
        {partnerStats.map(p => (
          <div key={p.id} style={{ ...s.card(dark), borderLeft: `4px solid ${p.color}` }}>
            <div style={{ fontSize: 13, color: dark ? "#8a8070" : "#9a8a7a", marginBottom: 4 }}>{p.name.split(" ")[0]}</div>
            <div style={{ fontSize: 20, fontWeight: 700, color: dark ? "#f0ede8" : "#1a1512" }}>{fmt(p.paid)}</div>
            <div style={{ fontSize: 12, color: p.remaining > 0 ? "#E09060" : "#7BA87B", marginTop: 4 }}>
              {p.remaining > 0 ? `Owes ${fmt(p.remaining)}` : "✓ Fully paid"}
            </div>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
        <button style={s.chip(dark, filter === "all")} onClick={() => setFilter("all")}>All</button>
        {partners.map(p => <button key={p.id} style={s.chip(dark, filter === p.id)} onClick={() => setFilter(p.id)}>{p.name.split(" ")[0]}</button>)}
      </div>

      {/* Table */}
      <div style={s.card(dark)}>
        {sorted.length === 0
          ? <div style={s.empty(dark)}>No contributions yet</div>
          : sorted.map(c => {
              const partner = partners.find(p => p.id === c.partnerId);
              return (
                <div key={c.id} style={s.txRow(dark)}>
                  <div style={{ width: 8, height: 40, borderRadius: 4, background: partner?.color ?? "#888", flexShrink: 0 }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 600, color: dark ? "#f0ede8" : "#1a1512" }}>{partner?.name}</div>
                    <div style={{ fontSize: 12, color: dark ? "#7a7060" : "#9a8a7a" }}>{fmtDate(c.date)} · {c.method}{c.notes ? ` · ${c.notes}` : ""}</div>
                  </div>
                  <div style={{ fontWeight: 700, color: "#7BA87B", fontSize: 16 }}>+{fmt(c.amount)}</div>
                  {isAdmin && <button style={{ ...s.iconBtn(dark), fontSize: 14, color: "#e07070" }} onClick={() => del(c.id)}>✕</button>}
                </div>
              );
            })
        }
      </div>

      {modal && (
        <Modal dark={dark} title="Record Payment" onClose={() => setModal(false)} onSave={save}>
          <label style={s.label(dark)}>Partner</label>
          <select className="brew-input" style={s.input(dark)} value={form.partnerId} onChange={e => setForm({ ...form, partnerId: e.target.value })}>
            {partners.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <label style={s.label(dark)}>Date</label>
          <input className="brew-input" style={s.input(dark)} type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />
          <label style={s.label(dark)}>Amount ($)</label>
          <input className="brew-input" style={s.input(dark)} type="number" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} placeholder="0" />
          <label style={s.label(dark)}>Payment Method</label>
          <select className="brew-input" style={s.input(dark)} value={form.method} onChange={e => setForm({ ...form, method: e.target.value })}>
            {PAYMENT_METHODS.map(m => <option key={m}>{m}</option>)}
          </select>
          <label style={s.label(dark)}>Notes</label>
          <input className="brew-input" style={s.input(dark)} value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="Optional note" />
        </Modal>
      )}
    </div>
  );
}

// ─── EXPENSES ─────────────────────────────────────────────────────────────────
function Expenses({ dark, expenses, setExpenses, showToast, isAdmin }) {
  const [modal, setModal]     = useState(false);
  const [filter, setFilter]   = useState("all");
  const [search, setSearch]   = useState("");
  const emptyF = { title: "", category: EXPENSE_CATEGORIES[0], amount: "", date: new Date().toISOString().slice(0,10), notes: "" };
  const [form, setForm] = useState(emptyF);

  const filtered = expenses
    .filter(e => filter === "all" || e.category === filter)
    .filter(e => !search || e.title.toLowerCase().includes(search.toLowerCase()) || e.notes.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  const catTotal = EXPENSE_CATEGORIES.reduce((acc, cat) => {
    acc[cat] = expenses.filter(e => e.category === cat).reduce((s, e) => s + e.amount, 0);
    return acc;
  }, {});

  const save = () => {
    if (!form.title || !form.amount) return;
    setExpenses([...expenses, { ...form, id: uid(), amount: Number(form.amount) }]);
    setModal(false); showToast("Expense added");
  };
  const del = (id) => { setExpenses(expenses.filter(e => e.id !== id)); showToast("Expense removed"); };

  const CAT_ICONS = { Equipment:"🔧", Rent:"🏠", Deposit:"🔑", Renovation:"🏗️", "Coffee Machine":"☕", Furniture:"🪑", Marketing:"📣", Miscellaneous:"📦" };

  return (
    <div style={s.page}>
      <PageHeader dark={dark} title="Expenses" sub="Track café setup and operating costs" action={isAdmin && <button style={s.primaryBtn} onClick={() => { setForm(emptyF); setModal(true); }}>+ Add Expense</button>} />

      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        <input className="brew-input" style={{ ...s.input(dark), flex: 1, marginBottom: 0 }} placeholder="🔍 Search expenses…" value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 20 }}>
        <button style={s.chip(dark, filter === "all")} onClick={() => setFilter("all")}>All</button>
        {EXPENSE_CATEGORIES.filter(c => catTotal[c] > 0).map(c => (
          <button key={c} style={s.chip(dark, filter === c)} onClick={() => setFilter(c)}>{CAT_ICONS[c]} {c}</button>
        ))}
      </div>

      <div style={s.card(dark)}>
        {filtered.length === 0
          ? <div style={s.empty(dark)}>No expenses found</div>
          : filtered.map(e => (
            <div key={e.id} style={s.txRow(dark)}>
              <span style={{ fontSize: 22 }}>{CAT_ICONS[e.category] ?? "📦"}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: dark ? "#f0ede8" : "#1a1512" }}>{e.title}</div>
                <div style={{ fontSize: 12, color: dark ? "#7a7060" : "#9a8a7a" }}>{fmtDate(e.date)} · {e.category}{e.notes ? ` · ${e.notes}` : ""}</div>
              </div>
              <div style={{ fontWeight: 700, color: "#E07070", fontSize: 16 }}>−{fmt(e.amount)}</div>
              {isAdmin && <button style={{ ...s.iconBtn(dark), fontSize: 14, color: "#e07070" }} onClick={() => del(e.id)}>✕</button>}
            </div>
          ))
        }
        {filtered.length > 0 && (
          <div style={{ borderTop: `1px solid ${dark ? "#2a2420" : "#ede5da"}`, paddingTop: 14, marginTop: 8, display: "flex", justifyContent: "space-between" }}>
            <span style={{ fontWeight: 600, color: dark ? "#8a8070" : "#9a8a7a", fontSize: 14 }}>Total ({filtered.length} items)</span>
            <span style={{ fontWeight: 700, color: "#E07070", fontSize: 16 }}>{fmt(filtered.reduce((s, e) => s + e.amount, 0))}</span>
          </div>
        )}
      </div>

      {modal && (
        <Modal dark={dark} title="Add Expense" onClose={() => setModal(false)} onSave={save}>
          <label style={s.label(dark)}>Title</label>
          <input className="brew-input" style={s.input(dark)} value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Expense description" />
          <label style={s.label(dark)}>Category</label>
          <select className="brew-input" style={s.input(dark)} value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
            {EXPENSE_CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
          <label style={s.label(dark)}>Amount ($)</label>
          <input className="brew-input" style={s.input(dark)} type="number" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} placeholder="0" />
          <label style={s.label(dark)}>Date</label>
          <input className="brew-input" style={s.input(dark)} type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />
          <label style={s.label(dark)}>Notes</label>
          <input className="brew-input" style={s.input(dark)} value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="Optional notes" />
        </Modal>
      )}
    </div>
  );
}

// ─── HISTORY ──────────────────────────────────────────────────────────────────
function History({ dark, partners, contribs, expenses }) {
  const [search, setSearch] = useState("");
  const [type, setType]     = useState("all");

  const all = [
    ...contribs.map(c => ({ ...c, _type: "contribution", _label: partners.find(p => p.id === c.partnerId)?.name ?? "Unknown", _color: partners.find(p => p.id === c.partnerId)?.color })),
    ...expenses.map(e => ({ ...e, _type: "expense", _label: e.title, _color: "#E07070" })),
  ].sort((a, b) => new Date(b.date) - new Date(a.date));

  const filtered = all
    .filter(x => type === "all" || x._type === type)
    .filter(x => !search || x._label.toLowerCase().includes(search.toLowerCase()) || (x.notes ?? "").toLowerCase().includes(search.toLowerCase()));

  return (
    <div style={s.page}>
      <PageHeader dark={dark} title="Transaction History" sub="Full audit log of all activity" />

      <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
        <input className="brew-input" style={{ ...s.input(dark), flex: 1, marginBottom: 0, minWidth: 180 }} placeholder="🔍 Search…" value={search} onChange={e => setSearch(e.target.value)} />
        <div style={{ display: "flex", gap: 8 }}>
          {["all","contribution","expense"].map(t => (
            <button key={t} style={s.chip(dark, type === t)} onClick={() => setType(t)}>
              {t === "all" ? "All" : t === "contribution" ? "📥 Contributions" : "📤 Expenses"}
            </button>
          ))}
        </div>
      </div>

      <div style={s.card(dark)}>
        <div style={{ fontSize: 13, color: dark ? "#7a7060" : "#9a8a7a", marginBottom: 16 }}>{filtered.length} records</div>
        {filtered.length === 0
          ? <div style={s.empty(dark)}>No records match your search</div>
          : filtered.map((item, i) => (
            <div key={i} style={s.txRow(dark)}>
              <span style={{ fontSize: 20 }}>{item._type === "contribution" ? "📥" : "📤"}</span>
              <div style={{ width: 4, height: 36, borderRadius: 2, background: item._color ?? "#888", flexShrink: 0 }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: dark ? "#f0ede8" : "#1a1512" }}>{item._label}</div>
                <div style={{ fontSize: 12, color: dark ? "#7a7060" : "#9a8a7a" }}>
                  {fmtDate(item.date)}
                  {item._type === "contribution" && ` · ${item.method}`}
                  {item._type === "expense" && ` · ${item.category}`}
                  {item.notes ? ` · ${item.notes}` : ""}
                </div>
              </div>
              <div style={{ fontWeight: 700, fontSize: 15, color: item._type === "contribution" ? "#7BA87B" : "#E07070" }}>
                {item._type === "contribution" ? "+" : "−"}{fmt(item.amount)}
              </div>
            </div>
          ))
        }
      </div>
    </div>
  );
}

// ─── SHARED COMPONENTS ────────────────────────────────────────────────────────
function PageHeader({ dark, title, sub, action }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 28, flexWrap: "wrap", gap: 12 }}>
      <div>
        <h1 style={{ margin: 0, fontSize: 28, fontWeight: 700, color: dark ? "#f0ede8" : "#1a1512", fontFamily: "'DM Serif Display', Georgia, serif" }}>{title}</h1>
        <p style={{ margin: "4px 0 0", fontSize: 14, color: dark ? "#7a7060" : "#9a8a7a" }}>{sub}</p>
      </div>
      {action}
    </div>
  );
}

function KpiCard({ dark, label, value, icon, color, sub }) {
  return (
    <div style={{ ...s.card(dark), borderTop: `3px solid ${color}` }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div style={{ fontSize: 12, color: dark ? "#8a8070" : "#9a8a7a", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>{label}</div>
          <div style={{ fontSize: 26, fontWeight: 700, color: dark ? "#f0ede8" : "#1a1512", fontFamily: "'DM Serif Display', Georgia, serif" }}>{value}</div>
          {sub && <div style={{ fontSize: 12, color: dark ? "#7a7060" : "#9a8a7a", marginTop: 4 }}>{sub}</div>}
        </div>
        <div style={{ fontSize: 28 }}>{icon}</div>
      </div>
    </div>
  );
}

function StatMini({ dark, label, value, accent }) {
  return (
    <div style={{ background: dark ? "#141210" : "#f8f4ef", borderRadius: 10, padding: "12px 14px" }}>
      <div style={{ fontSize: 11, color: dark ? "#7a7060" : "#9a8a7a", marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: 16, fontWeight: 700, color: accent ?? (dark ? "#f0ede8" : "#1a1512") }}>{value}</div>
    </div>
  );
}

function Modal({ dark, title, onClose, onSave, children }) {
  return (
    <div style={s.modalOverlay}>
      <div style={s.modalBox(dark)}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <div style={{ fontSize: 20, fontWeight: 700, color: dark ? "#f0ede8" : "#1a1512", fontFamily: "'DM Serif Display'" }}>{title}</div>
          <button style={{ ...s.iconBtn(dark), fontSize: 18 }} onClick={onClose}>✕</button>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>{children}</div>
        <div style={{ display: "flex", gap: 10, marginTop: 24 }}>
          <button style={{ ...s.outlineBtn(dark), flex: 1 }} onClick={onClose}>Cancel</button>
          <button style={{ ...s.primaryBtn, flex: 1 }} onClick={onSave}>Save</button>
        </div>
      </div>
    </div>
  );
}

function Toast({ msg, type, dark }) {
  return (
    <div style={{ position: "fixed", bottom: 24, left: "50%", transform: "translateX(-50%)", background: type === "error" ? "#7a2020" : "#2a3d2a", color: "#f0ede8", padding: "12px 24px", borderRadius: 12, fontSize: 14, fontWeight: 500, zIndex: 9999, boxShadow: "0 8px 24px rgba(0,0,0,0.4)", animation: "slideUp 0.3s ease" }}>
      {type === "error" ? "⚠️" : "✓"} {msg}
    </div>
  );
}

// ─── NAV ICONS ────────────────────────────────────────────────────────────────
const navIcon = (v) => ({ dashboard: "◈", partners: "◎", contributions: "⇧", expenses: "⇩", history: "≡" }[v] ?? "•");

// ─── STYLES ───────────────────────────────────────────────────────────────────
const s = {
  app: (dark) => ({
    display: "flex", minHeight: "100vh",
    background: dark ? "#0f0d0b" : "#f5f0ea",
    fontFamily: "'DM Sans', system-ui, sans-serif",
    color: dark ? "#f0ede8" : "#1a1512",
  }),
  sidebar: (dark, open) => ({
    width: 230, flexShrink: 0, background: dark ? "#111009" : "#faf7f2",
    borderRight: `1px solid ${dark ? "#1e1c18" : "#e8e0d5"}`,
    display: "flex", flexDirection: "column", padding: "24px 12px",
    position: "fixed", top: 0, left: 0, bottom: 0, zIndex: 100,
    transform: open ? "translateX(0)" : undefined,
    "@media (max-width: 768px)": { transform: open ? "translateX(0)" : "translateX(-100%)" },
    transition: "transform 0.3s ease",
    // Mobile: hidden by default, shown when open
    ...(typeof window !== "undefined" && window.innerWidth < 768 ? { transform: open ? "translateX(0)" : "translateX(-260px)" } : {}),
  }),
  brand: { display: "flex", alignItems: "center", gap: 10, padding: "0 10px", marginBottom: 32 },
  brandIcon: { fontSize: 26 },
  brandName: (dark) => ({ fontSize: 17, fontWeight: 700, color: dark ? "#f0ede8" : "#1a1512", fontFamily: "'DM Serif Display', Georgia, serif" }),
  brandSub: (dark) => ({ fontSize: 10, color: dark ? "#6a6050" : "#b0a090", textTransform: "uppercase", letterSpacing: "0.1em" }),
  navBtn: (dark, active) => ({
    display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "11px 12px",
    borderRadius: 10, border: "none", background: active ? (dark ? "#C8A88218" : "#C8A88218") : "transparent",
    color: active ? "#C8A882" : (dark ? "#8a8070" : "#7a6a5a"), fontSize: 14, fontWeight: active ? 600 : 400,
    cursor: "pointer", textAlign: "left", marginBottom: 2, transition: "all 0.15s",
    borderLeft: active ? "3px solid #C8A882" : "3px solid transparent",
  }),
  navIcon: { fontSize: 16, width: 20, textAlign: "center" },
  sidebarFooter: (dark) => ({
    borderTop: `1px solid ${dark ? "#1e1c18" : "#e8e0d5"}`, paddingTop: 16, display: "flex", alignItems: "center", gap: 8
  }),
  userBadge: (dark) => ({ display: "flex", alignItems: "center", gap: 8, flex: 1 }),
  avatar: { width: 30, height: 30, borderRadius: 8, background: "#C8A882", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, color: "#fff", flexShrink: 0 },
  iconBtn: (dark) => ({ background: "none", border: "none", cursor: "pointer", padding: "6px 8px", borderRadius: 8, color: dark ? "#8a8070" : "#7a6a5a", fontSize: 16 }),
  mobileHeader: (dark) => ({
    display: "none", position: "fixed", top: 0, left: 0, right: 0, height: 56, background: dark ? "#111009" : "#faf7f2",
    borderBottom: `1px solid ${dark ? "#1e1c18" : "#e8e0d5"}`, alignItems: "center", justifyContent: "space-between",
    padding: "0 16px", zIndex: 99,
    "@media (max-width: 768px)": { display: "flex" },
  }),
  hamburger: (dark) => ({ background: "none", border: "none", fontSize: 22, cursor: "pointer", color: dark ? "#f0ede8" : "#1a1512", padding: 4 }),
  overlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", zIndex: 99 },
  main: { marginLeft: 230, flex: 1, padding: "32px 28px", maxWidth: "calc(100% - 230px)", boxSizing: "border-box" },
  page: { maxWidth: 960, margin: "0 auto" },
  kpiGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, marginBottom: 24 },
  chartsRow: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 16, marginBottom: 24 },
  card: (dark) => ({
    background: dark ? "#161410" : "#ffffff",
    border: `1px solid ${dark ? "#211f1b" : "#e8e0d5"}`,
    borderRadius: 16, padding: "20px 22px",
    marginBottom: 16,
    boxShadow: dark ? "0 4px 20px rgba(0,0,0,0.3)" : "0 2px 12px rgba(0,0,0,0.06)",
  }),
  cardTitle: (dark) => ({ fontSize: 14, fontWeight: 600, color: dark ? "#8a8070" : "#9a8a7a", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 4 }),
  txRow: (dark) => ({
    display: "flex", alignItems: "center", gap: 12, padding: "12px 0",
    borderBottom: `1px solid ${dark ? "#1e1c16" : "#f0ebe3"}`,
  }),
  input: (dark) => ({
    width: "100%", padding: "11px 14px", borderRadius: 10, boxSizing: "border-box",
    border: `1px solid ${dark ? "#2a2820" : "#e0d8cc"}`,
    background: dark ? "#0f0d0b" : "#f8f4ef",
    color: dark ? "#f0ede8" : "#1a1512", fontSize: 14, marginBottom: 14, outline: "none",
  }),
  label: (dark) => ({ fontSize: 12, fontWeight: 600, color: dark ? "#7a7060" : "#9a8a7a", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 6, display: "block" }),
  primaryBtn: { background: "linear-gradient(135deg, #C8A882, #B89060)", color: "#fff", border: "none", borderRadius: 10, padding: "11px 22px", fontSize: 14, fontWeight: 600, cursor: "pointer", boxShadow: "0 4px 14px rgba(200,168,130,0.35)", transition: "opacity 0.15s" },
  outlineBtn: (dark) => ({ background: "none", border: `1px solid ${dark ? "#3a3628" : "#d0c8bc"}`, color: dark ? "#c0b8a8" : "#6a5a4a", borderRadius: 10, padding: "10px 18px", fontSize: 14, cursor: "pointer" }),
  dangerBtn: { background: "none", border: "1px solid #7a2020", color: "#e07070", borderRadius: 10, padding: "10px 18px", fontSize: 14, cursor: "pointer" },
  linkBtn: (dark) => ({ background: "none", border: "none", color: "#C8A882", fontSize: 13, cursor: "pointer", fontWeight: 600 }),
  chip: (dark, active) => ({
    padding: "6px 14px", borderRadius: 20, border: `1px solid ${active ? "#C8A882" : (dark ? "#2a2820" : "#ddd8cc")}`,
    background: active ? "#C8A88220" : "transparent", color: active ? "#C8A882" : (dark ? "#7a7060" : "#8a7a6a"),
    fontSize: 13, cursor: "pointer", fontWeight: active ? 600 : 400,
  }),
  empty: (dark) => ({ textAlign: "center", padding: "40px 0", color: dark ? "#6a6050" : "#b0a090", fontSize: 14 }),
  modalOverlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 },
  modalBox: (dark) => ({
    background: dark ? "#1a1612" : "#ffffff",
    border: `1px solid ${dark ? "#2a2420" : "#e0d8cc"}`,
    borderRadius: 20, padding: "28px 28px", width: "100%", maxWidth: 440,
    maxHeight: "90vh", overflowY: "auto",
    boxShadow: "0 32px 80px rgba(0,0,0,0.5)",
  }),
};

function globalStyles(dark) {
  return `
    @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=DM+Sans:wght@300;400;500;600;700&display=swap');
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { margin: 0; }
    ::-webkit-scrollbar { width: 4px; }
    ::-webkit-scrollbar-track { background: transparent; }
    ::-webkit-scrollbar-thumb { background: ${dark ? "#3a3628" : "#d0c8bc"}; border-radius: 4px; }
    .brew-input:focus { outline: none; border-color: #C8A882 !important; box-shadow: 0 0 0 3px rgba(200,168,130,0.15); }
    @keyframes slideUp { from { opacity:0; transform: translateX(-50%) translateY(20px); } to { opacity:1; transform: translateX(-50%) translateY(0); } }
    @media (max-width: 768px) {
      div[style*="margin-left: 230px"] { margin-left: 0 !important; max-width: 100% !important; padding: 80px 16px 24px !important; }
      aside { transform: translateX(-260px) !important; }
      aside[data-open="true"] { transform: translateX(0) !important; }
      header[data-mobile="true"] { display: flex !important; }
    }
  `;
}
