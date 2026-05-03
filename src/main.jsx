import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Archive,
  Check,
  Clipboard,
  Code2,
  Copy,
  Download,
  Edit3,
  Filter,
  Layers3,
  LogOut,
  Menu,
  Plus,
  Save,
  Search,
  Sparkles,
  Trash2,
  X
} from "lucide-react";
import { Toaster, toast } from "sonner";
import { isSupabaseConfigured, supabase } from "./supabase";
import "./styles.css";

const DEFAULT_CATEGORIES = ["Marketing", "Coding", "Design", "Business", "SEO", "Other"];

const SAMPLE_PROMPTS = [
  {
    title: "Launch Campaign Architect",
    category: "Marketing",
    content:
      "Act as a senior growth strategist. Create a 14-day launch campaign for a SaaS product, including positioning, channels, hooks, email angles, and daily execution steps."
  },
  {
    title: "React Refactor Partner",
    category: "Coding",
    content:
      "Review this React component for readability, state management, accessibility, and performance. Suggest a cleaner implementation and explain each change briefly."
  },
  {
    title: "Premium UI Critic",
    category: "Design",
    content:
      "Critique this interface like a Staff Product Designer. Focus on spacing, hierarchy, color, interaction states, mobile responsiveness, and what makes it feel premium."
  }
];

const CATEGORY_STYLES = {
  Marketing: "bg-amber-300 text-zinc-950",
  Coding: "bg-cyan-300 text-zinc-950",
  Design: "bg-fuchsia-300 text-zinc-950",
  Business: "bg-emerald-300 text-zinc-950",
  SEO: "bg-lime-300 text-zinc-950",
  Other: "bg-zinc-200 text-zinc-950"
};

function App() {
  const [session, setSession] = useState(null);
  const [loadingSession, setLoadingSession] = useState(true);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoadingSession(false);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoadingSession(false);
    });

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setLoadingSession(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (loadingSession) {
    return <Splash />;
  }

  if (!isSupabaseConfigured) {
    return <ConfigError />;
  }

  return (
    <>
      <Toaster richColors position="top-right" theme="dark" />
      {session ? <Vault session={session} /> : <AuthScreen />}
    </>
  );
}

function ConfigError() {
  return (
    <main className="auth-shell min-h-screen bg-vault-ink px-5 py-8 text-white">
      <section className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-4xl place-items-center">
        <div className="w-full rounded-[2rem] border border-amber-300/20 bg-white/[0.07] p-6 shadow-card backdrop-blur-xl md:p-8">
          <div className="mb-6 inline-flex items-center gap-3 rounded-2xl bg-vault-soft px-4 py-3 text-zinc-950">
            <Archive className="h-5 w-5 text-vault-amber" />
            <span className="font-black">Prompt Vault setup needed</span>
          </div>
          <h1 className="text-3xl font-black md:text-5xl">Supabase environment variables are missing.</h1>
          <p className="mt-4 max-w-2xl text-zinc-300">
            Add these variables in Vercel Project Settings, then redeploy the app.
          </p>
          <div className="mt-6 grid gap-3 text-sm font-semibold">
            <code className="rounded-2xl border border-white/10 bg-black/30 p-4 text-amber-100">VITE_SUPABASE_URL</code>
            <code className="rounded-2xl border border-white/10 bg-black/30 p-4 text-amber-100">VITE_SUPABASE_PUBLISHABLE_KEY</code>
          </div>
        </div>
      </section>
    </main>
  );
}

function Splash() {
  return (
    <main className="min-h-screen bg-vault-ink text-white grid place-items-center">
      <div className="flex items-center gap-3 rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm text-amber-100">
        <Archive className="h-5 w-5 text-vault-amber" />
        Opening your vault...
      </div>
    </main>
  );
}

