import { useState, useEffect, useCallback, createContext, useContext } from "react";
import { supabase } from "./lib/supabase";

// ─── DESIGN TOKENS ────────────────────────────────────────────────────────────
const G = {
  bg: "#0f0d0a", card: "#1a1612", cardHover: "#201c18",
  border: "#2a2420", borderGold: "#5a4a28",
  gold: "#a07830", goldBright: "#d4b878", goldMid: "#8a7850",
  text: "#c8b89a", textMuted: "#6a5a3a", textDim: "#4a3e2a",
  fontDisplay: "'Cinzel Decorative','Cinzel',serif",
  fontTitle: "'Cinzel','Times New Roman',serif",
  fontBody: "'IM Fell English',Georgia,serif",
  fontMono: "'Courier Prime','Courier New',monospace",
};
const TS = { fontFamily: G.fontTitle, color: G.goldBright };
const MS = { fontFamily: G.fontBody, color: G.textMuted };
const BS = { fontFamily: G.fontBody, color: G.text };

function genSlug(t) {
  return t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + "-" + Date.now().toString(36);
}

// ─── SHARED UI ────────────────────────────────────────────────────────────────
function Btn({ onClick, disabled, children, v = "default", sz = "md", style: ex = {} }) {
  const pad = sz === "sm" ? "0.28rem 0.65rem" : "0.44rem 1rem";
  const fs = sz === "sm" ? "0.67rem" : "0.74rem";
  const base = { fontFamily: G.fontTitle, fontSize: fs, letterSpacing: "0.1em", borderRadius: "2px", padding: pad, cursor: disabled ? "not-allowed" : "pointer", opacity: disabled ? 0.5 : 1, transition: "all 0.2s", display: "inline-flex", alignItems: "center", gap: "0.35rem", border: "1px solid" };
  const vs = {
    default: { background: "#1a1612", borderColor: G.borderGold, color: G.gold },
    danger: { background: "#1a0808", borderColor: "#5a2020", color: "#c05050" },
    ghost: { background: "transparent", borderColor: G.border, color: G.textMuted },
    success: { background: "#0a1a08", borderColor: "#3a6020", color: "#70c050" },
  };
  return <button onClick={onClick} disabled={disabled} style={{ ...base, ...vs[v], ...ex }}>{children}</button>;
}

function Inp({ value, onChange, placeholder, type = "text", style: ex = {} }) {
  return <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
    style={{ background: "#141210", border: `1px solid ${G.border}`, color: G.text, borderRadius: "2px", fontFamily: G.fontBody, fontSize: "0.9rem", padding: "0.44rem 0.7rem", width: "100%", outline: "none", ...ex }}
    onFocus={e => e.target.style.borderColor = G.borderGold} onBlur={e => e.target.style.borderColor = G.border} />;
}

function Txt({ value, onChange, placeholder, rows = 5 }) {
  return <textarea value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} rows={rows}
    style={{ background: "#141210", border: `1px solid ${G.border}`, color: G.text, borderRadius: "2px", fontFamily: G.fontBody, fontSize: "0.9rem", padding: "0.5rem 0.7rem", width: "100%", outline: "none", resize: "vertical" }}
    onFocus={e => e.target.style.borderColor = G.borderGold} onBlur={e => e.target.style.borderColor = G.border} />;
}

function Sel({ value, onChange, children, style: ex = {} }) {
  return <select value={value} onChange={e => onChange(e.target.value)}
    style={{ background: "#141210", border: `1px solid ${G.border}`, color: G.text, borderRadius: "2px", fontFamily: G.fontTitle, fontSize: "0.74rem", letterSpacing: "0.05em", padding: "0.44rem 0.7rem", width: "100%", outline: "none", ...ex }}>
    {children}
  </select>;
}

function Lbl({ children }) {
  return <div style={{ fontFamily: G.fontTitle, fontSize: "0.67rem", letterSpacing: "0.12em", color: G.textMuted, marginBottom: "0.3rem" }}>{children}</div>;
}

function Tag({ children, color }) {
  return <span style={{ fontFamily: G.fontTitle, fontSize: "0.61rem", letterSpacing: "0.08em", padding: "0.18rem 0.48rem", border: `1px solid ${color || G.borderGold}`, color: color || G.goldMid, borderRadius: "2px" }}>{children}</span>;
}

function Divider() {
  return <div style={{ textAlign: "center", color: G.textDim, margin: "1.5rem 0", fontFamily: G.fontTitle, letterSpacing: "0.3em", fontSize: "0.7rem" }}>✦ ✦ ✦</div>;
}

function OTitle({ children, size = "xl" }) {
  const sz = { sm: "1.3rem", md: "1.7rem", xl: "2.4rem" };
  return <h1 style={{ fontFamily: G.fontDisplay, color: G.goldBright, fontSize: sz[size], textAlign: "center", lineHeight: 1.2, textShadow: `0 0 30px ${G.gold}40` }}>{children}</h1>;
}

function Modal({ title, onClose, children, wide }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.87)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem" }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{ background: G.card, border: `1px solid ${G.borderGold}`, borderRadius: "2px", width: "100%", maxWidth: wide ? "56rem" : "36rem", maxHeight: "90vh", overflowY: "auto" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "1rem 1.5rem", borderBottom: `1px solid ${G.border}` }}>
          <div style={{ ...TS, fontSize: "0.88rem", letterSpacing: "0.15em" }}>{title}</div>
          <span onClick={onClose} style={{ color: G.textMuted, cursor: "pointer", fontSize: "1.2rem" }}>✕</span>
        </div>
        <div style={{ padding: "1.5rem" }}>{children}</div>
      </div>
    </div>
  );
}

function Empty({ icon, title, sub, action }) {
  return (
    <div style={{ textAlign: "center", padding: "4rem 2rem" }}>
      <div style={{ fontSize: "2.5rem", marginBottom: "1rem" }}>{icon}</div>
      <div style={{ ...TS, fontSize: "1.1rem", marginBottom: "0.5rem" }}>{title}</div>
      <div style={{ ...MS, fontSize: "0.9rem", fontStyle: "italic", marginBottom: "1.5rem" }}>{sub}</div>
      {action}
    </div>
  );
}

function Spinner() {
  return <div style={{ textAlign: "center", padding: "4rem", color: G.textMuted, fontFamily: G.fontTitle, letterSpacing: "0.2em", fontSize: "0.8rem" }}>⟳ CARREGANDO...</div>;
}

function ErrMsg({ msg }) {
  return msg ? <div style={{ background: "#1a0808", border: "1px solid #5a2020", color: "#c07070", fontFamily: G.fontBody, fontSize: "0.85rem", padding: "0.6rem 0.9rem", borderRadius: "2px", marginBottom: "1rem" }}>{msg}</div> : null;
}

// ─── IMAGE UPLOAD ─────────────────────────────────────────────────────────────
function ImageUpload({ value, onChange, label = "IMAGEM DE CAPA" }) {
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState(null);

  const upload = async e => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { setErr("Imagem muito grande (máx 5MB)"); return; }
    setUploading(true); setErr(null);
    try {
      const ext = file.name.split('.').pop();
      const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
      const { error: upErr } = await supabase.storage.from('wiki-images').upload(path, file);
      if (upErr) throw upErr;
      const { data: { publicUrl } } = supabase.storage.from('wiki-images').getPublicUrl(path);
      onChange(publicUrl);
    } catch (e) { setErr("Erro ao enviar. Verifique se o bucket 'wiki-images' foi criado."); }
    setUploading(false);
  };

  return (
    <div>
      <Lbl>{label}</Lbl>
      {value && <img src={value} alt="" style={{ maxWidth: "100%", maxHeight: "160px", objectFit: "cover", borderRadius: "2px", marginBottom: "0.6rem", display: "block", border: `1px solid ${G.borderGold}` }} />}
      <label style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", cursor: uploading ? "not-allowed" : "pointer", fontFamily: G.fontTitle, fontSize: "0.72rem", letterSpacing: "0.1em", padding: "0.38rem 0.8rem", background: "#1a1612", border: `1px solid ${G.border}`, color: G.textMuted, borderRadius: "2px", opacity: uploading ? 0.6 : 1 }}>
        {uploading ? "⟳ Enviando..." : "🖼 Escolher imagem"}
        <input type="file" accept="image/*" onChange={upload} disabled={uploading} style={{ display: "none" }} />
      </label>
      {value && !uploading && <Btn v="ghost" sz="sm" onClick={() => onChange(null)} style={{ marginLeft: "0.5rem" }}>✕ Remover</Btn>}
      <ErrMsg msg={err} />
    </div>
  );
}

// ─── AUTH CONTEXT ─────────────────────────────────────────────────────────────
const AuthCtx = createContext(null);

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const fetchProfile = async uid => {
    const { data } = await supabase.from('profiles').select('*').eq('id', uid).single();
    setProfile(data || null);
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) fetchProfile(session.user.id).finally(() => setAuthLoading(false));
      else setAuthLoading(false);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_, session) => {
      setUser(session?.user ?? null);
      if (session?.user) fetchProfile(session.user.id);
      else setProfile(null);
    });
    return () => subscription.unsubscribe();
  }, []);

  const isAdmin = profile?.role === 'admin';
  const isEditor = profile?.role === 'admin' || profile?.role === 'moderator';

  return (
    <AuthCtx.Provider value={{ user, profile, authLoading, isAdmin, isEditor,
      signIn: (e, p) => supabase.auth.signInWithPassword({ email: e, password: p }),
      signUp: (e, p) => supabase.auth.signUp({ email: e, password: p }),
      signOut: () => supabase.auth.signOut(),
      refreshProfile: () => user && fetchProfile(user.id),
    }}>
      {children}
    </AuthCtx.Provider>
  );
}
const useAuth = () => useContext(AuthCtx);

// ─── NAVIGATION ───────────────────────────────────────────────────────────────
function AppNav({ page, navigate }) {
  const { profile, isAdmin, isEditor, signOut } = useAuth();
  const links = [
    { id: "home", label: "Início" }, { id: "articles", label: "Registros" },
    { id: "timeline", label: "Crônicas" }, { id: "pantheon", label: "Panteão" },
    { id: "journal", label: "Journal" },
  ];
  return (
    <header style={{ background: "#0d0b08", borderBottom: `1px solid ${G.border}`, position: "sticky", top: 0, zIndex: 100 }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "0 1.5rem", display: "flex", alignItems: "center", justifyContent: "space-between", height: "56px", gap: "1rem" }}>
        <div onClick={() => navigate("home")} style={{ display: "flex", alignItems: "center", gap: "0.6rem", cursor: "pointer", flexShrink: 0 }}>
          <span style={{ color: G.gold, fontSize: "1.3rem" }}>🗄️</span>
          <span style={{ fontFamily: G.fontDisplay, color: G.goldBright, fontSize: "1.1rem", letterSpacing: "0.15em", textShadow: `0 0 20px ${G.gold}50` }}>O Arquivo</span>
        </div>
        <nav style={{ display: "flex", gap: "1.2rem", alignItems: "center", flexWrap: "wrap" }}>
          {links.map(l => (
            <span key={l.id} onClick={() => navigate(l.id)}
              style={{ fontFamily: G.fontTitle, color: page === l.id ? G.goldBright : G.goldMid, fontSize: "0.78rem", letterSpacing: "0.12em", cursor: "pointer", transition: "color 0.2s" }}
              onMouseEnter={e => e.currentTarget.style.color = G.goldBright}
              onMouseLeave={e => e.currentTarget.style.color = page === l.id ? G.goldBright : G.goldMid}>
              {l.label}
            </span>
          ))}
          {profile ? (
            <>
              {(isAdmin || isEditor) && <Btn sz="sm" onClick={() => navigate("admin")}>⚙ Admin</Btn>}
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <span style={{ fontFamily: G.fontTitle, fontSize: "0.65rem", color: isAdmin ? G.goldBright : G.textMuted, letterSpacing: "0.08em" }}>
                  {isAdmin ? "👑" : "🛡️"} {profile.display_name}
                </span>
                <Btn v="ghost" sz="sm" onClick={signOut}>Sair</Btn>
              </div>
            </>
          ) : (
            <Btn sz="sm" onClick={() => navigate("login")}>🔐 Entrar</Btn>
          )}
        </nav>
      </div>
    </header>
  );
}

