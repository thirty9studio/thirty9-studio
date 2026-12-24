import React, { useEffect, useMemo, useState } from "react";
import {
  Search,
  RefreshCw,
  Trash2,
  FileText,
  ExternalLink,
  Download,
  X,
  Mail,
  CheckCircle2,
  Clock,
  Archive,
  Briefcase,
  Calendar,
  MessageSquare,
  Inbox,
  Database,
  ArrowLeft,
  LayoutDashboard,
  Users,
  LogOut,
  UserPlus,
  Shield,
  Lock,
} from "lucide-react";

interface FormSubmission {
  id: string;
  formType: "careers" | "booking" | "newsletter" | "inquiry" | string;
  createdAt: string;
  status: "new" | "reviewed" | "archived";
  notes?: string;
  emailSent: boolean;
  data: Record<string, any>;
}

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: "admin" | "editor" | "viewer" | string;
  isActive?: boolean;
  createdAt?: string;
  lastLoginAt?: string;
}

const TOKEN_STORAGE_KEY = "thirty9_admin_token";

const FORM_NAV_ITEMS = [
  { id: "all", label: "All Entries", icon: LayoutDashboard },
  { id: "careers", label: "Careers", icon: Briefcase },
  { id: "booking", label: "Bookings", icon: Calendar },
  { id: "inquiry", label: "Inquiries", icon: MessageSquare },
  { id: "newsletter", label: "Newsletter", icon: Mail },
] as const;

const STATUS_BADGE: Record<string, string> = {
  new: "bg-[#e9262a]/15 text-[#e9262a] border-[#e9262a]/40",
  reviewed: "bg-emerald-950/50 text-emerald-400 border-emerald-800/60",
  archived: "bg-zinc-900 text-zinc-400 border-zinc-700",
};

const ROLE_BADGE: Record<string, string> = {
  admin: "bg-[#e9262a]/15 text-[#e9262a] border-[#e9262a]/40",
  editor: "bg-blue-950/50 text-blue-400 border-blue-800/60",
  viewer: "bg-zinc-900 text-zinc-400 border-zinc-700",
};

