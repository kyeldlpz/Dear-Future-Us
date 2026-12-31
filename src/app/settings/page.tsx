"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Download, ShieldCheck, Trash2, AlertTriangle, Check } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/utils";

interface AccountSummary {
  exported_at: string;
  email: string | null;
  profile: {
    id: string;
    display_name: string | null;
    preferred_timezone: string | null;
    created_at: string | null;
  } | null;
  memberships: Array<{
    capsule_id: string;
    role: string;
    display_name: string;
    hide_identity: boolean;
    joined_at: string;
  }>;
  authored_contributions_metadata: Array<{
    id: string;
    capsule_id: string;
    category: string;
    visibility: string;
    submitted_at: string;
  }>;
}

export default function SettingsPage() {
  const router = useRouter();
  const [account, setAccount] = useState<AccountSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [needsAuth, setNeedsAuth] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [exportSuccess, setExportSuccess] = useState(false);
  const [exporting, setExporting] = useState(false);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetch("/api/account")
      .then(async (res) => {
        if (res.status === 401) {
          setNeedsAuth(true);
          return null;
        }
        const json = await res.json();
        if (!res.ok) {
          setError(json.error || "Could not load account details.");
          return null;
        }
        return json as AccountSummary;
      })
      .then((data) => {
        if (data) setAccount(data);
      })
      .catch(() => setError("Could not reach the server."))
      .finally(() => setLoading(false));
  }, []);

  const handleExport = async () => {
    setExporting(true);
    setExportSuccess(false);
    setError(null);
    try {
      const res = await fetch("/api/account");
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Could not export metadata.");
        return;
      }
      const blob = new Blob([JSON.stringify(json, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `dear-future-us-metadata-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setExportSuccess(true);
      window.setTimeout(() => setExportSuccess(false), 3000);
    } catch {
      setError("Could not generate export file.");
    } finally {
      setExporting(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (confirmText.trim().toUpperCase() !== "DELETE") return;
    setDeleting(true);
    setError(null);
    try {
      const res = await fetch("/api/account", { method: "DELETE" });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Could not delete your account.");
        setDeleting(false);
        return;
      }
      if (isSupabaseConfigured()) {
        const supabase = createClient();
        await supabase.auth.signOut().catch(() => {});
      }
      router.push("/");
      router.refresh();
    } catch {
      setError("Network error while deleting account.");
      setDeleting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7EBD8] text-[#1F2A44]">
      <SiteHeader />
      <main className="flex-1 mx-auto max-w-3xl w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6">
        <div className="flex items-center justify-between gap-3">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border-2 border-[#1F2A44] text-xs font-extrabold uppercase tracking-[0.06em] text-[#1F2A44] hover:bg-[#F2D35B] transition-colors shadow-[2px_2px_0_#1F2A44]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            My Jars
          </Link>
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#CFE8E2] border-2 border-[#1F2A44] ring-[3px] ring-white rotate-1 text-[11px] font-extrabold uppercase tracking-[0.06em] shadow-sm">
            Account &amp; Privacy
          </span>
        </div>

        <div className="space-y-1.5">
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.02em] text-[#1F2A44]">
            Account Settings
          </h1>
          <p className="text-sm font-medium text-[#1F2A44]/75">
            Download your capsule metadata or permanently remove your account and uploaded files.
          </p>
        </div>

        {loading && (
          <div className="bg-white border-2 border-[#1F2A44] rounded-[24px] p-8 text-center text-sm font-semibold text-[#1F2A44]/70 shadow-[4px_4px_0_#1F2A44]">
            Loading your account details…
          </div>
        )}

        {!loading && needsAuth && (
          <div className="bg-white border-2 border-[#1F2A44] rounded-[24px] p-8 text-center space-y-4 shadow-[4px_4px_0_#1F2A44]">
            <p className="font-display text-2xl font-bold">Sign in first</p>
            <p className="text-sm text-[#1F2A44]/75 max-w-sm mx-auto">
              You need to be signed in to view, export, or delete your account.
            </p>
            <Link
              href="/auth?next=/settings"
              className="inline-flex items-center justify-center px-6 py-3 min-h-[48px] rounded-full bg-[#F2D35B] border-2 border-[#1F2A44] font-extrabold uppercase tracking-[0.05em] text-xs shadow-[3px_3px_0_#1F2A44]"
            >
              Sign in
            </Link>
          </div>
        )}

        {error && (
          <div className="p-4 bg-[#F9D9D6] border-2 border-[#1F2A44] rounded-[16px] text-sm font-semibold text-[#1F2A44]">
            {error}
          </div>
        )}

        {!loading && account && (
          <div className="space-y-5">
            {/* Profile summary */}
            <section className="bg-white border-2 border-[#1F2A44] rounded-[24px] p-6 shadow-[4px_4px_0_#1F2A44] space-y-4">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.1em] text-[#2A7F9E]">
                <ShieldCheck className="w-4 h-4" />
                Signed-in Profile
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 bg-[#F7EBD8] border-2 border-[#1F2A44]/20 rounded-[14px]">
                  <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#1F2A44]/60">
                    Email
                  </p>
                  <p className="text-sm font-bold text-[#1F2A44] break-all mt-0.5">
                    {account.email || "—"}
                  </p>
                </div>
                <div className="p-4 bg-[#F7EBD8] border-2 border-[#1F2A44]/20 rounded-[14px]">
                  <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#1F2A44]/60">
                    Display Name
                  </p>
                  <p className="text-sm font-bold text-[#1F2A44] mt-0.5">
                    {account.profile?.display_name || "Friend"}
                  </p>
                </div>
                <div className="p-4 bg-[#CFE8E2] border-2 border-[#1F2A44] rounded-[14px] tabular-nums-expressive">
                  <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#1F2A44]/70">
                    Capsules Joined
                  </p>
                  <p className="font-display text-2xl font-bold text-[#1F2A44] mt-0.5">
                    {account.memberships.length}
                  </p>
                </div>
                <div className="p-4 bg-[#F2D35B] border-2 border-[#1F2A44] rounded-[14px] tabular-nums-expressive">
                  <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#1F2A44]/70">
                    Notes Sealed
                  </p>
                  <p className="font-display text-2xl font-bold text-[#1F2A44] mt-0.5">
                    {account.authored_contributions_metadata.length}
                  </p>
                </div>
              </div>
              <p className="text-xs font-medium text-[#1F2A44]/65 leading-relaxed">
                Note contents are sealed at the application layer using Supabase row-level security
                until each capsule’s reveal date. This app does not use end-to-end encryption.
              </p>
            </section>

            {/* Metadata export */}
            <section className="bg-white border-2 border-[#1F2A44] rounded-[24px] p-6 shadow-[4px_4px_0_#1F2A44] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h2 className="font-display text-xl font-bold text-[#1F2A44]">
                  Export My Metadata
                </h2>
                <p className="text-xs sm:text-sm font-medium text-[#1F2A44]/70 max-w-md">
                  Download a JSON copy of your profile, capsule memberships, and contribution
                  timestamps (no private messages from other members).
                </p>
              </div>
              <button
                type="button"
                onClick={handleExport}
                disabled={exporting}
                className="shrink-0 inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[48px] rounded-full bg-[#85CED1] text-[#1F2A44] border-2 border-[#1F2A44] text-xs font-extrabold uppercase tracking-[0.05em] shadow-[3px_3px_0_#1F2A44] hover:-translate-y-0.5 transition-all disabled:opacity-60 cursor-pointer"
              >
                {exportSuccess ? (
                  <>
                    <Check className="w-4 h-4" />
                    Downloaded
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    {exporting ? "Preparing…" : "Export JSON"}
                  </>
                )}
              </button>
            </section>

            {/* Danger zone */}
            <section className="bg-[#FFF5F4] border-2 border-[#C8322B] rounded-[24px] p-6 shadow-[4px_4px_0_#C8322B] space-y-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-[#C8322B] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h2 className="font-display text-xl font-bold text-[#C8322B]">
                    Delete Account
                  </h2>
                  <p className="text-xs sm:text-sm font-medium text-[#1F2A44]/80">
                    Permanently deletes your profile, saved drafts, sealed notes, reactions,
                    reflections, and uploaded Polaroids or voice notes. This cannot be undone.
                  </p>
                </div>
              </div>

              {!confirmOpen ? (
                <button
                  type="button"
                  onClick={() => setConfirmOpen(true)}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[46px] rounded-full bg-white text-[#C8322B] border-2 border-[#C8322B] text-xs font-extrabold uppercase tracking-[0.05em] hover:bg-[#C8322B] hover:text-white transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete My Account
                </button>
              ) : (
                <div className="p-4 bg-white border-2 border-[#1F2A44] rounded-[16px] space-y-3">
                  <label
                    htmlFor="delete-confirm"
                    className="block text-xs font-bold text-[#1F2A44]"
                  >
                    Type <span className="font-mono text-[#C8322B]">DELETE</span> to confirm permanent removal:
                  </label>
                  <input
                    id="delete-confirm"
                    type="text"
                    value={confirmText}
                    onChange={(e) => setConfirmText(e.target.value)}
                    placeholder="DELETE"
                    className="w-full min-h-[44px] px-3.5 rounded-[12px] border-2 border-[#1F2A44]/30 bg-[#F7EBD8]/60 text-sm font-bold text-[#1F2A44]"
                  />
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleDeleteAccount}
                      disabled={confirmText.trim().toUpperCase() !== "DELETE" || deleting}
                      className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-full bg-[#C8322B] text-white border-2 border-[#1F2A44] text-xs font-extrabold uppercase tracking-[0.05em] disabled:opacity-45 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                      {deleting ? "Deleting…" : "Permanently Delete"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmOpen(false);
                        setConfirmText("");
                      }}
                      className="px-5 py-2.5 min-h-[44px] rounded-full bg-white text-[#1F2A44] border-2 border-[#1F2A44] text-xs font-extrabold uppercase tracking-[0.05em] cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