// ─── LOGIN PAGE ───────────────────────────────────────────────────────────────
function LoginPage({ navigate }) {
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState(null);
  const [ok, setOk] = useState(null);

  const handle = async () => {
    setLoading(true); setErr(null); setOk(null);
    const fn = mode === "login" ? signIn : signUp;
    const { error } = await fn(email, pass);
    if (error) setErr(error.message === "Invalid login credentials" ? "Email ou senha incorretos." : error.message);
    else if (mode === "signup") setOk("Conta criada! Aguarde aprovação do administrador para editar conteúdo.");
    else navigate("home");
    setLoading(false);
  };

  return (
    <div style={{ minHeight: "80vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem" }}>
      <div style={{ background: G.card, border: `1px solid ${G.borderGold}`, borderRadius: "2px", padding: "2.5rem", width: "100%", maxWidth: "380px" }}>
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>🗄️</div>
          <OTitle size="sm">{mode === "login" ? "Acesso Restrito" : "Criar Conta"}</OTitle>
          <p style={{ ...MS, fontSize: "0.82rem", fontStyle: "italic", marginTop: "0.5rem" }}>
            {mode === "login" ? "Apenas administradores e moderadores." : "Sua conta precisará ser aprovada pelo admin."}
          </p>
        </div>
        <ErrMsg msg={err} />
        {ok && <div style={{ background: "#0a1a08", border: "1px solid #3a6020", color: "#70c050", fontFamily: G.fontBody, fontSize: "0.85rem", padding: "0.6rem 0.9rem", borderRadius: "2px", marginBottom: "1rem" }}>{ok}</div>}
        <div style={{ display: "grid", gap: "1rem" }}>
          <div><Lbl>EMAIL</Lbl><Inp value={email} onChange={setEmail} type="email" placeholder="seu@email.com" /></div>
          <div><Lbl>SENHA</Lbl><Inp value={pass} onChange={setPass} type="password" placeholder="••••••••" /></div>
          <Btn onClick={handle} disabled={loading || !email || !pass}>
            {loading ? "⟳ Aguarde..." : mode === "login" ? "🔐 Entrar" : "✦ Criar Conta"}
          </Btn>
        </div>
        <Divider />
        <div style={{ textAlign: "center" }}>
          <span style={{ ...MS, fontSize: "0.82rem", fontStyle: "italic" }}>
            {mode === "login" ? "Não tem conta? " : "Já tem conta? "}
          </span>
          <span onClick={() => { setMode(mode === "login" ? "signup" : "login"); setErr(null); setOk(null); }}
            style={{ fontFamily: G.fontTitle, fontSize: "0.7rem", color: G.goldMid, cursor: "pointer", letterSpacing: "0.08em" }}>
            {mode === "login" ? "Criar conta" : "Fazer login"}
          </span>
        </div>
      </div>
    </div>
  );
}