export default function CmsView() {
  // Auth state
  const [token, setToken] = useState<string>(() => localStorage.getItem(TOKEN_STORAGE_KEY) || "");
  const [currentUser, setCurrentUser] = useState<AdminUser | null>(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [hasUsers, setHasUsers] = useState(true);
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");
  const [authName, setAuthName] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authSubmitting, setAuthSubmitting] = useState(false);

  // Dashboard state
  const [activeSection, setActiveSection] = useState<string>("all"); // "all" | "careers" | "booking" | "inquiry" | "newsletter" | "users"
  const [submissions, setSubmissions] = useState<FormSubmission[]>([]);
  const [dbType, setDbType] = useState<string>("mysql");
  const [loading, setLoading] = useState(false);
  const [activeStatus, setActiveStatus] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selected, setSelected] = useState<FormSubmission | null>(null);
  const [notesDraft, setNotesDraft] = useState("");
  const [savingNotes, setSavingNotes] = useState(false);

  // User Management state
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [newUserName, setNewUserName] = useState("");
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserPassword, setNewUserPassword] = useState("");
  const [newUserRole, setNewUserRole] = useState<"admin" | "editor" | "viewer">("editor");
  const [userActionError, setUserActionError] = useState("");

  const authHeaders = (t = token) => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${t}`,
  });

  // Ensure native mouse cursor is visible in the standalone Admin Dashboard
  useEffect(() => {
    document.documentElement.classList.remove("cursor-none-global");
    document.documentElement.classList.add("admin-native-cursor");
    return () => {
      document.documentElement.classList.remove("admin-native-cursor");
    };
  }, []);

  // Verify existing token on mount
  useEffect(() => {
    const checkAuth = async () => {
      setAuthChecking(true);
      try {
        const meUrl = token
          ? `/api/admin/auth.php?action=me&token=${encodeURIComponent(token)}`
          : "/api/admin/auth.php?action=me";
        const res = await fetch(meUrl, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        const data = await res.json();
        setHasUsers(Boolean(data.hasUsers));
        if (data.authenticated && data.user) {
          setCurrentUser(data.user);
        } else {
          localStorage.removeItem(TOKEN_STORAGE_KEY);
          setToken("");
          setCurrentUser(null);
          if (!data.hasUsers) {
            setAuthMode("signup");
          }
        }
      } catch (err) {
        console.error("Auth check failed:", err);
      } finally {
        setAuthChecking(false);
      }
    };
    checkAuth();
  }, []);

  const fetchSubmissions = async (t = token) => {
    if (!t) return;
    setLoading(true);
    try {
      const res = await fetch(
        `/api/admin/submissions.php?token=${encodeURIComponent(t)}&_t=${Date.now()}`,
        {
          cache: "no-store",
          headers: { Authorization: `Bearer ${t}` },
        }
      );
      if (res.status === 401) {
        handleLogout();
        return;
      }
      if (!res.ok) throw new Error("Failed to load submissions");
      const json = await res.json();
      setSubmissions(Array.isArray(json.submissions) ? json.submissions : []);
      if (json.database) setDbType(json.database);
    } catch (err) {
      console.error("Admin fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async (t = token) => {
    if (!t) return;
    setUsersLoading(true);
    try {
      const res = await fetch(
        `/api/admin/users.php?token=${encodeURIComponent(t)}&_t=${Date.now()}`,
        {
          cache: "no-store",
          headers: { Authorization: `Bearer ${t}` },
        }
      );
      if (res.ok) {
        const json = await res.json();
        setUsers(Array.isArray(json.users) ? json.users : []);
      }
    } catch (err) {
      console.error("Fetch users error:", err);
    } finally {
      setUsersLoading(false);
    }
  };

  useEffect(() => {
    if (currentUser && token) {
      fetchSubmissions(token);
      fetchUsers(token);
    }
  }, [currentUser, token]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthSubmitting(true);
    try {
      const endpoint = authMode === "signup" ? "/api/admin/auth.php?action=signup" : "/api/admin/auth.php?action=login";
      const body =
        authMode === "signup"
          ? { name: authName, email: authEmail, password: authPassword }
          : { email: authEmail, password: authPassword };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (!res.ok) {
        setAuthError(json.message ? `${json.error}: ${json.message}` : (json.error || "Authentication failed"));
        return;
      }
      localStorage.setItem(TOKEN_STORAGE_KEY, json.token);
      setToken(json.token);
      setCurrentUser(json.user);
      setHasUsers(true);
      setAuthName("");
      setAuthEmail("");
      setAuthPassword("");
    } catch (err) {
      setAuthError("Network error. Please try again.");
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogout = async () => {
    try {
      if (token) {
        await fetch("/api/admin/auth.php?action=logout", {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        });
      }
    } catch {
      // ignore
    }
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken("");
    setCurrentUser(null);
    setSubmissions([]);
    setUsers([]);
  };

  const counts = useMemo(() => {
    const map: Record<string, number> = {
      all: submissions.length,
      new: 0,
      careers: 0,
      booking: 0,
      inquiry: 0,
      newsletter: 0,
    };
    for (const s of submissions) {
      if (s.status === "new") map.new++;
      if (s.formType in map) map[s.formType]++;
    }
    return map;
  }, [submissions]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return submissions.filter((item) => {
      if (activeSection !== "all" && activeSection !== "users" && item.formType !== activeSection) return false;
      if (activeStatus !== "all" && item.status !== activeStatus) return false;
      if (!q) return true;
      const haystack = JSON.stringify(item.data).toLowerCase() + " " + item.formType;
      return haystack.includes(q);
    });
  }, [submissions, activeSection, activeStatus, searchQuery]);

  const updateSubmission = async (
    id: string,
    patch: { status?: "new" | "reviewed" | "archived"; notes?: string }
  ) => {
    try {
      const res = await fetch(`/api/admin/submissions.php?id=${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: authHeaders(),
        body: JSON.stringify(patch),
      });
      if (!res.ok) throw new Error("Update failed");
      const { submission } = await res.json();
      setSubmissions((prev) => prev.map((s) => (s.id === id ? submission : s)));
      if (selected?.id === id) setSelected(submission);
    } catch (err) {
      console.error("Failed to update submission:", err);
    }
  };

  const deleteSubmission = async (id: string) => {
    if (!confirm("Delete this form submission permanently from the database?")) return;
    try {
      const res = await fetch(
        `/api/admin/submissions.php?id=${encodeURIComponent(id)}&token=${encodeURIComponent(token)}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (!res.ok) throw new Error("Delete failed");
      setSubmissions((prev) => prev.filter((s) => s.id !== id));
      if (selected?.id === id) setSelected(null);
    } catch (err) {
      console.error("Failed to delete submission:", err);
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setUserActionError("");
    try {
      const res = await fetch("/api/admin/users.php", {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({
          name: newUserName,
          email: newUserEmail,
          password: newUserPassword,
          role: newUserRole,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setUserActionError(json.error || "Failed to create user");
        return;
      }
      setUsers((prev) => [json.user, ...prev]);
      setShowAddUserModal(false);
      setNewUserName("");
      setNewUserEmail("");
      setNewUserPassword("");
      setNewUserRole("editor");
    } catch {
      setUserActionError("Network error creating user");
    }
  };

  const handleUpdateUser = async (
    id: string,
    patch: { role?: string; isActive?: boolean }
  ) => {
    try {
      const res = await fetch(`/api/admin/users.php?id=${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: authHeaders(),
        body: JSON.stringify(patch),
      });
      const json = await res.json();
      if (!res.ok) {
        alert(json.error || "Failed to update user");
        return;
      }
      setUsers((prev) => prev.map((u) => (u.id === id ? json.user : u)));
    } catch (err) {
      console.error("Update user error:", err);
    }
  };

  const handleDeleteUser = async (id: string) => {
    if (!confirm("Delete this user account permanently?")) return;
    try {
      const res = await fetch(`/api/admin/users.php?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (!res.ok) {
        alert(json.error || "Failed to delete user");
        return;
      }
      setUsers((prev) => prev.filter((u) => u.id !== id));
    } catch (err) {
      console.error("Delete user error:", err);
    }
  };

  const getPrimaryContact = (s: FormSubmission) => {
    const d = s.data || {};
    if (s.formType === "careers") {
      return {
        name: `${d.firstName || ""} ${d.lastName || ""}`.trim() || "Candidate",
        email: d.email || "—",
        summary: d.position || "—",
      };
    }
    if (s.formType === "booking") {
      return {
        name: d.clientName || d.companyName || "Client",
        email: d.clientEmail || "—",
        summary: `${d.selectedDate || ""} ${d.selectedTime || ""}`.trim() || d.callTopic || "—",
      };
    }
    if (s.formType === "inquiry") {
      return {
        name: d.clientName || d.companyName || "Client",
        email: d.clientEmail || "—",
        summary: d.projectScope || d.companyName || "—",
      };
    }
    return {
      name: "Subscriber",
      email: d.email || "—",
      summary: "Newsletter Subscription",
    };
  };

  const exportCsv = () => {
    const headers = ["ID", "Form Type", "Status", "Created At", "Email Sent", "Name", "Email", "Summary", "Raw Data"];
    const rows = filtered.map((s) => {
      const c = getPrimaryContact(s);
      const escape = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
      return [
        escape(s.id),
        escape(s.formType),
        escape(s.status),
        escape(s.createdAt),
        escape(s.emailSent ? "Yes" : "No"),
        escape(c.name),
        escape(c.email),
        escape(c.summary),
        escape(JSON.stringify(s.data)),
      ].join(",");
    });
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `thirty9-admin-${activeSection}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const openDetails = (s: FormSubmission) => {
    setSelected(s);
    setNotesDraft(s.notes || "");
  };

  const handleSaveNotes = async () => {
    if (!selected) return;
    setSavingNotes(true);
    await updateSubmission(selected.id, { notes: notesDraft });
    setSavingNotes(false);
  };

  const pdfHref = (url: string) => {
    if (!url) return "";
    // Newer submissions already store the authenticated Node upload route. Keep
    // its filename intact; older PHP records store a URL with ?file=... instead.
    try {
      const parsed = new URL(url, window.location.origin);
      const storedFile = parsed.searchParams.get("file");
      const file = storedFile || decodeURIComponent(parsed.pathname.split("/").pop() || "");
      if (!file || file.toLowerCase() === "upload.php") return "";

      const href = storedFile
        ? "/api/admin/upload.php"
        : "/api/admin/uploads/" + encodeURIComponent(file);
      const result = new URL(href, window.location.origin);
      if (storedFile) result.searchParams.set("file", file);
      result.searchParams.set("token", token);
      return `${result.pathname}${result.search}`;
    } catch {
      return "";
    }
  };

  // Loading auth screen
  if (authChecking) {
    return (
      <div className="min-h-screen bg-[#09090b] flex items-center justify-center text-xs font-mono uppercase tracking-widest text-zinc-500">
        Verifying Admin Session...
      </div>
    );
  }

  // Login / Signup Gate
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-[#09090b] text-zinc-200 flex items-center justify-center p-4 font-sans">
        <div className="w-full max-w-md bg-[#111114] border border-zinc-800 rounded-2xl p-8 space-y-6 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-[2.5px] bg-[#e9262a]" />

          <div className="space-y-1.5 text-center">
            <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#e9262a]/15 border border-[#e9262a]/30 text-[#e9262a] mb-2">
              <Lock className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-mono tracking-[0.25em] text-[#e9262a] uppercase font-bold block">
              THIRTY9 STUDIO
            </span>
            <h1 className="text-2xl font-black text-white uppercase tracking-tight">
              Admin Dashboard
            </h1>
            <p className="text-xs text-zinc-400">
              {!hasUsers
                ? "Create the first Super Admin account to initialize the dashboard."
                : "Sign in to manage form entries and users."}
            </p>
          </div>

          {/* Login / Signup Toggle */}
          <div className="grid grid-cols-2 gap-1 p-1 bg-black border border-zinc-800 rounded-xl text-xs font-mono uppercase">
            <button
              type="button"
              onClick={() => {
                setAuthMode("login");
                setAuthError("");
              }}
              className={`py-2 rounded-lg transition-colors cursor-pointer ${
                authMode === "login" ? "bg-[#e9262a] text-white font-bold" : "text-zinc-400 hover:text-white"
              }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode("signup");
                setAuthError("");
              }}
              className={`py-2 rounded-lg transition-colors cursor-pointer ${
                authMode === "signup" ? "bg-[#e9262a] text-white font-bold" : "text-zinc-400 hover:text-white"
              }`}
            >
              Sign Up
            </button>
          </div>

          {authError && (
            <div className="p-3 rounded-lg bg-red-950/40 border border-red-900 text-xs text-red-300">
              {authError}
            </div>
          )}

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            {authMode === "signup" && (
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono uppercase text-zinc-400 font-bold block">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  placeholder="e.g. Mayur Sharma"
                  className="w-full h-11 px-3.5 bg-black border border-zinc-800 focus:border-[#e9262a] rounded-lg text-sm text-white focus:outline-none"
                />
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-[10px] font-mono uppercase text-zinc-400 font-bold block">
                Email Address
              </label>
              <input
                type="email"
                required
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                placeholder="admin@thirty9studio.com"
                className="w-full h-11 px-3.5 bg-black border border-zinc-800 focus:border-[#e9262a] rounded-lg text-sm text-white focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-mono uppercase text-zinc-400 font-bold block">
                Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full h-11 px-3.5 bg-black border border-zinc-800 focus:border-[#e9262a] rounded-lg text-sm text-white focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={authSubmitting}
              className="w-full h-11 rounded-xl bg-[#e9262a] hover:bg-red-500 text-white text-xs font-mono uppercase tracking-wider font-bold transition-colors cursor-pointer disabled:opacity-50"
            >
              {authSubmitting
                ? "Please wait..."
                : authMode === "signup"
                ? "Create Account"
                : "Sign In"}
            </button>
          </form>

          <div className="pt-2 border-t border-zinc-900 text-center">
            <a
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-mono text-zinc-500 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Website
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-200 flex flex-col lg:flex-row font-sans">
      {/* Left Admin Sidebar */}
      <aside className="w-full lg:w-64 bg-[#0f0f12] border-b lg:border-b-0 lg:border-r border-zinc-900 flex flex-col justify-between shrink-0">
        <div className="p-6 space-y-6">
          <div className="space-y-1">
            <span className="text-[10px] font-mono tracking-[0.25em] text-[#e9262a] uppercase font-bold block">
              THIRTY9 STUDIO
            </span>
            <h1 className="text-lg font-black tracking-tight text-white uppercase">
              Admin Dashboard
            </h1>
            <div className="inline-flex items-center gap-1.5 text-[10px] font-mono text-emerald-400 pt-1">
              <Database className="w-3 h-3" />
              <span>
                {dbType === "mysql"
                  ? "MySQL (phpMyAdmin) Synced"
                  : dbType === "sqlite"
                  ? "SQLite DB Connected"
                  : "JSON DB Connected"}
              </span>
            </div>
          </div>

          {/* Forms Navigation */}
          <div className="space-y-2">
            <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 px-2 block">
              Form Entries
            </span>
            <nav className="flex lg:flex-col gap-1.5 overflow-x-auto pb-2 lg:pb-0">
              {FORM_NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveSection(item.id)}
                    className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-colors cursor-pointer shrink-0 ${
                      isActive
                        ? "bg-[#e9262a] text-white font-bold"
                        : "text-zinc-400 hover:bg-zinc-900 hover:text-white"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-mono ${
                        isActive ? "bg-black/30 text-white" : "bg-zinc-900 text-zinc-400"
                      }`}
                    >
                      {counts[item.id] ?? 0}
                    </span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Administration Navigation */}
          <div className="space-y-2">
            <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 px-2 block">
              Administration
            </span>
            <button
              type="button"
              onClick={() => setActiveSection("users")}
              className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                activeSection === "users"
                  ? "bg-[#e9262a] text-white font-bold"
                  : "text-zinc-400 hover:bg-zinc-900 hover:text-white"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Users className="w-4 h-4" />
                <span>User Management</span>
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-mono ${
                  activeSection === "users" ? "bg-black/30 text-white" : "bg-zinc-900 text-zinc-400"
                }`}
              >
                {users.length}
              </span>
            </button>
          </div>
        </div>

        {/* Logged-in User & Logout */}
        <div className="p-5 border-t border-zinc-900 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-xs font-bold text-white truncate">{currentUser.name}</div>
              <div className="text-[11px] text-zinc-500 truncate">{currentUser.email}</div>
            </div>
            <span
              className={`px-2 py-0.5 rounded border text-[9px] font-mono uppercase font-bold shrink-0 ${
                ROLE_BADGE[currentUser.role] || ROLE_BADGE.editor
              }`}
            >
              {currentUser.role}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <a
              href="/"
              className="flex items-center gap-1.5 text-[11px] font-mono uppercase text-zinc-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Website
            </a>
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-1.5 text-[11px] font-mono uppercase text-red-400 hover:text-red-300 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        </div>
      </aside>

      {/* Main Dashboard Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        {activeSection === "users" ? (
          <>
            <header className="bg-[#0f0f12]/80 backdrop-blur border-b border-zinc-900 px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-bold text-white uppercase tracking-wide flex items-center gap-2">
                  <Shield className="w-4 h-4 text-[#e9262a]" />
                  User Management
                </h2>
                <p className="text-xs text-zinc-500">
                  Manage admin, editor, and viewer accounts stored in SQLite.
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => fetchUsers()}
                  className="h-9 px-3 rounded-lg bg-zinc-900 border border-zinc-800 hover:border-[#e9262a] text-xs font-mono uppercase text-white flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${usersLoading ? "animate-spin" : ""}`} />
                  Refresh
                </button>
                {currentUser.role === "admin" && (
                  <button
                    type="button"
                    onClick={() => {
                      setUserActionError("");
                      setShowAddUserModal(true);
                    }}
                    className="h-9 px-3.5 rounded-lg bg-[#e9262a] hover:bg-red-500 text-xs font-mono uppercase font-bold text-white flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    Add User
                  </button>
                )}
              </div>
            </header>

            <main className="p-6 flex-1">
              <div className="bg-[#111114] border border-zinc-900 rounded-xl overflow-hidden">
                {usersLoading ? (
                  <div className="py-16 text-center text-xs font-mono uppercase tracking-widest text-zinc-500">
                    Loading users...
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-zinc-900 text-[10px] font-mono uppercase tracking-wider text-zinc-500 bg-black/40">
                          <th className="py-3.5 px-4">User</th>
                          <th className="py-3.5 px-4">Role</th>
                          <th className="py-3.5 px-4">Status</th>
                          <th className="py-3.5 px-4">Last Login</th>
                          <th className="py-3.5 px-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-900 text-xs">
                        {users.map((u) => {
                          const isSelf = u.id === currentUser.id;
                          const canManage = currentUser.role === "admin";
                          return (
                            <tr key={u.id} className="hover:bg-white/[0.02] transition-colors">
                              <td className="py-3.5 px-4">
                                <div className="font-bold text-white">
                                  {u.name} {isSelf && <span className="text-[10px] text-[#e9262a] font-mono">(You)</span>}
                                </div>
                                <div className="text-zinc-400 text-[11px]">{u.email}</div>
                              </td>
                              <td className="py-3.5 px-4">
                                {canManage ? (
                                  <select
                                    value={u.role}
                                    onChange={(e) => handleUpdateUser(u.id, { role: e.target.value })}
                                    className={`px-2.5 py-1 rounded border text-[10px] font-mono uppercase font-bold bg-black focus:outline-none cursor-pointer ${
                                      ROLE_BADGE[u.role] || ROLE_BADGE.editor
                                    }`}
                                  >
                                    <option value="admin">Admin</option>
                                    <option value="editor">Editor</option>
                                    <option value="viewer">Viewer</option>
                                  </select>
                                ) : (
                                  <span
                                    className={`px-2.5 py-1 rounded border text-[10px] font-mono uppercase font-bold ${
                                      ROLE_BADGE[u.role] || ROLE_BADGE.editor
                                    }`}
                                  >
                                    {u.role}
                                  </span>
                                )}
                              </td>
                              <td className="py-3.5 px-4">
                                {canManage && !isSelf ? (
                                  <button
                                    type="button"
                                    onClick={() => handleUpdateUser(u.id, { isActive: !u.isActive })}
                                    className={`px-2.5 py-1 rounded border text-[10px] font-mono uppercase font-bold cursor-pointer ${
                                      u.isActive
                                        ? "bg-emerald-950/50 text-emerald-400 border-emerald-800/60"
                                        : "bg-zinc-900 text-zinc-500 border-zinc-700"
                                    }`}
                                  >
                                    {u.isActive ? "Active" : "Disabled"}
                                  </button>
                                ) : (
                                  <span className="text-[11px] font-mono text-emerald-400">
                                    {u.isActive ? "Active" : "Disabled"}
                                  </span>
                                )}
                              </td>
                              <td className="py-3.5 px-4 font-mono text-[11px] text-zinc-400">
                                {u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleString() : "Never"}
                              </td>
                              <td className="py-3.5 px-4 text-right">
                                {canManage && !isSelf ? (
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteUser(u.id)}
                                    title="Delete user"
                                    className="p-2 rounded-lg border border-zinc-800 hover:border-red-500 text-zinc-400 hover:text-red-400 transition-colors cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                ) : (
                                  <span className="text-[10px] font-mono text-zinc-600">—</span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </main>
          </>
        ) : (
          <>
            {/* Top Bar for Form Entries */}
            <header className="bg-[#0f0f12]/80 backdrop-blur border-b border-zinc-900 px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-bold text-white uppercase tracking-wide">
                  {FORM_NAV_ITEMS.find((n) => n.id === activeSection)?.label || "All Entries"}
                </h2>
                <p className="text-xs text-zinc-500">
                  Showing {filtered.length} of {submissions.length} saved form entries
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search entries..."
                    className="h-9 pl-8 pr-3 w-48 sm:w-60 bg-black border border-zinc-800 focus:border-[#e9262a] rounded-lg text-xs text-white focus:outline-none"
                  />
                </div>

                <select
                  value={activeStatus}
                  onChange={(e) => setActiveStatus(e.target.value)}
                  className="h-9 px-3 bg-black border border-zinc-800 focus:border-[#e9262a] rounded-lg text-xs font-mono uppercase text-white focus:outline-none cursor-pointer"
                >
                  <option value="all">All Status</option>
                  <option value="new">New</option>
                  <option value="reviewed">Reviewed</option>
                  <option value="archived">Archived</option>
                </select>

                <button
                  type="button"
                  onClick={() => fetchSubmissions()}
                  className="h-9 px-3 rounded-lg bg-zinc-900 border border-zinc-800 hover:border-[#e9262a] text-xs font-mono uppercase text-white flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
                  Refresh
                </button>

                <button
                  type="button"
                  onClick={exportCsv}
                  disabled={filtered.length === 0}
                  className="h-9 px-3 rounded-lg bg-[#e9262a] hover:bg-red-500 disabled:opacity-40 text-xs font-mono uppercase font-bold text-white flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  CSV
                </button>
              </div>
            </header>

            {/* Form Entries Body */}
            <main className="p-6 space-y-6 flex-1">
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-4">
                {[
                  { label: "Total Saved", value: counts.all, icon: Inbox },
                  { label: "New / Unread", value: counts.new, icon: Clock, accent: true },
                  { label: "Careers", value: counts.careers, icon: Briefcase },
                  { label: "Bookings", value: counts.booking, icon: Calendar },
                  { label: "Inquiries", value: counts.inquiry, icon: MessageSquare },
                  { label: "Newsletter", value: counts.newsletter, icon: Mail },
                ].map((stat) => {
                  const Icon = stat.icon;
                  return (
                    <div
                      key={stat.label}
                      className="bg-[#111114] border border-zinc-900 rounded-xl p-4 space-y-1.5"
                    >
                      <div className="flex items-center justify-between text-zinc-500">
                        <span className="text-[10px] font-mono uppercase tracking-wider">{stat.label}</span>
                        <Icon className={`w-3.5 h-3.5 ${stat.accent ? "text-[#e9262a]" : "text-zinc-500"}`} />
                      </div>
                      <div className={`text-2xl font-black ${stat.accent ? "text-[#e9262a]" : "text-white"}`}>
                        {stat.value}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="bg-[#111114] border border-zinc-900 rounded-xl overflow-hidden">
                {loading ? (
                  <div className="py-16 text-center text-xs font-mono uppercase tracking-widest text-zinc-500">
                    Loading database records...
                  </div>
                ) : filtered.length === 0 ? (
                  <div className="py-16 text-center space-y-2">
                    <p className="text-sm font-bold text-white">No form entries found</p>
                    <p className="text-xs text-zinc-500">
                      Submissions from Careers, Contact, Booking, and Newsletter forms are saved here automatically.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-zinc-900 text-[10px] font-mono uppercase tracking-wider text-zinc-500 bg-black/40">
                          <th className="py-3.5 px-4">Date & Time</th>
                          <th className="py-3.5 px-4">Form</th>
                          <th className="py-3.5 px-4">Contact</th>
                          <th className="py-3.5 px-4">Summary</th>
                          <th className="py-3.5 px-4">Status</th>
                          <th className="py-3.5 px-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-900 text-xs">
                        {filtered.map((s) => {
                          const contact = getPrimaryContact(s);
                          return (
                            <tr key={s.id} className="hover:bg-white/[0.02] transition-colors">
                              <td className="py-3.5 px-4 font-mono text-[11px] text-zinc-400 whitespace-nowrap">
                                {new Date(s.createdAt).toLocaleString()}
                              </td>
                              <td className="py-3.5 px-4 whitespace-nowrap">
                                <span className="px-2.5 py-1 rounded bg-zinc-900 border border-zinc-800 text-[10px] font-mono uppercase text-[#e9262a] font-bold">
                                  {s.formType}
                                </span>
                              </td>
                              <td className="py-3.5 px-4">
                                <div className="font-bold text-white">{contact.name}</div>
                                <div className="text-zinc-400 text-[11px]">{contact.email}</div>
                              </td>
                              <td className="py-3.5 px-4 text-zinc-300 max-w-xs truncate">
                                {contact.summary}
                              </td>
                              <td className="py-3.5 px-4 whitespace-nowrap">
                                <select
                                  value={s.status}
                                  onChange={(e) =>
                                    updateSubmission(s.id, {
                                      status: e.target.value as "new" | "reviewed" | "archived",
                                    })
                                  }
                                  className={`px-2.5 py-1 rounded border text-[10px] font-mono uppercase font-bold bg-black focus:outline-none cursor-pointer ${
                                    STATUS_BADGE[s.status] || STATUS_BADGE.new
                                  }`}
                                >
                                  <option value="new">New</option>
                                  <option value="reviewed">Reviewed</option>
                                  <option value="archived">Archived</option>
                                </select>
                              </td>
                              <td className="py-3.5 px-4 whitespace-nowrap text-right">
                                <div className="inline-flex items-center gap-2">
                                  {s.data?.cvFileUrl && (
                                    <a
                                      href={pdfHref(s.data.cvFileUrl)}
                                      target="_blank"
                                      rel="noreferrer"
                                      title="View Uploaded PDF"
                                      className="p-2 rounded-lg border border-zinc-800 hover:border-[#e9262a] text-zinc-300 hover:text-white transition-colors"
                                    >
                                      <FileText className="w-3.5 h-3.5 text-[#e9262a]" />
                                    </a>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => openDetails(s)}
                                    className="px-3 py-1.5 rounded-lg border border-zinc-800 hover:border-[#e9262a] text-[11px] font-mono uppercase text-white transition-colors cursor-pointer"
                                  >
                                    View
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => deleteSubmission(s.id)}
                                    title="Delete submission"
                                    className="p-2 rounded-lg border border-zinc-800 hover:border-red-500 text-zinc-400 hover:text-red-400 transition-colors cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </main>
          </>
        )}
      </div>

      {/* Add User Modal */}
      {showAddUserModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#111114] border border-zinc-800 rounded-2xl max-w-md w-full p-6 space-y-5 relative">
            <button
              type="button"
              onClick={() => setShowAddUserModal(false)}
              className="absolute top-4 right-4 p-2 rounded-full border border-zinc-800 hover:border-[#e9262a] text-zinc-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div>
              <h3 className="text-lg font-black text-white uppercase">Add New User</h3>
              <p className="text-xs text-zinc-400">Create a new Admin, Editor, or Viewer account.</p>
            </div>

            {userActionError && (
              <div className="p-3 rounded-lg bg-red-950/40 border border-red-900 text-xs text-red-300">
                {userActionError}
              </div>
            )}

            <form onSubmit={handleCreateUser} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-zinc-400 font-bold block">Name</label>
                <input
                  type="text"
                  required
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  className="w-full h-10 px-3 bg-black border border-zinc-800 focus:border-[#e9262a] rounded-lg text-xs text-white focus:outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-zinc-400 font-bold block">Email</label>
                <input
                  type="email"
                  required
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  className="w-full h-10 px-3 bg-black border border-zinc-800 focus:border-[#e9262a] rounded-lg text-xs text-white focus:outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-zinc-400 font-bold block">Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newUserPassword}
                  onChange={(e) => setNewUserPassword(e.target.value)}
                  className="w-full h-10 px-3 bg-black border border-zinc-800 focus:border-[#e9262a] rounded-lg text-xs text-white focus:outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-zinc-400 font-bold block">Role</label>
                <select
                  value={newUserRole}
                  onChange={(e) => setNewUserRole(e.target.value as "admin" | "editor" | "viewer")}
                  className="w-full h-10 px-3 bg-black border border-zinc-800 focus:border-[#e9262a] rounded-lg text-xs text-white focus:outline-none"
                >
                  <option value="admin">Admin (Full Access)</option>
                  <option value="editor">Editor (Manage Entries)</option>
                  <option value="viewer">Viewer (Read Only)</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddUserModal(false)}
                  className="px-4 py-2 rounded-lg border border-zinc-800 text-xs font-mono uppercase text-zinc-400 hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#e9262a] hover:bg-red-500 text-white text-xs font-mono uppercase font-bold cursor-pointer"
                >
                  Create User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Submission Detail Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#111114] border border-zinc-800 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-6 relative">
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="absolute top-5 right-5 p-2 rounded-full border border-zinc-800 hover:border-[#e9262a] text-zinc-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="space-y-1 pr-10">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-[10px] font-mono uppercase text-[#e9262a] font-bold">
                  {selected.formType}
                </span>
                <span className="text-[11px] font-mono text-zinc-500">
                  {new Date(selected.createdAt).toLocaleString()}
                </span>
                {selected.emailSent && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-mono text-emerald-400">
                    <CheckCircle2 className="w-3 h-3" /> Email Sent
                  </span>
                )}
              </div>
              <h2 className="text-xl font-black text-white uppercase tracking-tight">
                {getPrimaryContact(selected).name}
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-black border border-zinc-900 rounded-xl p-4 text-xs">
              {Object.entries(selected.data || {})
                .filter(([key]) => !["cvStoredFile", "cvFileUrl"].includes(key))
                .map(([key, value]) => (
                  <div key={key} className="space-y-1 break-words">
                    <span className="text-[10px] font-mono uppercase text-zinc-500 block">
                      {key}
                    </span>
                    <span className="text-zinc-200 block">
                      {value ? String(value) : "—"}
                    </span>
                  </div>
                ))}
            </div>

            {(selected.data?.cvFileUrl || selected.data?.cvLink) && (
              <div className="flex flex-wrap items-center gap-3">
                {selected.data?.cvFileUrl && (
                  <a
                    href={pdfHref(selected.data.cvFileUrl)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#e9262a] hover:bg-red-500 text-white text-xs font-mono uppercase font-bold transition-colors"
                  >
                    <FileText className="w-4 h-4" />
                    Open Uploaded PDF ({selected.data.cvFileName || "CV.pdf"})
                  </a>
                )}
                {selected.data?.cvLink && (
                  <a
                    href={selected.data.cvLink}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-zinc-700 hover:border-[#e9262a] text-white text-xs font-mono uppercase transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" />
                    Open CV Link
                  </a>
                )}
              </div>
            )}

            <div className="space-y-3 border-t border-zinc-900 pt-4">
              <div className="flex items-center justify-between gap-4">
                <label className="text-[10px] font-mono uppercase text-zinc-400 font-bold">
                  Internal Notes & Status
                </label>
                <div className="flex items-center gap-2">
                  {(["new", "reviewed", "archived"] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => updateSubmission(selected.id, { status: st })}
                      className={`px-2.5 py-1 rounded text-[10px] font-mono uppercase border cursor-pointer transition-colors ${
                        selected.status === st
                          ? STATUS_BADGE[st]
                          : "border-zinc-800 text-zinc-500 hover:text-white"
                      }`}
                    >
                      {st === "archived" && <Archive className="w-3 h-3 inline mr-1" />}
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <textarea
                rows={3}
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
                placeholder="Add internal review notes..."
                className="w-full p-3 bg-black border border-zinc-800 focus:border-[#e9262a] rounded-lg text-xs text-white focus:outline-none"
              />

              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => deleteSubmission(selected.id)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-red-900/60 bg-red-950/30 hover:bg-red-950/60 text-red-400 text-xs font-mono uppercase font-bold cursor-pointer transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete Entry
                </button>
                <button
                  type="button"
                  onClick={handleSaveNotes}
                  disabled={savingNotes}
                  className="px-4 py-2 rounded-lg bg-[#e9262a] hover:bg-red-500 text-white text-xs font-mono uppercase font-bold cursor-pointer disabled:opacity-50"
                >
                  {savingNotes ? "Saving..." : "Save Notes"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