function AuthScreen() {
  const [mode, setMode] = useState("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    const request =
      mode === "signin"
        ? supabase.auth.signInWithPassword({ email, password })
        : supabase.auth.signUp({ email, password });
    const { error } = await request;
    setBusy(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success(mode === "signin" ? "Welcome back." : "Account created. Check your email if confirmation is enabled.");
  };

  return (
    <main className="auth-shell min-h-screen overflow-hidden bg-vault-ink text-white">
      <section className="mx-auto grid min-h-screen w-full max-w-6xl items-center gap-10 px-5 py-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="relative">
          <div className="mb-8 inline-flex items-center gap-3 rounded-2xl bg-vault-soft px-4 py-3 text-zinc-950 shadow-glow">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-white">
              <Archive className="h-5 w-5 text-vault-amber" />
            </div>
            <div>
              <p className="text-sm font-bold">Prompt Vault</p>
              <p className="text-xs text-zinc-600">Private AI prompt library</p>
            </div>
          </div>

          <h1 className="max-w-xl text-5xl font-black leading-[0.95] tracking-normal text-white md:text-7xl">
            Turn best prompts into a searchable vault.
          </h1>
          <p className="mt-5 max-w-lg text-lg leading-8 text-zinc-300">
            Store, filter, copy, edit, and export your highest-performing AI prompts with a secure Supabase backend.
          </p>

          <div className="mt-10 grid max-w-xl gap-4 sm:grid-cols-3">
            {[
              ["RLS", "Owner-only data"],
              ["3", "Starter prompts"],
              ["CSV", "Fast exports"]
            ].map(([value, label]) => (
              <div key={label} className="rounded-[2rem] border border-white/10 bg-white/[0.06] p-5 backdrop-blur">
                <p className="text-2xl font-black text-vault-amber">{value}</p>
                <p className="mt-1 text-sm text-zinc-300">{label}</p>
              </div>
            ))}
          </div>
        </div>

        <form onSubmit={submit} className="auth-card mx-auto w-full max-w-md rounded-[2.5rem] border border-white/10 bg-white/[0.08] p-6 shadow-card backdrop-blur-xl">
          <div className="rounded-[2rem] bg-vault-soft p-6 text-zinc-950">
            <div className="mb-8 flex items-center justify-between">
              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-white shadow-sm">
                <Sparkles className="h-5 w-5 text-vault-amber" />
              </div>
              <button type="button" className="grid h-12 w-12 place-items-center rounded-2xl bg-white/70">
                <Menu className="h-5 w-5" />
              </button>
            </div>
            <h2 className="text-3xl font-black">{mode === "signin" ? "Welcome back" : "Create vault"}</h2>
            <p className="mt-2 text-sm text-zinc-600">Email and password authentication powered by Supabase.</p>
          </div>

          <div className="mt-5 space-y-4">
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-zinc-200">Email</span>
              <input className="field" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required placeholder="you@example.com" />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-zinc-200">Password</span>
              <input className="field" type="password" minLength="6" value={password} onChange={(event) => setPassword(event.target.value)} required placeholder="Minimum 6 characters" />
            </label>
          </div>

          <button className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-vault-amber px-5 py-4 font-black text-zinc-950 transition hover:-translate-y-0.5 hover:bg-amber-300 disabled:opacity-60" disabled={busy}>
            {busy ? "Working..." : mode === "signin" ? "Login" : "Sign up"}
          </button>

          <button type="button" onClick={() => setMode(mode === "signin" ? "signup" : "signin")} className="mt-5 w-full text-sm font-semibold text-zinc-300 hover:text-white">
            {mode === "signin" ? "Need an account? Sign up" : "Already have an account? Login"}
          </button>
        </form>
      </section>
    </main>
  );
}

function Vault({ session }) {
  const [prompts, setPrompts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ title: "", content: "", category: "Marketing", customCategory: "" });

  const user = session.user;

  useEffect(() => {
    loadPrompts();
  }, [user.id]);

  const loadPrompts = async () => {
    setLoading(true);
    const { data, error } = await supabase.from("prompts").select("*").order("created_at", { ascending: false });
    if (error) {
      toast.error(error.message);
      setLoading(false);
      return;
    }

    const seedKey = `prompt-vault-seeded:${user.id}`;
    if (data.length === 0 && localStorage.getItem(seedKey) !== "true") {
      const rows = SAMPLE_PROMPTS.map((prompt) => ({ ...prompt, user_id: user.id }));
      const { error: seedError } = await supabase.from("prompts").insert(rows);
      if (seedError) {
        toast.error(seedError.message);
        setPrompts([]);
      } else {
        const { data: seeded } = await supabase.from("prompts").select("*").order("created_at", { ascending: false });
        localStorage.setItem(seedKey, "true");
        setPrompts(seeded ?? []);
      }
    } else {
      setPrompts(data);
    }
    setLoading(false);
  };

  const categories = useMemo(() => {
    const unique = [...new Set([...DEFAULT_CATEGORIES, ...prompts.map((prompt) => prompt.category)])];
    return ["All", ...unique];
  }, [prompts]);

  const counts = useMemo(() => {
    const map = { All: prompts.length };
    prompts.forEach((prompt) => {
      map[prompt.category] = (map[prompt.category] ?? 0) + 1;
    });
    return map;
  }, [prompts]);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return prompts.filter((prompt) => {
      const categoryMatch = activeCategory === "All" || prompt.category === activeCategory;
      const searchMatch = !term || prompt.title.toLowerCase().includes(term) || prompt.content.toLowerCase().includes(term);
      return categoryMatch && searchMatch;
    });
  }, [activeCategory, prompts, query]);

  const categoryOptions = useMemo(() => {
    return [...new Set([...DEFAULT_CATEGORIES, ...prompts.map((prompt) => prompt.category), "Custom"])];
  }, [prompts]);

  const resetForm = () => {
    setForm({ title: "", content: "", category: "Marketing", customCategory: "" });
    setEditing(null);
  };

  const savePrompt = async (event) => {
    event.preventDefault();
    const category = form.category === "Custom" ? form.customCategory.trim() : form.category;
    if (!category) {
      toast.error("Add a custom category name.");
      return;
    }

    const payload = {
      title: form.title.trim(),
      content: form.content.trim(),
      category,
      user_id: user.id
    };

    const request = editing
      ? supabase.from("prompts").update(payload).eq("id", editing.id).select().single()
      : supabase.from("prompts").insert(payload).select().single();
    const { data, error } = await request;

    if (error) {
      toast.error(error.message);
      return;
    }

    setPrompts((current) => (editing ? current.map((prompt) => (prompt.id === data.id ? data : prompt)) : [data, ...current]));
    toast.success(editing ? "Prompt updated." : "Prompt saved.");
    resetForm();
  };

  const beginEdit = (prompt) => {
    setEditing(prompt);
    setForm({ title: prompt.title, content: prompt.content, category: DEFAULT_CATEGORIES.includes(prompt.category) ? prompt.category : "Custom", customCategory: DEFAULT_CATEGORIES.includes(prompt.category) ? "" : prompt.category });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deletePrompt = async (prompt) => {
    if (!window.confirm(`Delete "${prompt.title}"?`)) return;
    const { error } = await supabase.from("prompts").delete().eq("id", prompt.id);
    if (error) {
      toast.error(error.message);
      return;
    }
    setPrompts((current) => current.filter((item) => item.id !== prompt.id));
    toast.success("Prompt deleted.");
  };

  const copyPrompt = async (prompt) => {
    await navigator.clipboard.writeText(prompt.content);
    toast.success("Copied!");
  };

  const exportJson = () => {
    downloadFile("prompt-vault.json", JSON.stringify(prompts, null, 2), "application/json");
  };

  const exportCsv = () => {
    const header = ["title", "category", "content", "created_at"];
    const rows = prompts.map((prompt) => header.map((key) => csvCell(prompt[key])).join(","));
    downloadFile("prompt-vault.csv", [header.join(","), ...rows].join("\n"), "text/csv");
  };

  return (
    <main className="min-h-screen bg-vault-ink text-white">
      <Header email={user.email} onExportJson={exportJson} onExportCsv={exportCsv} />
      <div className="mx-auto grid w-full max-w-7xl gap-6 px-4 pb-10 pt-5 lg:grid-cols-[390px_1fr] lg:px-6">
        <section className="rounded-[2rem] border border-white/10 bg-white/[0.06] p-4 shadow-card backdrop-blur-xl lg:sticky lg:top-5 lg:self-start">
          <div className="rounded-[1.6rem] bg-vault-soft p-5 text-zinc-950">
            <div className="mb-7 flex items-center justify-between">
              <div className="grid h-11 w-11 place-items-center rounded-2xl bg-white">
                {editing ? <Edit3 className="h-5 w-5 text-vault-amber" /> : <Plus className="h-5 w-5 text-vault-amber" />}
              </div>
              {editing && (
                <button onClick={resetForm} className="grid h-11 w-11 place-items-center rounded-2xl bg-white/70" aria-label="Cancel edit">
                  <X className="h-5 w-5" />
                </button>
              )}
            </div>
            <h1 className="text-3xl font-black">{editing ? "Edit prompt" : "Save a prompt"}</h1>
            <p className="mt-2 text-sm text-zinc-600">Build your private library one excellent instruction at a time.</p>
          </div>

          <form onSubmit={savePrompt} className="mt-5 space-y-4">
            <label className="block">
              <span className="label">Title</span>
              <input className="field" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} required placeholder="e.g. SEO content strategist" />
            </label>
            <label className="block">
              <span className="label">Prompt</span>
              <textarea className="field min-h-44 resize-y" value={form.content} onChange={(event) => setForm({ ...form, content: event.target.value })} required placeholder="Paste your prompt here..." />
            </label>
            <label className="block">
              <span className="label">Category</span>
              <select className="field" value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>
                {categoryOptions.map((category) => (
                  <option key={category}>{category}</option>
                ))}
              </select>
            </label>
            {form.category === "Custom" && (
              <label className="block">
                <span className="label">Custom category</span>
                <input className="field" value={form.customCategory} onChange={(event) => setForm({ ...form, customCategory: event.target.value })} required placeholder="e.g. Sales" />
              </label>
            )}
            <button className="flex w-full items-center justify-center gap-2 rounded-2xl bg-vault-amber px-5 py-4 font-black text-zinc-950 transition hover:-translate-y-0.5 hover:bg-amber-300">
              <Save className="h-5 w-5" />
              {editing ? "Update Prompt" : "Save Prompt"}
            </button>
          </form>
        </section>

        <section className="min-w-0">
          <div className="rounded-[2rem] border border-white/10 bg-white/[0.06] p-4 shadow-card backdrop-blur-xl">
            <div className="grid gap-4 md:grid-cols-[1fr_auto] md:items-center">
              <div>
                <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-[0.18em] text-vault-amber">
                  <Layers3 className="h-4 w-4" />
                  Prompt Vault
                </p>
                <h2 className="mt-2 text-3xl font-black md:text-4xl">{prompts.length} saved prompts</h2>
              </div>
              <div className="flex flex-wrap gap-3">
                <button onClick={exportJson} className="icon-button">
                  <Download className="h-4 w-4" />
                  Export JSON
                </button>
                <button onClick={exportCsv} className="icon-button">
                  <Clipboard className="h-4 w-4" />
                  Export CSV
                </button>
              </div>
            </div>
            <div className="mt-5 grid gap-3 md:grid-cols-[1fr_auto]">
              <label className="relative block">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-zinc-500" />
                <input className="field search-field" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search title or prompt content..." />
              </label>
              <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-zinc-300">
                <Filter className="h-4 w-4 text-vault-amber" />
                {filtered.length} showing
              </div>
            </div>
          </div>

          <div className="mt-5 flex gap-2 overflow-x-auto pb-2">
            {categories.map((category) => (
              <button key={category} onClick={() => setActiveCategory(category)} className={`tab ${activeCategory === category ? "tab-active" : ""}`}>
                {category}
                <span>{counts[category] ?? 0}</span>
              </button>
            ))}
          </div>

          {loading ? (
            <div className="mt-8 rounded-[2rem] border border-white/10 bg-white/[0.05] p-10 text-center text-zinc-300">Loading prompts...</div>
          ) : filtered.length === 0 ? (
            <div className="mt-8 rounded-[2rem] border border-white/10 bg-white/[0.05] p-10 text-center">
              <Code2 className="mx-auto h-10 w-10 text-vault-amber" />
              <h3 className="mt-4 text-2xl font-black">No prompts found</h3>
              <p className="mt-2 text-zinc-400">Adjust search, change category, or save a new prompt.</p>
            </div>
          ) : (
            <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filtered.map((prompt) => (
                <PromptCard key={prompt.id} prompt={prompt} onCopy={copyPrompt} onEdit={beginEdit} onDelete={deletePrompt} />
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

function Header({ email, onExportJson, onExportCsv }) {
  const signOut = async () => {
    await supabase.auth.signOut();
    toast.success("Logged out.");
  };

  return (
    <header className="sticky top-0 z-20 border-b border-white/10 bg-vault-ink/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-4 lg:px-6">
        <div className="flex items-center gap-3">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-vault-soft text-zinc-950 shadow-glow">
            <Archive className="h-6 w-6 text-vault-amber" />
          </div>
          <div>
            <p className="text-lg font-black">Prompt Vault</p>
            <p className="max-w-[190px] truncate text-xs text-zinc-400 sm:max-w-none">{email}</p>
          </div>
        </div>
        <div className="hidden gap-2 md:flex">
          <button onClick={onExportJson} className="header-button"><Download className="h-4 w-4" />JSON</button>
          <button onClick={onExportCsv} className="header-button"><Clipboard className="h-4 w-4" />CSV</button>
        </div>
        <button onClick={signOut} className="grid h-12 w-12 place-items-center rounded-2xl border border-white/10 bg-white/[0.06] text-zinc-200 transition hover:border-amber-300/50 hover:text-vault-amber" aria-label="Logout">
          <LogOut className="h-5 w-5" />
        </button>
      </div>
    </header>
  );
}

function PromptCard({ prompt, onCopy, onEdit, onDelete }) {
  return (
    <article className="prompt-card group flex min-h-72 flex-col rounded-[2rem] border border-white/10 bg-white/[0.07] p-5 shadow-card transition duration-300 hover:-translate-y-1 hover:border-amber-300/40">
      <div className="mb-5 flex items-start justify-between gap-3">
        <span className={`rounded-full px-3 py-1 text-xs font-black ${CATEGORY_STYLES[prompt.category] ?? CATEGORY_STYLES.Other}`}>{prompt.category}</span>
        <span className="text-xs text-zinc-500">{new Date(prompt.created_at).toLocaleDateString()}</span>
      </div>
      <h3 className="text-xl font-black leading-tight">{prompt.title}</h3>
      <p className="mt-3 line-clamp-6 flex-1 text-sm leading-6 text-zinc-300">{prompt.content}</p>
      <div className="mt-6 flex items-center gap-2">
        <button onClick={() => onCopy(prompt)} className="card-action flex-1 bg-vault-amber text-zinc-950 hover:bg-amber-300">
          <Copy className="h-4 w-4" />
          Copy
        </button>
        <button onClick={() => onEdit(prompt)} className="card-icon" aria-label={`Edit ${prompt.title}`}>
          <Edit3 className="h-4 w-4" />
        </button>
        <button onClick={() => onDelete(prompt)} className="card-icon hover:border-red-300/50 hover:text-red-300" aria-label={`Delete ${prompt.title}`}>
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </article>
  );
}

function downloadFile(filename, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function csvCell(value) {
  return `"${String(value ?? "").replaceAll('"', '""')}"`;
}

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