// ─── HOME PAGE ────────────────────────────────────────────────────────────────
function HomePage({ navigate }) {
  const [search, setSearch] = useState("");
  const [results, setResults] = useState([]);
  const [stats, setStats] = useState({ artigos: 0, divindades: 0, eventos: 0, personagens: 0 });
  const [categories, setCategories] = useState([]);
  const [recent, setRecent] = useState([]);
  const [catCounts, setCatCounts] = useState({});

  useEffect(() => {
    Promise.all([
      supabase.from('articles').select('id,category_id', { count: 'exact' }).eq('status', 'published'),
      supabase.from('deities').select('id', { count: 'exact' }),
      supabase.from('timeline_events').select('id', { count: 'exact' }),
      supabase.from('journal_characters').select('id', { count: 'exact' }),
      supabase.from('categories').select('*').order('order_num'),
      supabase.from('articles').select('id,slug,title,excerpt,category_id,categories(name,icon)').eq('status', 'published').order('created_at', { ascending: false }).limit(4),
    ]).then(([a, d, e, j, c, r]) => {
      setStats({ artigos: a.count || 0, divindades: d.count || 0, eventos: e.count || 0, personagens: j.count || 0 });
      setCategories(c.data || []);
      setRecent(r.data || []);
      const counts = {};
      (a.data || []).forEach(art => { counts[art.category_id] = (counts[art.category_id] || 0) + 1; });
      setCatCounts(counts);
    });
  }, []);

  useEffect(() => {
    if (!search.trim()) { setResults([]); return; }
    const t = setTimeout(async () => {
      const { data } = await supabase.from('articles').select('id,slug,title,excerpt,categories(name,icon)')
        .eq('status', 'published').or(`title.ilike.%${search}%,excerpt.ilike.%${search}%`).limit(8);
      setResults(data || []);
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  return (
    <div style={{ minHeight: "100vh", background: G.bg }}>
      <div style={{ background: "linear-gradient(180deg,#1a1208 0%,#0f0d0a 100%)", borderBottom: `1px solid ${G.border}`, padding: "5rem 1.5rem 4rem", textAlign: "center" }}>
        <div style={{ maxWidth: "700px", margin: "0 auto" }}>
          <div style={{ fontFamily: G.fontTitle, color: G.textMuted, fontSize: "0.7rem", letterSpacing: "0.3em", marginBottom: "1.5rem" }}>✦ REPOSITÓRIO DE CONHECIMENTO ✦</div>
          <OTitle>O Arquivo</OTitle>
          <p style={{ ...MS, fontStyle: "italic", fontSize: "1rem", marginTop: "1rem", marginBottom: "2.5rem", lineHeight: 1.8 }}>
            Todo conhecimento sobre o mundo encontra-se preservado aqui. Desde as eras mais sombrias até os dias atuais, cada registro foi cuidadosamente guardado para a posteridade.
          </p>
          <div style={{ position: "relative", maxWidth: "480px", margin: "0 auto" }}>
            <span style={{ position: "absolute", left: "0.8rem", top: "50%", transform: "translateY(-50%)", color: G.textMuted }}>🔍</span>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar nos registros..."
              style={{ background: "#141210", border: `1px solid ${G.borderGold}`, color: G.text, borderRadius: "2px", fontFamily: G.fontBody, fontSize: "0.95rem", padding: "0.7rem 0.8rem 0.7rem 2.3rem", width: "100%", outline: "none" }} />
          </div>
          {search && (
            <div style={{ maxWidth: "480px", margin: "0.5rem auto 0", background: G.card, border: `1px solid ${G.border}`, borderRadius: "2px", textAlign: "left" }}>
              {results.length === 0
                ? <div style={{ ...MS, padding: "1rem", fontStyle: "italic", fontSize: "0.85rem" }}>Nenhum resultado encontrado.</div>
                : results.map(a => (
                  <div key={a.id} onClick={() => navigate("article", { slug: a.slug })}
                    style={{ padding: "0.8rem 1rem", borderBottom: `1px solid ${G.border}`, cursor: "pointer", display: "flex", alignItems: "center", gap: "0.7rem" }}
                    onMouseEnter={e => e.currentTarget.style.background = G.cardHover}
                    onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                    <span>{a.categories?.icon || "📄"}</span>
                    <div>
                      <div style={{ ...TS, fontSize: "0.85rem" }}>{a.title}</div>
                      <div style={{ ...MS, fontSize: "0.75rem", fontStyle: "italic" }}>{a.excerpt?.slice(0, 60)}...</div>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      </div>

      <div style={{ maxWidth: "900px", margin: "0 auto", padding: "2rem 1.5rem 0" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "1rem" }}>
          {[{ label: "Registros", value: stats.artigos, icon: "📜" }, { label: "Divindades", value: stats.divindades, icon: "⚡" }, { label: "Eventos", value: stats.eventos, icon: "⚔️" }, { label: "Aventureiros", value: stats.personagens, icon: "🗡️" }].map(s => (
            <div key={s.label} style={{ background: G.card, border: `1px solid ${G.border}`, borderRadius: "2px", padding: "1rem", textAlign: "center" }}>
              <div style={{ fontSize: "1.5rem", marginBottom: "0.3rem" }}>{s.icon}</div>
              <div style={{ fontFamily: G.fontDisplay, color: G.goldBright, fontSize: "1.5rem" }}>{s.value}</div>
              <div style={{ ...MS, fontSize: "0.7rem", letterSpacing: "0.1em" }}>{s.label.toUpperCase()}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ maxWidth: "900px", margin: "0 auto", padding: "2.5rem 1.5rem" }}>
        <div style={{ ...TS, fontSize: "0.7rem", letterSpacing: "0.3em", marginBottom: "1.5rem", textAlign: "center" }}>✦ CATEGORIAS ✦</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "1rem" }}>
          {categories.map(cat => (
            <div key={cat.id} onClick={() => navigate("category", { id: cat.id })}
              style={{ background: G.card, border: `1px solid ${G.border}`, borderRadius: "2px", padding: "1.5rem", cursor: "pointer", transition: "all 0.2s" }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = G.borderGold; e.currentTarget.style.background = G.cardHover; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = G.border; e.currentTarget.style.background = G.card; }}>
              <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>{cat.icon}</div>
              <div style={{ ...TS, fontSize: "0.95rem", marginBottom: "0.3rem" }}>{cat.name}</div>
              <div style={{ ...MS, fontSize: "0.8rem", fontStyle: "italic", marginBottom: "0.8rem" }}>{cat.description}</div>
              <div style={{ fontFamily: G.fontTitle, fontSize: "0.65rem", color: G.textDim, letterSpacing: "0.1em" }}>{catCounts[cat.id] || 0} REGISTRO{catCounts[cat.id] !== 1 ? "S" : ""}</div>
            </div>
          ))}
        </div>
      </div>

      {recent.length > 0 && (
        <div style={{ maxWidth: "900px", margin: "0 auto", padding: "0 1.5rem 3rem" }}>
          <div style={{ ...TS, fontSize: "0.7rem", letterSpacing: "0.3em", marginBottom: "1.5rem", textAlign: "center" }}>✦ REGISTROS RECENTES ✦</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: "1rem" }}>
            {recent.map(a => (
              <div key={a.id} onClick={() => navigate("article", { slug: a.slug })}
                style={{ background: G.card, border: `1px solid ${G.border}`, borderTop: `2px solid ${G.gold}`, borderRadius: "2px", padding: "1.2rem", cursor: "pointer", transition: "all 0.2s" }}
                onMouseEnter={e => e.currentTarget.style.background = G.cardHover}
                onMouseLeave={e => e.currentTarget.style.background = G.card}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.5rem" }}>
                  <span style={{ fontSize: "0.9rem" }}>{a.categories?.icon}</span>
                  <span style={{ fontFamily: G.fontTitle, fontSize: "0.62rem", letterSpacing: "0.1em", color: G.textMuted }}>{a.categories?.name?.toUpperCase()}</span>
                </div>
                <div style={{ ...TS, fontSize: "1rem", marginBottom: "0.4rem" }}>{a.title}</div>
                <div style={{ ...MS, fontSize: "0.82rem", fontStyle: "italic" }}>{a.excerpt?.slice(0, 80)}...</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── ARTICLES LIST ────────────────────────────────────────────────────────────
function ArticlesPage({ navigate }) {
  const [articles, setArticles] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [cat, setCat] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      supabase.from('articles').select('id,slug,title,excerpt,tags,category_id,categories(name,icon)').eq('status', 'published').order('created_at', { ascending: false }),
      supabase.from('categories').select('*').order('order_num'),
    ]).then(([a, c]) => { setArticles(a.data || []); setCategories(c.data || []); setLoading(false); });
  }, []);

  const filtered = articles.filter(a =>
    (cat === "all" || a.category_id === cat) &&
    (!search || a.title.toLowerCase().includes(search.toLowerCase()) || (a.excerpt || "").toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div style={{ minHeight: "100vh", background: G.bg, padding: "2rem 1.5rem" }}>
      <div style={{ maxWidth: "900px", margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: "2.5rem" }}>
          <div style={{ fontFamily: G.fontTitle, color: G.textMuted, fontSize: "0.65rem", letterSpacing: "0.3em", marginBottom: "0.7rem" }}>✦ TODOS OS REGISTROS ✦</div>
          <OTitle>Registros do Arquivo</OTitle>
        </div>
        <div style={{ display: "flex", gap: "1rem", marginBottom: "1.5rem", flexWrap: "wrap" }}>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar registros..."
            style={{ flex: 1, minWidth: "200px", background: "#141210", border: `1px solid ${G.border}`, color: G.text, borderRadius: "2px", fontFamily: G.fontBody, fontSize: "0.9rem", padding: "0.5rem 0.8rem", outline: "none" }} />
          <select value={cat} onChange={e => setCat(e.target.value)}
            style={{ background: "#141210", border: `1px solid ${G.border}`, color: G.text, borderRadius: "2px", fontFamily: G.fontTitle, fontSize: "0.7rem", padding: "0.5rem 0.8rem", outline: "none" }}>
            <option value="all">Todas as categorias</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
          </select>
        </div>
        {loading ? <Spinner /> : filtered.length === 0
          ? <Empty icon="📜" title="Nenhum registro encontrado" sub="Os pergaminhos desta seção ainda aguardam ser escritos." />
          : <div style={{ display: "grid", gap: "0.8rem" }}>
            {filtered.map(a => (
              <div key={a.id} onClick={() => navigate("article", { slug: a.slug })}
                style={{ background: G.card, border: `1px solid ${G.border}`, borderLeft: `3px solid ${G.gold}`, borderRadius: "2px", padding: "1.2rem 1.5rem", cursor: "pointer", transition: "all 0.2s", display: "flex", gap: "1rem", alignItems: "flex-start" }}
                onMouseEnter={e => e.currentTarget.style.background = G.cardHover}
                onMouseLeave={e => e.currentTarget.style.background = G.card}>
                <span style={{ fontSize: "1.5rem", flexShrink: 0, marginTop: "0.1rem" }}>{a.categories?.icon}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.3rem", flexWrap: "wrap" }}>
                    <span style={{ ...TS, fontSize: "1rem" }}>{a.title}</span>
                    <span style={{ fontFamily: G.fontTitle, fontSize: "0.6rem", letterSpacing: "0.1em", color: G.textMuted }}>{a.categories?.name?.toUpperCase()}</span>
                  </div>
                  <div style={{ ...MS, fontSize: "0.83rem", fontStyle: "italic", marginBottom: "0.5rem" }}>{a.excerpt}</div>
                  {a.tags?.length > 0 && <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>{a.tags.map(t => <Tag key={t}>{t}</Tag>)}</div>}
                </div>
              </div>
            ))}
          </div>
        }
      </div>
    </div>
  );
}

// ─── CATEGORY PAGE ────────────────────────────────────────────────────────────
function CategoryPage({ params, navigate }) {
  const [cat, setCat] = useState(null);
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!params?.id) return;
    Promise.all([
      supabase.from('categories').select('*').eq('id', params.id).single(),
      supabase.from('articles').select('id,slug,title,excerpt,tags').eq('category_id', params.id).eq('status', 'published').order('created_at', { ascending: false }),
    ]).then(([c, a]) => { setCat(c.data); setArticles(a.data || []); setLoading(false); });
  }, [params?.id]);

  if (loading) return <Spinner />;
  if (!cat) return <div style={{ padding: "4rem", textAlign: "center", color: G.textMuted }}>Categoria não encontrada.</div>;

  return (
    <div style={{ minHeight: "100vh", background: G.bg, padding: "2rem 1.5rem" }}>
      <div style={{ maxWidth: "900px", margin: "0 auto" }}>
        <span onClick={() => navigate("articles")} style={{ fontFamily: G.fontTitle, color: G.textMuted, fontSize: "0.75rem", letterSpacing: "0.1em", cursor: "pointer", display: "inline-block", marginBottom: "2rem" }}>← Todos os Registros</span>
        <div style={{ textAlign: "center", marginBottom: "2.5rem" }}>
          <div style={{ fontSize: "3rem", marginBottom: "0.8rem" }}>{cat.icon}</div>
          <OTitle>{cat.name}</OTitle>
          <p style={{ ...MS, fontStyle: "italic", marginTop: "0.8rem" }}>{cat.description}</p>
        </div>
        {articles.length === 0
          ? <Empty icon={cat.icon} title="Nenhum registro nesta categoria" sub="Os pergaminhos ainda aguardam ser escritos." />
          : <div style={{ display: "grid", gap: "0.8rem" }}>
            {articles.map(a => (
              <div key={a.id} onClick={() => navigate("article", { slug: a.slug })}
                style={{ background: G.card, border: `1px solid ${G.border}`, borderTop: `2px solid ${G.gold}`, borderRadius: "2px", padding: "1.2rem 1.5rem", cursor: "pointer", transition: "all 0.2s" }}
                onMouseEnter={e => e.currentTarget.style.background = G.cardHover}
                onMouseLeave={e => e.currentTarget.style.background = G.card}>
                <div style={{ ...TS, fontSize: "1rem", marginBottom: "0.3rem" }}>{a.title}</div>
                <div style={{ ...MS, fontSize: "0.83rem", fontStyle: "italic", marginBottom: "0.5rem" }}>{a.excerpt}</div>
                {a.tags?.length > 0 && <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>{a.tags.map(t => <Tag key={t}>{t}</Tag>)}</div>}
              </div>
            ))}
          </div>
        }
      </div>
    </div>
  );
}

// ─── ARTICLE PAGE ─────────────────────────────────────────────────────────────
function ArticlePage({ params, navigate }) {
  const { isAdmin, isEditor } = useAuth();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [activeSection, setActiveSection] = useState(0);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState(null);

  const load = useCallback(async () => {
    if (!params?.slug) return;
    setLoading(true);
    const [{ data: a }, { data: c }] = await Promise.all([
      supabase.from('articles').select('*, categories(name,icon,id)').eq('slug', params.slug).single(),
      supabase.from('categories').select('*').order('order_num'),
    ]);
    setArticle(a); setCategories(c || []);
    setLoading(false);
  }, [params?.slug]);

  useEffect(() => { load(); }, [load]);

  const startEdit = () => {
    setForm({ ...article, tags: (article.tags || []).join(", "), sections: article.sections || [{ title: "Conteúdo", content: "" }] });
    setEditing(true);
  };

  const save = async () => {
    setSaving(true); setErr(null);
    const { error } = await supabase.from('articles').update({
      title: form.title, excerpt: form.excerpt, category_id: form.category_id,
      tags: (form.tags || "").split(",").map(t => t.trim()).filter(Boolean),
      sections: form.sections, cover_image_url: form.cover_image_url || null,
      status: form.status, updated_at: new Date().toISOString(),
    }).eq('id', article.id);
    if (error) setErr(error.message);
    else { await load(); setEditing(false); }
    setSaving(false);
  };

  const del = async () => {
    if (!confirm("Apagar este registro permanentemente?")) return;
    await supabase.from('articles').delete().eq('id', article.id);
    navigate("articles");
  };

  if (loading) return <Spinner />;
  if (!article) return <div style={{ padding: "4rem", textAlign: "center", color: G.textMuted }}>Registro não encontrado.</div>;

  const sections = article.sections || [{ title: "Conteúdo", content: article.content || "" }];
  const setF = k => v => setForm(f => ({ ...f, [k]: v }));

  if (editing) return (
    <div style={{ minHeight: "100vh", background: G.bg, padding: "2rem 1.5rem" }}>
      <div style={{ maxWidth: "800px", margin: "0 auto" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "2rem" }}>
          <div style={{ ...TS, fontSize: "0.8rem", letterSpacing: "0.2em" }}>✦ EDITANDO REGISTRO ✦</div>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <Btn v="ghost" onClick={() => setEditing(false)}>✕ Cancelar</Btn>
            <Btn onClick={save} disabled={saving}>{saving ? "⟳ Salvando..." : "💾 Salvar"}</Btn>
          </div>
        </div>
        <ErrMsg msg={err} />
        <div style={{ display: "grid", gap: "1rem" }}>
          <div><Lbl>TÍTULO</Lbl><Inp value={form.title || ""} onChange={setF("title")} /></div>
          <div><Lbl>RESUMO</Lbl><Inp value={form.excerpt || ""} onChange={setF("excerpt")} /></div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "1rem" }}>
            <div><Lbl>CATEGORIA</Lbl><Sel value={form.category_id || ""} onChange={setF("category_id")}>{categories.map(c => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}</Sel></div>
            <div><Lbl>STATUS</Lbl><Sel value={form.status || "published"} onChange={setF("status")}><option value="published">Publicado</option><option value="draft">Rascunho</option></Sel></div>
            <div><Lbl>TAGS (vírgula)</Lbl><Inp value={form.tags || ""} onChange={setF("tags")} placeholder="magia, lendário" /></div>
          </div>
          <ImageUpload value={form.cover_image_url} onChange={v => setF("cover_image_url")(v)} />
          <Divider />
          <div style={{ ...TS, fontSize: "0.75rem", letterSpacing: "0.2em" }}>SEÇÕES</div>
          {(form.sections || []).map((sec, i) => (
            <div key={i} style={{ background: "#141210", border: `1px solid ${G.border}`, borderRadius: "2px", padding: "1rem" }}>
              <div style={{ display: "flex", gap: "0.5rem", marginBottom: "0.7rem", alignItems: "center" }}>
                <Inp value={sec.title} onChange={v => setF("sections")(form.sections.map((x, j) => j === i ? { ...x, title: v } : x))} placeholder="Título da seção" />
                {form.sections.length > 1 && <Btn v="danger" sz="sm" onClick={() => setF("sections")(form.sections.filter((_, j) => j !== i))}>✕</Btn>}
              </div>
              <Txt value={sec.content} onChange={v => setF("sections")(form.sections.map((x, j) => j === i ? { ...x, content: v } : x))} rows={7} placeholder="Conteúdo..." />
            </div>
          ))}
          <Btn v="ghost" onClick={() => setF("sections")([...(form.sections || []), { title: "Nova Seção", content: "" }])}>➕ Adicionar Seção</Btn>
        </div>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", background: G.bg }}>
      {article.cover_image_url && <div style={{ height: "300px", background: `linear-gradient(180deg, transparent 50%, ${G.bg} 100%), url(${article.cover_image_url}) center/cover` }} />}
      <div style={{ background: article.cover_image_url ? "transparent" : "linear-gradient(180deg,#1a1208 0%,#0f0d0a 100%)", borderBottom: `1px solid ${G.border}`, padding: "2.5rem 1.5rem", marginTop: article.cover_image_url ? "-4rem" : 0 }}>
        <div style={{ maxWidth: "800px", margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.8rem", marginBottom: "1.5rem" }}>
            <span onClick={() => navigate("articles")} style={{ fontFamily: G.fontTitle, color: G.textMuted, fontSize: "0.73rem", letterSpacing: "0.08em", cursor: "pointer" }}>← Registros</span>
            <span style={{ color: G.textDim }}>›</span>
            <span onClick={() => navigate("category", { id: article.category_id })} style={{ fontFamily: G.fontTitle, color: G.textMuted, fontSize: "0.73rem", letterSpacing: "0.08em", cursor: "pointer" }}>{article.categories?.icon} {article.categories?.name}</span>
          </div>
          <h1 style={{ fontFamily: G.fontDisplay, color: G.goldBright, fontSize: "2.2rem", marginBottom: "1rem", textShadow: `0 0 20px ${G.gold}30` }}>{article.title}</h1>
          {article.excerpt && <p style={{ ...MS, fontStyle: "italic", fontSize: "1rem", marginBottom: "1.2rem" }}>{article.excerpt}</p>}
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", alignItems: "center" }}>
            {(article.tags || []).map(t => <Tag key={t}>{t}</Tag>)}
            {isEditor && (
              <div style={{ marginLeft: "auto", display: "flex", gap: "0.5rem" }}>
                <Btn sz="sm" onClick={startEdit}>✏ Editar</Btn>
                {isAdmin && <Btn sz="sm" v="danger" onClick={del}>🗑 Apagar</Btn>}
              </div>
            )}
          </div>
        </div>
      </div>
      <div style={{ maxWidth: "800px", margin: "0 auto", padding: "2rem 1.5rem", display: "flex", gap: "2rem" }}>
        {sections.length > 1 && (
          <aside style={{ width: "200px", flexShrink: 0 }}>
            <div style={{ position: "sticky", top: "70px" }}>
              <div style={{ fontFamily: G.fontTitle, fontSize: "0.62rem", letterSpacing: "0.2em", color: G.textMuted, marginBottom: "0.8rem" }}>ÍNDICE</div>
              {sections.map((sec, i) => (
                <div key={i} onClick={() => setActiveSection(i)}
                  style={{ fontFamily: G.fontBody, fontSize: "0.82rem", padding: "0.4rem 0.6rem", borderLeft: `2px solid ${i === activeSection ? G.gold : G.border}`, color: i === activeSection ? G.goldBright : G.textMuted, cursor: "pointer", marginBottom: "0.3rem", transition: "all 0.2s" }}>
                  {sec.title}
                </div>
              ))}
            </div>
          </aside>
        )}
        <div style={{ flex: 1 }}>
          {sections.length > 1 && <div style={{ ...TS, fontSize: "1.2rem", marginBottom: "1rem", paddingBottom: "0.7rem", borderBottom: `1px solid ${G.border}` }}>{sections[activeSection]?.title}</div>}
          <div style={{ ...BS, fontSize: "1rem", lineHeight: 1.9, whiteSpace: "pre-wrap" }}>{sections[activeSection]?.content}</div>
          {sections.length > 1 && (
            <div style={{ display: "flex", gap: "1rem", marginTop: "2rem", paddingTop: "1rem", borderTop: `1px solid ${G.border}` }}>
              {activeSection > 0 && <Btn v="ghost" onClick={() => setActiveSection(i => i - 1)}>← {sections[activeSection - 1]?.title}</Btn>}
              {activeSection < sections.length - 1 && <Btn onClick={() => setActiveSection(i => i + 1)} style={{ marginLeft: "auto" }}>{sections[activeSection + 1]?.title} →</Btn>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── TIMELINE ─────────────────────────────────────────────────────────────────
const TL_CAT = {
  politico: { label: "Político", color: "#7090c0", icon: "👑" }, guerra: { label: "Guerra", color: "#c07070", icon: "⚔️" },
  magia: { label: "Magia", color: "#9070c0", icon: "✨" }, descoberta: { label: "Descoberta", color: "#70c090", icon: "🔭" },
  nascimento: { label: "Nascimento", color: "#c0b070", icon: "⭐" }, morte: { label: "Morte", color: "#808080", icon: "💀" },
  fundacao: { label: "Fundação", color: "#c09050", icon: "🏛️" }, desastre: { label: "Desastre", color: "#c07030", icon: "🔥" },
  religioso: { label: "Religioso", color: "#8090c0", icon: "⚡" }, outro: { label: "Outro", color: "#8a7850", icon: "📜" },
};

function TimelinePage({ navigate }) {
  const [events, setEvents] = useState([]);
  const [eras, setEras] = useState([]);
  const [catFilter, setCatFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      supabase.from('timeline_events').select('*').order('year'),
      supabase.from('timeline_eras').select('*').order('start_year'),
    ]).then(([e, er]) => { setEvents(e.data || []); setEras(er.data || []); setLoading(false); });
  }, []);

  const filtered = events.filter(e => catFilter === "all" || e.category === catFilter);
  const getEra = y => eras.find(e => y >= e.start_year && (e.end_year === null || y <= e.end_year));
  const fmt = y => y < 0 ? `${Math.abs(y)} A.E.` : `${y} E.C.`;

  return (
    <div style={{ minHeight: "100vh", background: G.bg, padding: "2rem 1.5rem" }}>
      <div style={{ maxWidth: "900px", margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: "2.5rem" }}>
          <div style={{ fontFamily: G.fontTitle, color: G.textMuted, fontSize: "0.65rem", letterSpacing: "0.3em", marginBottom: "0.7rem" }}>✦ LINHA DO TEMPO ✦</div>
          <OTitle>Crônicas do Mundo</OTitle>
        </div>
        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginBottom: "2rem", justifyContent: "center" }}>
          <Btn sz="sm" v={catFilter === "all" ? "default" : "ghost"} onClick={() => setCatFilter("all")}>Todos</Btn>
          {Object.entries(TL_CAT).map(([k, v]) => <Btn key={k} sz="sm" v={catFilter === k ? "default" : "ghost"} onClick={() => setCatFilter(k)}>{v.icon} {v.label}</Btn>)}
        </div>
        {loading ? <Spinner /> : filtered.length === 0
          ? <Empty icon="⏳" title="Nenhum evento registrado" sub="A história ainda não foi escrita." action={<Btn onClick={() => navigate("admin")}>➕ Adicionar Evento</Btn>} />
          : <div style={{ position: "relative" }}>
            <div style={{ position: "absolute", left: "50%", top: 0, bottom: 0, width: "1px", background: G.borderGold, transform: "translateX(-50%)" }} />
            {filtered.map((ev, i) => {
              const c = TL_CAT[ev.category] || TL_CAT.outro;
              const era = getEra(ev.year);
              return (
                <div key={ev.id} style={{ display: "flex", justifyContent: i % 2 === 0 ? "flex-start" : "flex-end", marginBottom: "1.5rem", position: "relative" }}>
                  <div style={{ position: "absolute", left: "50%", top: "1.2rem", transform: "translateX(-50%)", width: "12px", height: "12px", borderRadius: "50%", background: c.color, border: `2px solid ${G.bg}`, zIndex: 1 }} />
                  <div style={{ width: "46%", background: G.card, border: `1px solid ${G.border}`, borderTop: `2px solid ${c.color}`, borderRadius: "2px", padding: "1rem 1.2rem" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.3rem" }}>
                      <span>{c.icon}</span>
                      <span style={{ fontFamily: G.fontTitle, fontSize: "0.62rem", letterSpacing: "0.1em", color: c.color }}>{c.label.toUpperCase()}</span>
                      <span style={{ marginLeft: "auto", fontFamily: G.fontMono, fontSize: "0.72rem", color: G.goldMid }}>{fmt(ev.year)}</span>
                    </div>
                    <div style={{ ...TS, fontSize: "0.95rem", marginBottom: "0.3rem" }}>{ev.title}</div>
                    {ev.description && <div style={{ ...MS, fontSize: "0.8rem", fontStyle: "italic" }}>{ev.description}</div>}
                    {era && <div style={{ marginTop: "0.5rem", fontFamily: G.fontTitle, fontSize: "0.6rem", letterSpacing: "0.1em", color: G.textDim, borderTop: `1px solid ${G.border}`, paddingTop: "0.4rem" }}>⌚ {era.name}</div>}
                  </div>
                </div>
              );
            })}
          </div>
        }
      </div>
    </div>
  );
}

// ─── PANTHEON ─────────────────────────────────────────────────────────────────
const ALIGN = {
  "leal-bom": { label: "Leal e Bom", color: "#4a9a3a" }, "neutro-bom": { label: "Neutro e Bom", color: "#3a7a30" },
  "caótico-bom": { label: "Caótico e Bom", color: "#7aaa3a" }, "leal-neutro": { label: "Leal e Neutro", color: "#5a6a7a" },
  "neutro": { label: "Neutro", color: "#8B7355" }, "caótico-neutro": { label: "Caótico e Neutro", color: "#7a6a5a" },
  "leal-mau": { label: "Leal e Mau", color: "#8B2020" }, "neutro-mau": { label: "Neutro e Mau", color: "#A03030" },
  "caótico-mau": { label: "Caótico e Mau", color: "#C04040" },
};
const DSTATUS = { ativo: { label: "Ativo", icon: "⭐", color: "#d4b878" }, morto: { label: "Morto", icon: "💀", color: "#c05050" }, adormecido: { label: "Adormecido", icon: "🌙", color: "#8090c0" }, desconhecido: { label: "Desconhecido", icon: "❓", color: "#6a5a3a" } };

function PantheonPage({ navigate }) {
  const [deities, setDeities] = useState([]);
  const [search, setSearch] = useState("");
  const [sf, setSf] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.from('deities').select('*').order('name').then(({ data }) => { setDeities(data || []); setLoading(false); });
  }, []);

  const filtered = deities.filter(d => (sf === "all" || d.status === sf) && (!search || d.name.toLowerCase().includes(search.toLowerCase()) || (d.pantheon || "").toLowerCase().includes(search.toLowerCase())));

  return (
    <div style={{ minHeight: "100vh", background: G.bg, padding: "2rem 1.5rem" }}>
      <div style={{ maxWidth: "900px", margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: "2.5rem" }}>
          <div style={{ fontFamily: G.fontTitle, color: G.textMuted, fontSize: "0.65rem", letterSpacing: "0.3em", marginBottom: "0.7rem" }}>✦ OS DEUSES ✦</div>
          <OTitle>Panteão</OTitle>
        </div>
        <div style={{ display: "flex", gap: "1rem", marginBottom: "1.5rem", flexWrap: "wrap" }}>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar divindades..."
            style={{ flex: 1, minWidth: "200px", background: "#141210", border: `1px solid ${G.border}`, color: G.text, borderRadius: "2px", fontFamily: G.fontBody, fontSize: "0.9rem", padding: "0.5rem 0.8rem", outline: "none" }} />
          <select value={sf} onChange={e => setSf(e.target.value)}
            style={{ background: "#141210", border: `1px solid ${G.border}`, color: G.text, borderRadius: "2px", fontFamily: G.fontTitle, fontSize: "0.7rem", padding: "0.5rem 0.8rem", outline: "none" }}>
            <option value="all">Todos os status</option>
            {Object.entries(DSTATUS).map(([k, v]) => <option key={k} value={k}>{v.icon} {v.label}</option>)}
          </select>
        </div>
        {loading ? <Spinner /> : filtered.length === 0
          ? <Empty icon="⚡" title="Nenhuma divindade registrada" sub="Os deuses ainda não foram catalogados." action={<Btn onClick={() => navigate("admin")}>➕ Adicionar Divindade</Btn>} />
          : <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "1rem" }}>
            {filtered.map(d => {
              const sc = DSTATUS[d.status] || DSTATUS.desconhecido;
              const ac = ALIGN[d.alignment] || ALIGN.neutro;
              const accent = d.color || ac.color;
              return (
                <div key={d.id} onClick={() => navigate("deity", { slug: d.slug })}
                  style={{ background: G.card, border: `1px solid ${G.border}`, borderTop: `3px solid ${accent}`, borderRadius: "2px", padding: "1.2rem", cursor: "pointer", transition: "all 0.2s" }}
                  onMouseEnter={e => e.currentTarget.style.background = G.cardHover}
                  onMouseLeave={e => e.currentTarget.style.background = G.card}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.5rem" }}>
                    {d.image_url
                      ? <img src={d.image_url} alt={d.name} style={{ width: "42px", height: "42px", borderRadius: "50%", objectFit: "cover", border: `1px solid ${accent}50` }} />
                      : <div style={{ width: "42px", height: "42px", borderRadius: "50%", background: `${accent}25`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: G.fontDisplay, color: accent, fontSize: "1.1rem" }}>{d.name.charAt(0)}</div>}
                    <span style={{ fontSize: "0.8rem" }}>{sc.icon}</span>
                  </div>
                  <div style={{ ...TS, fontSize: "0.95rem", marginBottom: "0.2rem" }}>{d.name}</div>
                  {d.title && <div style={{ ...MS, fontSize: "0.78rem", fontStyle: "italic", marginBottom: "0.5rem" }}>{d.title}</div>}
                  {d.pantheon && <div style={{ fontFamily: G.fontTitle, fontSize: "0.6rem", letterSpacing: "0.1em", color: G.textDim, marginBottom: "0.5rem" }}>{d.pantheon.toUpperCase()}</div>}
                  {d.domains?.length > 0 && <div style={{ display: "flex", gap: "0.3rem", flexWrap: "wrap" }}>{d.domains.slice(0, 3).map(dm => <Tag key={dm} color={accent}>{dm}</Tag>)}</div>}
                </div>
              );
            })}
          </div>
        }
      </div>
    </div>
  );
}

function DeityPage({ params, navigate }) {
  const { isAdmin, isEditor } = useAuth();
  const [deity, setDeity] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState(null);

  const load = useCallback(async () => {
    if (!params?.slug) return;
    const { data } = await supabase.from('deities').select('*').eq('slug', params.slug).single();
    setDeity(data); setLoading(false);
  }, [params?.slug]);

  useEffect(() => { load(); }, [load]);

  const save = async () => {
    setSaving(true); setErr(null);
    const { error } = await supabase.from('deities').update({
      ...form, domains: (form.domains_str || "").split(",").map(d => d.trim()).filter(Boolean),
      updated_at: new Date().toISOString(),
    }).eq('id', deity.id);
    if (error) setErr(error.message);
    else { await load(); setEditing(false); }
    setSaving(false);
  };

  const del = async () => {
    if (!confirm("Apagar esta divindade?")) return;
    await supabase.from('deities').delete().eq('id', deity.id);
    navigate("pantheon");
  };

  if (loading) return <Spinner />;
  if (!deity) return <div style={{ padding: "4rem", textAlign: "center", color: G.textMuted }}>Divindade não encontrada.</div>;

  const sc = DSTATUS[deity.status] || DSTATUS.desconhecido;
  const ac = ALIGN[deity.alignment] || ALIGN.neutro;
  const accent = deity.color || ac.color;
  const setF = k => v => setForm(f => ({ ...f, [k]: v }));

  if (editing) {
    const F = form;
    return (
      <div style={{ minHeight: "100vh", background: G.bg, padding: "2rem 1.5rem" }}>
        <div style={{ maxWidth: "700px", margin: "0 auto" }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "2rem" }}>
            <div style={{ ...TS, fontSize: "0.8rem", letterSpacing: "0.2em" }}>✦ EDITANDO DIVINDADE ✦</div>
            <div style={{ display: "flex", gap: "0.5rem" }}><Btn v="ghost" onClick={() => setEditing(false)}>✕</Btn><Btn onClick={save} disabled={saving}>{saving ? "⟳" : "💾 Salvar"}</Btn></div>
          </div>
          <ErrMsg msg={err} />
          <div style={{ display: "grid", gap: "1rem" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
              <div><Lbl>NOME</Lbl><Inp value={F.name || ""} onChange={setF("name")} /></div>
              <div><Lbl>TÍTULO/EPÍTETO</Lbl><Inp value={F.title || ""} onChange={setF("title")} /></div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: "0.8rem" }}>
              <div><Lbl>PANTEÃO</Lbl><Inp value={F.pantheon || ""} onChange={setF("pantheon")} /></div>
              <div><Lbl>STATUS</Lbl><Sel value={F.status || "ativo"} onChange={setF("status")}>{Object.entries(DSTATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</Sel></div>
              <div><Lbl>ALINHAMENTO</Lbl><Sel value={F.alignment || "neutro"} onChange={setF("alignment")}>{Object.entries(ALIGN).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</Sel></div>
              <div><Lbl>COR HEX</Lbl><Inp value={F.color || ""} onChange={setF("color")} placeholder="#a07830" /></div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
              <div><Lbl>DOMÍNIOS (vírgula)</Lbl><Inp value={F.domains_str || ""} onChange={setF("domains_str")} placeholder="fogo, guerra" /></div>
              <div><Lbl>SÍMBOLO</Lbl><Inp value={F.symbol || ""} onChange={setF("symbol")} /></div>
            </div>
            <ImageUpload value={F.image_url} onChange={v => setF("image_url")(v)} label="IMAGEM DA DIVINDADE" />
            <div><Lbl>DESCRIÇÃO</Lbl><Txt value={F.description || ""} onChange={setF("description")} rows={4} /></div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
              <div><Lbl>DOGMAS</Lbl><Txt value={F.dogmas || ""} onChange={setF("dogmas")} rows={3} /></div>
              <div><Lbl>SEGUIDORES</Lbl><Txt value={F.followers || ""} onChange={setF("followers")} rows={3} /></div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
              <div><Lbl>APARÊNCIA</Lbl><Txt value={F.appearance || ""} onChange={setF("appearance")} rows={3} /></div>
              <div><Lbl>RELAÇÕES</Lbl><Txt value={F.relations || ""} onChange={setF("relations")} rows={3} /></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: G.bg }}>
      <div style={{ background: `linear-gradient(180deg,${accent}15 0%,#0f0d0a 100%)`, borderBottom: `1px solid ${G.border}`, padding: "2.5rem 1.5rem" }}>
        <div style={{ maxWidth: "800px", margin: "0 auto" }}>
          <span onClick={() => navigate("pantheon")} style={{ fontFamily: G.fontTitle, color: G.textMuted, fontSize: "0.73rem", letterSpacing: "0.08em", cursor: "pointer", display: "block", marginBottom: "1.5rem" }}>← Panteão</span>
          <div style={{ display: "flex", gap: "1.5rem", alignItems: "flex-start" }}>
            {deity.image_url
              ? <img src={deity.image_url} alt={deity.name} style={{ width: "80px", height: "80px", borderRadius: "50%", objectFit: "cover", border: `2px solid ${accent}50`, flexShrink: 0 }} />
              : <div style={{ width: "80px", height: "80px", borderRadius: "50%", background: `${accent}20`, border: `2px solid ${accent}50`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: G.fontDisplay, color: accent, fontSize: "2rem", flexShrink: 0 }}>{deity.name.charAt(0)}</div>}
            <div style={{ flex: 1 }}>
              <h1 style={{ fontFamily: G.fontDisplay, color: G.goldBright, fontSize: "2rem", marginBottom: "0.3rem" }}>{deity.name}</h1>
              {deity.title && <div style={{ ...MS, fontStyle: "italic", fontSize: "1rem", marginBottom: "0.8rem" }}>{deity.title}</div>}
              <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", alignItems: "center" }}>
                {deity.pantheon && <Tag color={accent}>{deity.pantheon}</Tag>}
                <Tag color={sc.color}>{sc.icon} {sc.label}</Tag>
                <Tag color={ac.color}>{ac.label}</Tag>
                {(deity.domains || []).map(dm => <Tag key={dm} color={accent}>{dm}</Tag>)}
                {isEditor && (
                  <div style={{ marginLeft: "auto", display: "flex", gap: "0.5rem" }}>
                    <Btn sz="sm" onClick={() => { setForm({ ...deity, domains_str: (deity.domains || []).join(", ") }); setEditing(true); }}>✏ Editar</Btn>
                    {isAdmin && <Btn sz="sm" v="danger" onClick={del}>🗑</Btn>}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      <div style={{ maxWidth: "800px", margin: "0 auto", padding: "2rem 1.5rem" }}>
        {[["Descrição", deity.description], ["Dogmas & Mandamentos", deity.dogmas], ["Seguidores & Cultos", deity.followers], ["Aparência & Manifestação", deity.appearance], ["Relações com Outras Divindades", deity.relations]].filter(([, v]) => v).map(([label, content]) => (
          <div key={label} style={{ marginBottom: "2rem" }}>
            <div style={{ ...TS, fontSize: "0.8rem", letterSpacing: "0.2em", marginBottom: "1rem", paddingBottom: "0.5rem", borderBottom: `1px solid ${G.border}` }}>{label.toUpperCase()}</div>
            <div style={{ ...BS, lineHeight: 1.9, whiteSpace: "pre-wrap" }}>{content}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── JOURNAL ──────────────────────────────────────────────────────────────────
const MOOD = {
  esperançoso: { icon: "🌟" }, sombrio: { icon: "🌑" }, reflexivo: { icon: "💭" }, urgente: { icon: "⚡" },
  alegre: { icon: "☀️" }, melancólico: { icon: "🍂" }, assustado: { icon: "👁️" }, determinado: { icon: "🔥" }, neutro: { icon: "📝" },
};

function JournalPage({ navigate }) {
  const [chars, setChars] = useState([]);
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      supabase.from('journal_characters').select('*').order('name'),
      supabase.from('journal_entries').select('id,character_id,title').order('created_at', { ascending: false }),
    ]).then(([c, e]) => { setChars(c.data || []); setEntries(e.data || []); setLoading(false); });
  }, []);

  return (
    <div style={{ minHeight: "100vh", background: G.bg, padding: "2rem 1.5rem" }}>
      <div style={{ maxWidth: "900px", margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: "2.5rem" }}>
          <div style={{ fontFamily: G.fontTitle, color: G.textMuted, fontSize: "0.65rem", letterSpacing: "0.3em", marginBottom: "0.7rem" }}>✦ DIÁRIOS DOS AVENTUREIROS ✦</div>
          <OTitle>Journal</OTitle>
        </div>
        {loading ? <Spinner /> : chars.length === 0
          ? <Empty icon="📖" title="Nenhum personagem registrado" sub="Os aventureiros ainda não começaram a escrever seus diários." action={<Btn onClick={() => navigate("admin")}>➕ Adicionar Personagem</Btn>} />
          : <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: "1.5rem" }}>
            {chars.map(ch => {
              const charEntries = entries.filter(e => e.character_id === ch.id);
              const last = charEntries[0];
              const accent = ch.color || G.gold;
              return (
                <div key={ch.id} onClick={() => navigate("journalChar", { slug: ch.slug })}
                  style={{ background: G.card, border: `1px solid ${G.border}`, borderTop: `3px solid ${accent}`, borderRadius: "2px", padding: "1.5rem", cursor: "pointer", transition: "all 0.2s" }}
                  onMouseEnter={e => e.currentTarget.style.background = G.cardHover}
                  onMouseLeave={e => e.currentTarget.style.background = G.card}>
                  <div style={{ display: "flex", gap: "1rem", alignItems: "flex-start" }}>
                    {ch.image_url
                      ? <img src={ch.image_url} alt={ch.name} style={{ width: "48px", height: "48px", borderRadius: "50%", objectFit: "cover", border: `1px solid ${accent}40`, flexShrink: 0 }} />
                      : <div style={{ width: "48px", height: "48px", borderRadius: "50%", background: `${accent}20`, border: `1px solid ${accent}40`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: G.fontDisplay, color: accent, fontSize: "1.2rem", flexShrink: 0 }}>{ch.name.charAt(0)}</div>}
                    <div style={{ flex: 1 }}>
                      <div style={{ ...TS, fontSize: "1rem", marginBottom: "0.1rem" }}>{ch.name}</div>
                      {ch.role && <div style={{ fontFamily: G.fontTitle, fontSize: "0.65rem", letterSpacing: "0.1em", color: accent, marginBottom: "0.4rem" }}>{ch.role.toUpperCase()}</div>}
                      {ch.description && <div style={{ ...MS, fontSize: "0.8rem", fontStyle: "italic" }}>{ch.description}</div>}
                      <div style={{ marginTop: "0.8rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                        <span style={{ fontFamily: G.fontTitle, fontSize: "0.62rem", color: G.textDim }}>{charEntries.length} ENTR{charEntries.length !== 1 ? "ADAS" : "ADA"}</span>
                        {last && <span style={{ ...MS, fontSize: "0.75rem", fontStyle: "italic" }}>› {last.title}</span>}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        }
      </div>
    </div>
  );
}

function JournalCharPage({ params, navigate }) {
  const { isAdmin, isEditor } = useAuth();
  const [ch, setCh] = useState(null);
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [addModal, setAddModal] = useState(false);
  const [form, setForm] = useState({ title: "", content: "", in_game_date: "", session_number: "", mood: "neutro", location: "" });
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    if (!params?.slug) return;
    const [{ data: c }, { data: e }] = await Promise.all([
      supabase.from('journal_characters').select('*').eq('slug', params.slug).single(),
      supabase.from('journal_entries').select('*').eq('character_id', (await supabase.from('journal_characters').select('id').eq('slug', params.slug).single()).data?.id || '').order('session_number').order('created_at'),
    ]);
    // re-fetch after getting character id
    if (c) {
      const { data: en } = await supabase.from('journal_entries').select('*').eq('character_id', c.id).order('session_number', { nullsFirst: false }).order('created_at');
      setCh(c); setEntries(en || []);
    }
    setLoading(false);
  }, [params?.slug]);

  useEffect(() => { load(); }, [load]);

  const saveEntry = async () => {
    if (!ch || !form.title || !form.content) return;
    setSaving(true);
    const { error } = await supabase.from('journal_entries').insert({
      character_id: ch.id, title: form.title, content: form.content,
      in_game_date: form.in_game_date, session_number: form.session_number ? parseInt(form.session_number) : null,
      mood: form.mood, location: form.location,
    });
    if (!error) { await load(); setAddModal(false); setForm({ title: "", content: "", in_game_date: "", session_number: "", mood: "neutro", location: "" }); }
    setSaving(false);
  };

  const delEntry = async id => {
    if (!confirm("Apagar esta entrada?")) return;
    await supabase.from('journal_entries').delete().eq('id', id);
    setSelected(null); load();
  };

  if (loading) return <Spinner />;
  if (!ch) return <div style={{ padding: "4rem", textAlign: "center", color: G.textMuted }}>Personagem não encontrado.</div>;

  const accent = ch.color || G.gold;
  const entry = entries.find(e => e.id === selected);
  const setF = k => v => setForm(f => ({ ...f, [k]: v }));

  return (
    <div style={{ minHeight: "100vh", background: G.bg }}>
      <div style={{ background: `linear-gradient(180deg,${accent}10 0%,#0f0d0a 100%)`, borderBottom: `1px solid ${G.border}`, padding: "2rem 1.5rem" }}>
        <div style={{ maxWidth: "900px", margin: "0 auto" }}>
          <span onClick={() => navigate("journal")} style={{ fontFamily: G.fontTitle, color: G.textMuted, fontSize: "0.73rem", letterSpacing: "0.08em", cursor: "pointer", display: "block", marginBottom: "1rem" }}>← Journal</span>
          <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
            {ch.image_url
              ? <img src={ch.image_url} alt={ch.name} style={{ width: "60px", height: "60px", borderRadius: "50%", objectFit: "cover", border: `2px solid ${accent}50` }} />
              : <div style={{ width: "60px", height: "60px", borderRadius: "50%", background: `${accent}20`, border: `2px solid ${accent}50`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: G.fontDisplay, color: accent, fontSize: "1.5rem" }}>{ch.name.charAt(0)}</div>}
            <div>
              <h1 style={{ fontFamily: G.fontDisplay, color: G.goldBright, fontSize: "1.8rem" }}>{ch.name}</h1>
              {ch.role && <div style={{ fontFamily: G.fontTitle, fontSize: "0.65rem", letterSpacing: "0.1em", color: accent }}>{ch.role.toUpperCase()}</div>}
            </div>
            {isEditor && <Btn onClick={() => setAddModal(true)} style={{ marginLeft: "auto" }}>✒ Nova Entrada</Btn>}
          </div>
        </div>
      </div>
      <div style={{ maxWidth: "900px", margin: "0 auto", padding: "2rem 1.5rem", display: "flex", gap: "2rem" }}>
        <aside style={{ width: "220px", flexShrink: 0 }}>
          <div style={{ fontFamily: G.fontTitle, fontSize: "0.62rem", letterSpacing: "0.2em", color: G.textMuted, marginBottom: "0.8rem" }}>ENTRADAS ({entries.length})</div>
          {entries.length === 0
            ? <div style={{ ...MS, fontSize: "0.8rem", fontStyle: "italic" }}>Nenhuma entrada ainda.</div>
            : entries.map(e => {
              const mc = MOOD[e.mood] || MOOD.neutro;
              return (
                <div key={e.id} onClick={() => setSelected(e.id)}
                  style={{ padding: "0.7rem 0.8rem", border: `1px solid ${selected === e.id ? G.borderGold : G.border}`, background: selected === e.id ? G.cardHover : "transparent", borderRadius: "2px", marginBottom: "0.4rem", cursor: "pointer", transition: "all 0.2s" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.3rem", marginBottom: "0.2rem" }}>
                    <span style={{ fontSize: "0.8rem" }}>{mc.icon}</span>
                    {e.session_number && <span style={{ fontFamily: G.fontMono, fontSize: "0.6rem", color: G.textDim }}>S{e.session_number}</span>}
                  </div>
                  <div style={{ fontFamily: G.fontTitle, fontSize: "0.75rem", color: selected === e.id ? G.goldBright : G.text }}>{e.title}</div>
                  {e.in_game_date && <div style={{ fontFamily: G.fontMono, fontSize: "0.65rem", color: G.textDim, marginTop: "0.2rem" }}>{e.in_game_date}</div>}
                </div>
              );
            })}
        </aside>
        <div style={{ flex: 1 }}>
          {!entry
            ? <div style={{ ...MS, fontStyle: "italic", textAlign: "center", padding: "3rem 0" }}>Selecione uma entrada para lê-la.</div>
            : <div>
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "1.5rem" }}>
                <div>
                  <h2 style={{ fontFamily: G.fontDisplay, color: G.goldBright, fontSize: "1.5rem", marginBottom: "0.3rem" }}>{entry.title}</h2>
                  <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                    {entry.in_game_date && <Tag>{entry.in_game_date}</Tag>}
                    {entry.session_number && <Tag>Sessão {entry.session_number}</Tag>}
                    {entry.location && <Tag>{entry.location}</Tag>}
                  </div>
                </div>
                {isAdmin && <Btn sz="sm" v="danger" onClick={() => delEntry(entry.id)}>🗑</Btn>}
              </div>
              <div style={{ ...BS, lineHeight: 1.9, whiteSpace: "pre-wrap", fontStyle: "italic" }}>{entry.content}</div>
            </div>}
        </div>
      </div>
      {addModal && (
        <Modal title="✒ NOVA ENTRADA DE DIÁRIO" onClose={() => setAddModal(false)} wide>
          <div style={{ display: "grid", gap: "1rem" }}>
            <div><Lbl>TÍTULO *</Lbl><Inp value={form.title} onChange={setF("title")} placeholder="O Dia em que Tudo Mudou..." /></div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "1rem" }}>
              <div><Lbl>DATA IN-GAME</Lbl><Inp value={form.in_game_date} onChange={setF("in_game_date")} placeholder="15º do Mês das Cinzas" /></div>
              <div><Lbl>SESSÃO Nº</Lbl><Inp type="number" value={form.session_number} onChange={setF("session_number")} /></div>
              <div><Lbl>HUMOR</Lbl><Sel value={form.mood} onChange={setF("mood")}>{Object.entries(MOOD).map(([k, v]) => <option key={k} value={k}>{v.icon} {k}</option>)}</Sel></div>
            </div>
            <div><Lbl>LOCALIZAÇÃO</Lbl><Inp value={form.location} onChange={setF("location")} /></div>
            <div><Lbl>CONTEÚDO * (em primeira pessoa)</Lbl><Txt value={form.content} onChange={setF("content")} rows={10} placeholder="Hoje os deuses me testaram..." /></div>
            <div style={{ display: "flex", gap: "0.5rem", justifyContent: "flex-end" }}>
              <Btn v="ghost" onClick={() => setAddModal(false)}>Cancelar</Btn>
              <Btn onClick={saveEntry} disabled={saving || !form.title || !form.content}>{saving ? "⟳ Salvando..." : "💾 Salvar Entrada"}</Btn>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── ADMIN PAGE ───────────────────────────────────────────────────────────────
function AdminPage({ navigate }) {
  const { isAdmin, isEditor } = useAuth();
  const [tab, setTab] = useState("articles");
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [eras, setEras] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState(null);

  const loadTab = useCallback(async t => {
    setLoading(true); setItems([]);
    const map = {
      articles: () => supabase.from('articles').select('id,slug,title,status,category_id,categories(name,icon)').order('created_at', { ascending: false }),
      timeline: async () => {
        const [ev, er] = await Promise.all([supabase.from('timeline_events').select('*').order('year'), supabase.from('timeline_eras').select('*').order('start_year')]);
        setEras(er.data || []);
        return ev;
      },
      deities: () => supabase.from('deities').select('id,slug,name,status,pantheon,domains,color').order('name'),
      journal: () => supabase.from('journal_characters').select('id,slug,name,role,color').order('name'),
      users: () => supabase.from('profiles').select('*').order('created_at'),
    };
    const fn = map[t];
    if (!fn) { setLoading(false); return; }
    const { data } = await fn();
    setItems(data || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    supabase.from('categories').select('*').order('order_num').then(({ data }) => setCategories(data || []));
  }, []);

  useEffect(() => { loadTab(tab); }, [tab, loadTab]);

  if (!isEditor) return <div style={{ padding: "4rem", textAlign: "center", color: G.textMuted }}>Acesso restrito.</div>;

  const openForm = init => { setForm(init || {}); setErr(null); setShowForm(true); };
  const setF = k => v => setForm(f => ({ ...f, [k]: v }));
  const F = form;

  const saveArticle = async () => {
    if (!F.title || !F.content) return;
    setSaving(true); setErr(null);
    const slug = F.slug || genSlug(F.title);
    const obj = { slug, title: F.title, excerpt: F.excerpt || "", category_id: F.category_id || categories[0]?.id, tags: (F.tags || "").split(",").map(t => t.trim()).filter(Boolean), sections: [{ title: "Conteúdo", content: F.content }], status: F.status || "published", cover_image_url: F.cover_image_url || null };
    const { error } = F.id
      ? await supabase.from('articles').update({ ...obj, updated_at: new Date().toISOString() }).eq('id', F.id)
      : await supabase.from('articles').insert(obj);
    if (error) setErr(error.message);
    else { setShowForm(false); loadTab("articles"); }
    setSaving(false);
  };

  const saveEra = async () => {
    if (!F.name) return;
    setSaving(true);
    const obj = { name: F.name, description: F.description || "", start_year: parseInt(F.start_year) || 0, end_year: F.end_year ? parseInt(F.end_year) : null, color: F.color || G.gold };
    const { error } = F.id ? await supabase.from('timeline_eras').update(obj).eq('id', F.id) : await supabase.from('timeline_eras').insert(obj);
    if (error) setErr(error.message);
    else { setShowForm(false); loadTab("timeline"); }
    setSaving(false);
  };

  const saveEvent = async () => {
    if (!F.title || F.year === undefined || F.year === "") return;
    setSaving(true);
    const obj = { title: F.title, description: F.description || "", year: parseInt(F.year), month: F.month ? parseInt(F.month) : null, day: F.day ? parseInt(F.day) : null, category: F.category || "outro", importance: F.importance || "moderado", era_id: F.era_id || null, location: F.location || "", characters: F.characters || "" };
    const { error } = F.id ? await supabase.from('timeline_events').update({ ...obj, updated_at: new Date().toISOString() }).eq('id', F.id) : await supabase.from('timeline_events').insert(obj);
    if (error) setErr(error.message);
    else { setShowForm(false); loadTab("timeline"); }
    setSaving(false);
  };

  const saveDeity = async () => {
    if (!F.name) return;
    setSaving(true);
    const slug = F.slug || genSlug(F.name);
    const obj = { slug, name: F.name, title: F.title || "", pantheon: F.pantheon || "", domains: (F.domains_str || "").split(",").map(d => d.trim()).filter(Boolean), alignment: F.alignment || "neutro", symbol: F.symbol || "", status: F.status || "ativo", description: F.description || "", dogmas: F.dogmas || "", followers: F.followers || "", appearance: F.appearance || "", relations: F.relations || "", color: F.color || G.gold, image_url: F.image_url || null };
    const { error } = F.id ? await supabase.from('deities').update({ ...obj, updated_at: new Date().toISOString() }).eq('id', F.id) : await supabase.from('deities').insert(obj);
    if (error) setErr(error.message);
    else { setShowForm(false); loadTab("deities"); }
    setSaving(false);
  };

  const saveChar = async () => {
    if (!F.name) return;
    setSaving(true);
    const slug = F.slug || genSlug(F.name);
    const obj = { slug, name: F.name, role: F.role || "", description: F.description || "", color: F.color || G.gold, image_url: F.image_url || null, is_active: true };
    const { error } = F.id ? await supabase.from('journal_characters').update({ ...obj, updated_at: new Date().toISOString() }).eq('id', F.id) : await supabase.from('journal_characters').insert(obj);
    if (error) setErr(error.message);
    else { setShowForm(false); loadTab("journal"); }
    setSaving(false);
  };

  const updateUserRole = async (id, role) => {
    await supabase.from('profiles').update({ role }).eq('id', id);
    loadTab("users");
  };

  const delItem = async (table, id) => {
    if (!confirm("Apagar este item permanentemente?")) return;
    await supabase.from(table).delete().eq('id', id);
    loadTab(tab);
  };

  const TABS = [{ id: "articles", label: "📜 Artigos" }, { id: "timeline", label: "⏳ Timeline" }, { id: "deities", label: "⚡ Divindades" }, { id: "journal", label: "📖 Journal" }, ...(isAdmin ? [{ id: "users", label: "👥 Usuários" }] : [])];

  return (
    <div style={{ minHeight: "100vh", background: G.bg, padding: "2rem 1.5rem" }}>
      <div style={{ maxWidth: "900px", margin: "0 auto" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "2rem" }}>
          <div>
            <div style={{ fontFamily: G.fontTitle, fontSize: "0.65rem", letterSpacing: "0.3em", color: G.textMuted, marginBottom: "0.4rem" }}>✦ ADMINISTRAÇÃO ✦</div>
            <div style={{ fontFamily: G.fontDisplay, color: G.goldBright, fontSize: "1.5rem" }}>Painel do Arquivista</div>
          </div>
          <Btn v="ghost" onClick={() => navigate("home")}>← Início</Btn>
        </div>

        <div style={{ display: "flex", gap: 0, marginBottom: "1.5rem", borderBottom: `1px solid ${G.border}` }}>
          {TABS.map(t => (
            <div key={t.id} onClick={() => setTab(t.id)}
              style={{ fontFamily: G.fontTitle, fontSize: "0.72rem", letterSpacing: "0.1em", padding: "0.6rem 1rem", cursor: "pointer", borderBottom: `2px solid ${tab === t.id ? G.gold : "transparent"}`, color: tab === t.id ? G.goldBright : G.textMuted, marginBottom: "-1px", transition: "all 0.2s", whiteSpace: "nowrap" }}>
              {t.label}
            </div>
          ))}
        </div>

        {/* ARTICLES */}
        {tab === "articles" && (
          <div>
            <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "1rem" }}>
              <Btn onClick={() => openForm({ category_id: categories[0]?.id, status: "published" })}>➕ Novo Artigo</Btn>
            </div>
            {loading ? <Spinner /> : items.length === 0 ? <Empty icon="📜" title="Nenhum artigo" sub="Comece adicionando o primeiro registro." /> :
              <div style={{ display: "grid", gap: "0.5rem" }}>
                {items.map(a => (
                  <div key={a.id} style={{ background: G.card, border: `1px solid ${G.border}`, borderRadius: "2px", padding: "0.8rem 1rem", display: "flex", alignItems: "center", gap: "0.8rem" }}>
                    <span>{a.categories?.icon}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ ...TS, fontSize: "0.9rem" }}>{a.title}</div>
                      <div style={{ fontFamily: G.fontTitle, fontSize: "0.6rem", color: a.status === "published" ? "#70c050" : G.textDim }}>{a.status === "published" ? "✓ Publicado" : "✎ Rascunho"}</div>
                    </div>
                    <div style={{ display: "flex", gap: "0.4rem" }}>
                      <Btn sz="sm" onClick={() => navigate("article", { slug: a.slug })}>👁</Btn>
                      <Btn sz="sm" v="ghost" onClick={() => openForm({ ...a, tags: (a.tags || []).join(", "), content: a.sections?.[0]?.content || "" })}>✏</Btn>
                      {isAdmin && <Btn sz="sm" v="danger" onClick={() => delItem("articles", a.id)}>🗑</Btn>}
                    </div>
                  </div>
                ))}
              </div>
            }
          </div>
        )}

        {/* TIMELINE */}
        {tab === "timeline" && (
          <div>
            <div style={{ display: "flex", gap: "0.5rem", justifyContent: "flex-end", marginBottom: "1rem" }}>
              <Btn v="ghost" onClick={() => openForm({ _t: "era", color: G.gold })}>➕ Nova Era</Btn>
              <Btn onClick={() => openForm({ _t: "event", category: "outro", importance: "moderado" })}>➕ Novo Evento</Btn>
            </div>
            {loading ? <Spinner /> : (
              <>
                {eras.length > 0 && (
                  <div style={{ marginBottom: "1.5rem" }}>
                    <div style={{ fontFamily: G.fontTitle, fontSize: "0.65rem", letterSpacing: "0.2em", color: G.textMuted, marginBottom: "0.7rem" }}>ERAS</div>
                    {eras.map(era => (
                      <div key={era.id} style={{ background: G.card, border: `1px solid ${G.border}`, borderLeft: `3px solid ${era.color || G.gold}`, borderRadius: "2px", padding: "0.7rem 1rem", display: "flex", alignItems: "center", gap: "0.8rem", marginBottom: "0.4rem" }}>
                        <div style={{ flex: 1 }}><div style={{ ...TS, fontSize: "0.85rem" }}>{era.name}</div><div style={{ fontFamily: G.fontMono, fontSize: "0.65rem", color: G.textDim }}>{era.start_year} → {era.end_year ?? "atual"}</div></div>
                        <Btn sz="sm" v="ghost" onClick={() => openForm({ ...era, _t: "era" })}>✏</Btn>
                        {isAdmin && <Btn sz="sm" v="danger" onClick={() => delItem("timeline_eras", era.id)}>🗑</Btn>}
                      </div>
                    ))}
                  </div>
                )}
                <div style={{ fontFamily: G.fontTitle, fontSize: "0.65rem", letterSpacing: "0.2em", color: G.textMuted, marginBottom: "0.7rem" }}>EVENTOS ({items.length})</div>
                {items.length === 0 ? <Empty icon="⏳" title="Nenhum evento" sub="Adicione eventos históricos." /> :
                  <div style={{ display: "grid", gap: "0.4rem" }}>
                    {items.map(ev => {
                      const c = TL_CAT[ev.category] || TL_CAT.outro;
                      return (
                        <div key={ev.id} style={{ background: G.card, border: `1px solid ${G.border}`, borderRadius: "2px", padding: "0.6rem 1rem", display: "flex", alignItems: "center", gap: "0.8rem" }}>
                          <span>{c.icon}</span>
                          <div style={{ flex: 1 }}><div style={{ ...TS, fontSize: "0.85rem" }}>{ev.title}</div><div style={{ fontFamily: G.fontMono, fontSize: "0.65rem", color: G.textDim }}>{ev.year < 0 ? `${Math.abs(ev.year)} A.E.` : `${ev.year} E.C.`} · {c.label}</div></div>
                          <Btn sz="sm" v="ghost" onClick={() => openForm({ ...ev, _t: "event" })}>✏</Btn>
                          {isAdmin && <Btn sz="sm" v="danger" onClick={() => delItem("timeline_events", ev.id)}>🗑</Btn>}
                        </div>
                      );
                    })}
                  </div>
                }
              </>
            )}
          </div>
        )}

        {/* DEITIES */}
        {tab === "deities" && (
          <div>
            <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "1rem" }}>
              <Btn onClick={() => openForm({ alignment: "neutro", status: "ativo", color: G.gold })}>➕ Nova Divindade</Btn>
            </div>
            {loading ? <Spinner /> : items.length === 0 ? <Empty icon="⚡" title="Nenhuma divindade" sub="Adicione as divindades do panteão." /> :
              <div style={{ display: "grid", gap: "0.5rem" }}>
                {items.map(d => {
                  const sc = DSTATUS[d.status] || DSTATUS.desconhecido;
                  return (
                    <div key={d.id} style={{ background: G.card, border: `1px solid ${G.border}`, borderLeft: `3px solid ${d.color || G.gold}`, borderRadius: "2px", padding: "0.7rem 1rem", display: "flex", alignItems: "center", gap: "0.8rem" }}>
                      <div style={{ flex: 1 }}><div style={{ ...TS, fontSize: "0.9rem" }}>{d.name} {sc.icon}</div><div style={{ fontFamily: G.fontTitle, fontSize: "0.6rem", color: G.textDim }}>{d.pantheon || "—"} · {(d.domains || []).slice(0, 3).join(", ")}</div></div>
                      <div style={{ display: "flex", gap: "0.4rem" }}>
                        <Btn sz="sm" onClick={() => navigate("deity", { slug: d.slug })}>👁</Btn>
                        <Btn sz="sm" v="ghost" onClick={() => openForm({ ...d, domains_str: (d.domains || []).join(", ") })}>✏</Btn>
                        {isAdmin && <Btn sz="sm" v="danger" onClick={() => delItem("deities", d.id)}>🗑</Btn>}
                      </div>
                    </div>
                  );
                })}
              </div>
            }
          </div>
        )}

        {/* JOURNAL */}
        {tab === "journal" && (
          <div>
            <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "1rem" }}>
              <Btn onClick={() => openForm({ color: G.gold })}>➕ Novo Personagem</Btn>
            </div>
            {loading ? <Spinner /> : items.length === 0 ? <Empty icon="📖" title="Nenhum personagem" sub="Adicione os aventureiros." /> :
              <div style={{ display: "grid", gap: "0.5rem" }}>
                {items.map(ch => (
                  <div key={ch.id} style={{ background: G.card, border: `1px solid ${G.border}`, borderLeft: `3px solid ${ch.color || G.gold}`, borderRadius: "2px", padding: "0.7rem 1rem", display: "flex", alignItems: "center", gap: "0.8rem" }}>
                    <div style={{ flex: 1 }}><div style={{ ...TS, fontSize: "0.9rem" }}>{ch.name}</div><div style={{ fontFamily: G.fontTitle, fontSize: "0.6rem", color: G.textDim }}>{ch.role || "—"}</div></div>
                    <div style={{ display: "flex", gap: "0.4rem" }}>
                      <Btn sz="sm" onClick={() => navigate("journalChar", { slug: ch.slug })}>👁</Btn>
                      <Btn sz="sm" v="ghost" onClick={() => openForm({ ...ch })}>✏</Btn>
                      {isAdmin && <Btn sz="sm" v="danger" onClick={() => delItem("journal_characters", ch.id)}>🗑</Btn>}
                    </div>
                  </div>
                ))}
              </div>
            }
          </div>
        )}

        {/* USERS (admin only) */}
        {tab === "users" && isAdmin && (
          <div>
            <div style={{ fontFamily: G.fontTitle, fontSize: "0.65rem", letterSpacing: "0.2em", color: G.textMuted, marginBottom: "1rem" }}>
              Gerencie quem pode editar o conteúdo. Novos cadastros ficam como "Pendente" até você aprovar.
            </div>
            {loading ? <Spinner /> : items.length === 0 ? <Empty icon="👥" title="Nenhum usuário" sub="Nenhuma conta foi criada ainda." /> :
              <div style={{ display: "grid", gap: "0.5rem" }}>
                {items.map(u => {
                  const roleColors = { admin: G.goldBright, moderator: "#70c090", pending: G.textDim };
                  const roleLabels = { admin: "👑 Admin", moderator: "🛡️ Moderador", pending: "⏳ Pendente" };
                  return (
                    <div key={u.id} style={{ background: G.card, border: `1px solid ${G.border}`, borderRadius: "2px", padding: "0.8rem 1rem", display: "flex", alignItems: "center", gap: "1rem" }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ ...TS, fontSize: "0.9rem" }}>{u.display_name}</div>
                        <div style={{ fontFamily: G.fontMono, fontSize: "0.7rem", color: G.textMuted }}>{u.email}</div>
                      </div>
                      <span style={{ fontFamily: G.fontTitle, fontSize: "0.65rem", letterSpacing: "0.08em", color: roleColors[u.role] || G.textMuted }}>{roleLabels[u.role] || u.role}</span>
                      <div style={{ display: "flex", gap: "0.4rem" }}>
                        {u.role !== "moderator" && <Btn sz="sm" v="success" onClick={() => updateUserRole(u.id, "moderator")}>🛡️ Moderador</Btn>}
                        {u.role !== "admin" && <Btn sz="sm" onClick={() => updateUserRole(u.id, "admin")}>👑 Admin</Btn>}
                        {u.role !== "pending" && <Btn sz="sm" v="danger" onClick={() => updateUserRole(u.id, "pending")}>✕ Revogar</Btn>}
                      </div>
                    </div>
                  );
                })}
              </div>
            }
          </div>
        )}
      </div>

      {/* ── FORMS ── */}
      {showForm && !F._t && tab === "articles" && (
        <Modal title={F.id ? "✏ EDITAR ARTIGO" : "➕ NOVO ARTIGO"} onClose={() => setShowForm(false)} wide>
          <div style={{ display: "grid", gap: "1rem" }}>
            <ErrMsg msg={err} />
            <div><Lbl>TÍTULO *</Lbl><Inp value={F.title || ""} onChange={setF("title")} placeholder="Nome do artigo" /></div>
            <div><Lbl>RESUMO</Lbl><Inp value={F.excerpt || ""} onChange={setF("excerpt")} placeholder="Breve descrição..." /></div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "1rem" }}>
              <div><Lbl>CATEGORIA *</Lbl><Sel value={F.category_id || ""} onChange={setF("category_id")}>{categories.map(c => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}</Sel></div>
              <div><Lbl>STATUS</Lbl><Sel value={F.status || "published"} onChange={setF("status")}><option value="published">Publicado</option><option value="draft">Rascunho</option></Sel></div>
              <div><Lbl>TAGS (vírgula)</Lbl><Inp value={F.tags || ""} onChange={setF("tags")} placeholder="tag1, tag2" /></div>
            </div>
            <ImageUpload value={F.cover_image_url} onChange={v => setF("cover_image_url")(v)} />
            <div><Lbl>CONTEÚDO *</Lbl><Txt value={F.content || ""} onChange={setF("content")} rows={10} placeholder="Escreva o conteúdo..." /></div>
            <div style={{ display: "flex", gap: "0.5rem", justifyContent: "flex-end" }}>
              <Btn v="ghost" onClick={() => setShowForm(false)}>Cancelar</Btn>
              <Btn onClick={saveArticle} disabled={saving || !F.title || !F.content}>{saving ? "⟳ Salvando..." : "💾 Salvar"}</Btn>
            </div>
          </div>
        </Modal>
      )}

      {showForm && F._t === "era" && (
        <Modal title={F.id ? "✏ EDITAR ERA" : "➕ NOVA ERA"} onClose={() => setShowForm(false)}>
          <div style={{ display: "grid", gap: "1rem" }}>
            <ErrMsg msg={err} />
            <div><Lbl>NOME *</Lbl><Inp value={F.name || ""} onChange={setF("name")} /></div>
            <div><Lbl>DESCRIÇÃO</Lbl><Txt value={F.description || ""} onChange={setF("description")} rows={3} /></div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "1rem" }}>
              <div><Lbl>ANO INÍCIO</Lbl><Inp type="number" value={F.start_year || ""} onChange={setF("start_year")} /></div>
              <div><Lbl>ANO FIM (vazio = atual)</Lbl><Inp type="number" value={F.end_year || ""} onChange={setF("end_year")} /></div>
              <div><Lbl>COR HEX</Lbl><Inp value={F.color || ""} onChange={setF("color")} placeholder="#8B7355" /></div>
            </div>
            <div style={{ display: "flex", gap: "0.5rem", justifyContent: "flex-end" }}>
              <Btn v="ghost" onClick={() => setShowForm(false)}>Cancelar</Btn>
              <Btn onClick={saveEra} disabled={saving}>{saving ? "⟳" : "💾 Salvar"}</Btn>
            </div>
          </div>
        </Modal>
      )}

      {showForm && F._t === "event" && (
        <Modal title={F.id ? "✏ EDITAR EVENTO" : "➕ NOVO EVENTO"} onClose={() => setShowForm(false)} wide>
          <div style={{ display: "grid", gap: "1rem" }}>
            <ErrMsg msg={err} />
            <div><Lbl>TÍTULO *</Lbl><Inp value={F.title || ""} onChange={setF("title")} /></div>
            <div><Lbl>DESCRIÇÃO</Lbl><Txt value={F.description || ""} onChange={setF("description")} rows={3} /></div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: "0.8rem" }}>
              <div><Lbl>ANO * (negativo = A.E.)</Lbl><Inp type="number" value={F.year !== undefined ? F.year : ""} onChange={setF("year")} placeholder="-500 ou 1200" /></div>
              <div><Lbl>MÊS</Lbl><Inp type="number" value={F.month || ""} onChange={setF("month")} /></div>
              <div><Lbl>DIA</Lbl><Inp type="number" value={F.day || ""} onChange={setF("day")} /></div>
              <div><Lbl>ERA</Lbl><Sel value={F.era_id || ""} onChange={setF("era_id")}><option value="">Sem era</option>{eras.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}</Sel></div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "1rem" }}>
              <div><Lbl>CATEGORIA</Lbl><Sel value={F.category || "outro"} onChange={setF("category")}>{Object.entries(TL_CAT).map(([k, v]) => <option key={k} value={k}>{v.icon} {v.label}</option>)}</Sel></div>
              <div><Lbl>IMPORTÂNCIA</Lbl><Sel value={F.importance || "moderado"} onChange={setF("importance")}><option value="menor">⚪ Menor</option><option value="moderado">🟡 Moderado</option><option value="maior">🟠 Maior</option><option value="critico">🔴 Crítico</option></Sel></div>
              <div><Lbl>LOCALIZAÇÃO</Lbl><Inp value={F.location || ""} onChange={setF("location")} /></div>
            </div>
            <div><Lbl>PERSONAGENS ENVOLVIDOS</Lbl><Inp value={F.characters || ""} onChange={setF("characters")} placeholder="Fulano, Beltrano" /></div>
            <div style={{ display: "flex", gap: "0.5rem", justifyContent: "flex-end" }}>
              <Btn v="ghost" onClick={() => setShowForm(false)}>Cancelar</Btn>
              <Btn onClick={saveEvent} disabled={saving || !F.title || F.year === "" || F.year === undefined}>{saving ? "⟳" : "💾 Salvar"}</Btn>
            </div>
          </div>
        </Modal>
      )}

      {showForm && !F._t && tab === "deities" && (
        <Modal title={F.id ? "✏ EDITAR DIVINDADE" : "➕ NOVA DIVINDADE"} onClose={() => setShowForm(false)} wide>
          <div style={{ display: "grid", gap: "1rem" }}>
            <ErrMsg msg={err} />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
              <div><Lbl>NOME *</Lbl><Inp value={F.name || ""} onChange={setF("name")} /></div>
              <div><Lbl>TÍTULO/EPÍTETO</Lbl><Inp value={F.title || ""} onChange={setF("title")} /></div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: "0.8rem" }}>
              <div><Lbl>PANTEÃO</Lbl><Inp value={F.pantheon || ""} onChange={setF("pantheon")} /></div>
              <div><Lbl>STATUS</Lbl><Sel value={F.status || "ativo"} onChange={setF("status")}>{Object.entries(DSTATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</Sel></div>
              <div><Lbl>ALINHAMENTO</Lbl><Sel value={F.alignment || "neutro"} onChange={setF("alignment")}>{Object.entries(ALIGN).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</Sel></div>
              <div><Lbl>COR HEX</Lbl><Inp value={F.color || ""} onChange={setF("color")} placeholder="#a07830" /></div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
              <div><Lbl>DOMÍNIOS (vírgula)</Lbl><Inp value={F.domains_str || ""} onChange={setF("domains_str")} placeholder="fogo, guerra" /></div>
              <div><Lbl>SÍMBOLO</Lbl><Inp value={F.symbol || ""} onChange={setF("symbol")} /></div>
            </div>
            <ImageUpload value={F.image_url} onChange={v => setF("image_url")(v)} label="IMAGEM DA DIVINDADE" />
            <div><Lbl>DESCRIÇÃO</Lbl><Txt value={F.description || ""} onChange={setF("description")} rows={4} /></div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
              <div><Lbl>DOGMAS</Lbl><Txt value={F.dogmas || ""} onChange={setF("dogmas")} rows={3} /></div>
              <div><Lbl>SEGUIDORES</Lbl><Txt value={F.followers || ""} onChange={setF("followers")} rows={3} /></div>
            </div>
            <div style={{ display: "flex", gap: "0.5rem", justifyContent: "flex-end" }}>
              <Btn v="ghost" onClick={() => setShowForm(false)}>Cancelar</Btn>
              <Btn onClick={saveDeity} disabled={saving || !F.name}>{saving ? "⟳" : "💾 Salvar"}</Btn>
            </div>
          </div>
        </Modal>
      )}

      {showForm && !F._t && tab === "journal" && (
        <Modal title={F.id ? "✏ EDITAR PERSONAGEM" : "➕ NOVO PERSONAGEM"} onClose={() => setShowForm(false)}>
          <div style={{ display: "grid", gap: "1rem" }}>
            <ErrMsg msg={err} />
            <div><Lbl>NOME *</Lbl><Inp value={F.name || ""} onChange={setF("name")} /></div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
              <div><Lbl>CLASSE/PAPEL</Lbl><Inp value={F.role || ""} onChange={setF("role")} placeholder="Guerreiro, Mago..." /></div>
              <div><Lbl>COR HEX</Lbl><Inp value={F.color || ""} onChange={setF("color")} placeholder="#a07830" /></div>
            </div>
            <ImageUpload value={F.image_url} onChange={v => setF("image_url")(v)} label="IMAGEM DO PERSONAGEM" />
            <div><Lbl>DESCRIÇÃO</Lbl><Txt value={F.description || ""} onChange={setF("description")} rows={3} /></div>
            <div style={{ display: "flex", gap: "0.5rem", justifyContent: "flex-end" }}>
              <Btn v="ghost" onClick={() => setShowForm(false)}>Cancelar</Btn>
              <Btn onClick={saveChar} disabled={saving || !F.name}>{saving ? "⟳" : "💾 Salvar"}</Btn>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── ROOT ─────────────────────────────────────────────────────────────────────
function AppContent() {
  const [page, setPage] = useState("home");
  const [params, setParams] = useState({});
  const { authLoading } = useAuth();

  const navigate = useCallback((pg, p = {}) => {
    setPage(pg);
    setParams(p);
    window.scrollTo(0, 0);
  }, []);

  if (authLoading) return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: G.bg }}>
      <div style={{ fontFamily: G.fontDisplay, color: G.goldBright, fontSize: "1.2rem", letterSpacing: "0.2em", textShadow: `0 0 20px ${G.gold}50` }}>O ARQUIVO</div>
    </div>
  );

  const shared = { navigate, params };

  return (
    <div style={{ background: G.bg, minHeight: "100vh" }}>
      <AppNav page={page} navigate={navigate} />
      {page === "home"        && <HomePage        {...shared} />}
      {page === "articles"    && <ArticlesPage    {...shared} />}
      {page === "category"    && <CategoryPage    {...shared} />}
      {page === "article"     && <ArticlePage     {...shared} />}
      {page === "timeline"    && <TimelinePage    {...shared} />}
      {page === "pantheon"    && <PantheonPage    {...shared} />}
      {page === "deity"       && <DeityPage       {...shared} />}
      {page === "journal"     && <JournalPage     {...shared} />}
      {page === "journalChar" && <JournalCharPage {...shared} />}
      {page === "admin"       && <AdminPage       {...shared} />}
      {page === "login"       && <LoginPage       {...shared} />}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
