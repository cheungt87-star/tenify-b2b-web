"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ConfirmDialog } from "@/components/b2b/confirm-dialog";
import { useToast } from "@/components/b2b/toast";
import { inviteLinkDisplay } from "@/lib/invite-token";

export type TeamMember = {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  job_title: string | null;
  role: string;
  status: string;
  last_active: string | null;
};

type Seats = {
  used: number;
  seatLimit: number | null;
};

type Props = {
  isAdmin: boolean;
  meId: string;
  companyName: string;
  planName: string;
  /** Currently locked domain (null = unlocked). */
  allowedDomain: string | null;
  /** Label domain for the switch (company or admin email). Null = hide switch (free-mail). */
  domainLabel: string | null;
  inviteToken: string | null;
  members: TeamMember[];
  seats: Seats;
};

function formatLastActive(iso: string | null): { label: string; stale: boolean } {
  if (!iso) return { label: "Never", stale: true };
  const then = Date.parse(iso);
  if (!Number.isFinite(then)) return { label: "Never", stale: true };
  const days = Math.floor((Date.now() - then) / (24 * 60 * 60 * 1000));
  if (days <= 0) return { label: "Today", stale: false };
  if (days === 1) return { label: "Yesterday", stale: false };
  if (days < 7) return { label: `${days} days ago`, stale: false };
  return { label: `${days} days ago`, stale: true };
}

function initials(first: string, last: string) {
  return `${first[0] ?? ""}${last[0] ?? ""}`.toUpperCase() || "?";
}

export function TeamCard({
  isAdmin,
  meId,
  companyName,
  planName,
  allowedDomain,
  domainLabel,
  inviteToken: initialToken,
  members,
  seats,
}: Props) {
  const router = useRouter();
  const { toast } = useToast();
  const [token, setToken] = useState(initialToken);
  const [domainOn, setDomainOn] = useState(Boolean(allowedDomain));
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [usersOpen, setUsersOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [menuId, setMenuId] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const [confirm, setConfirm] = useState<null | {
    title: string;
    body: string;
    label: string;
    danger?: boolean;
    action: () => Promise<void>;
  }>(null);

  useEffect(() => setToken(initialToken), [initialToken]);
  useEffect(() => setDomainOn(Boolean(allowedDomain)), [allowedDomain]);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (!menuRef.current?.contains(e.target as Node)) setMenuId(null);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setMenuId(null);
    }
    document.addEventListener("click", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const seatLimit = seats.seatLimit;
  const used = seats.used;
  const seatsFull = seatLimit != null && used >= seatLimit;
  const linkOff = seatsFull;
  const displayUrl = token ? inviteLinkDisplay(token) : "";
  const showDomainSwitch = Boolean(domainLabel);

  const meterPct =
    seatLimit == null ? Math.min(100, used * 10) : Math.min(100, (used / seatLimit) * 100);

  async function copyLink() {
    if (linkOff || !token) return;
    try {
      await navigator.clipboard.writeText(`https://${displayUrl}`);
      toast("Link copied");
      void fetch("/api/b2b/invite-link/copied", { method: "POST" });
    } catch {
      toast("Could not copy link");
    }
  }

  async function resetLink() {
    setBusy(true);
    try {
      const response = await fetch("/api/b2b/invite-link/reset", { method: "POST" });
      const data = (await response.json()) as { error?: string; token?: string };
      if (!response.ok) {
        toast(data.error || "Could not reset link");
        return;
      }
      setToken(data.token ?? null);
      toast("Invite link reset");
      router.refresh();
    } catch {
      toast("Check your connection and try again");
    } finally {
      setBusy(false);
      setConfirm(null);
    }
  }

  async function toggleDomain(next: boolean) {
    setBusy(true);
    try {
      const response = await fetch("/api/b2b/invite-link", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ domainLock: next }),
      });
      const data = (await response.json()) as {
        error?: string;
        domainLockOn?: boolean;
      };
      if (!response.ok) {
        toast(data.error || "Could not update domain lock");
        return;
      }
      setDomainOn(Boolean(data.domainLockOn));
      router.refresh();
    } catch {
      toast("Check your connection and try again");
    } finally {
      setBusy(false);
    }
  }

  async function setRole(member: TeamMember, role: "admin" | "general") {
    setBusy(true);
    try {
      const response = await fetch(`/api/b2b/team/${member.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        toast(data.error || "Could not update role");
        return;
      }
      toast(
        role === "admin"
          ? `${member.first_name} is now an admin.`
          : `${member.first_name} is now a general member.`,
      );
      router.refresh();
    } catch {
      toast("Check your connection and try again");
    } finally {
      setBusy(false);
      setConfirm(null);
    }
  }

  async function removeMember(member: TeamMember) {
    setBusy(true);
    try {
      const response = await fetch(`/api/b2b/team/${member.id}`, { method: "DELETE" });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        toast(data.error || "Could not remove member");
        return;
      }
      toast(`${member.first_name} ${member.last_name} removed. 1 seat freed.`);
      router.refresh();
    } catch {
      toast("Check your connection and try again");
    } finally {
      setBusy(false);
      setConfirm(null);
    }
  }

  return (
    <section className="rounded-[24px] border border-neutral-200 bg-true-white p-6 max-[760px]:p-[18px]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold tracking-tight text-navy-900">Team</h2>
          <p className="mt-1 text-sm text-neutral-600">
            {seatLimit == null
              ? `${used} seats used`
              : `${used} of ${seatLimit} seats used`}
          </p>
        </div>
        <span className="text-sm text-neutral-600">{planName}</span>
      </div>

      <div
        className={`mt-3 h-2 overflow-hidden rounded bg-neutral-200 ${seatsFull ? "" : ""}`}
      >
        <i
          className={`block h-full rounded ${seatsFull ? "bg-action-pressed" : "bg-brand"}`}
          style={{ width: `${meterPct}%` }}
        />
      </div>

      {isAdmin && token ? (
        <div className="mt-6">
          <h3 className="text-base font-extrabold text-navy-900">Invite link</h3>
          <p className="mt-1 text-sm text-neutral-600">
            Share it with your team. People who join take a seat and start as General.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <div
              className={`flex h-12 min-w-0 flex-1 basis-[280px] items-center overflow-hidden rounded-xl border border-neutral-300 bg-panel-grey px-4 text-[15px] font-semibold text-ellipsis whitespace-nowrap ${
                linkOff ? "text-neutral-500 line-through" : "text-navy-900"
              }`}
            >
              {displayUrl}
            </div>
            <button
              type="button"
              disabled={linkOff || busy}
              onClick={() => void copyLink()}
              className="btn-primary min-h-11 px-5 disabled:cursor-not-allowed disabled:opacity-45"
            >
              Copy link
            </button>
          </div>

          {linkOff ? (
            <div className="mt-3.5 flex items-center gap-2.5 rounded-xl bg-[#fbf0da] px-3.5 py-3 text-sm text-[#5a4a1f]">
              <span>
                All seats are used, so the link is paused. Remove a member to free a
                seat. Need more seats?{" "}
                <a href="mailto:hello@tenify.ae" className="font-bold underline">
                  Talk to us
                </a>
              </span>
            </div>
          ) : null}

          <button
            type="button"
            className="mt-4 inline-flex items-center gap-2 border-0 bg-transparent p-1.5 pl-0 text-[15px] font-extrabold text-navy-900"
            aria-expanded={settingsOpen}
            onClick={() => setSettingsOpen((o) => !o)}
          >
            {settingsOpen ? "Hide settings" : "Link settings"}
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
              className={settingsOpen ? "rotate-180" : ""}
            >
              <path
                d="M4 6l4 4 4-4"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          {settingsOpen ? (
            <div className="mt-2.5 flex flex-col gap-3.5 border-t border-neutral-200 pt-4">
              {showDomainSwitch ? (
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <b className="block text-[15px] font-bold text-navy-900">
                      Only allow @{domainLabel} emails
                    </b>
                    <span className="text-[13.5px] leading-snug text-neutral-600">
                      Blocks personal addresses from using the link.
                    </span>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={domainOn}
                    disabled={busy}
                    aria-label="Restrict to company email domain"
                    onClick={() => void toggleDomain(!domainOn)}
                    className={`relative h-7 w-[46px] shrink-0 rounded-full border-0 transition-colors after:absolute after:top-[3px] after:left-[3px] after:h-[22px] after:w-[22px] after:rounded-full after:bg-true-white after:shadow after:transition-transform ${
                      domainOn
                        ? "bg-brand after:translate-x-[18px]"
                        : "bg-neutral-300"
                    } disabled:opacity-50`}
                  />
                </div>
              ) : null}
              <div className="flex items-start justify-between gap-4">
                <div>
                  <b className="block text-[15px] font-bold text-navy-900">Reset link</b>
                  <span className="text-[13.5px] leading-snug text-neutral-600">
                    Creates a new link and stops the old one working.
                  </span>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    setConfirm({
                      title: "Reset invite link?",
                      body: "The current link will stop working straight away. Existing members are not affected.",
                      label: "Reset link",
                      danger: false,
                      action: resetLink,
                    })
                  }
                  className="min-h-9 rounded-full border border-neutral-300 px-4 text-sm font-bold text-navy-900 hover:bg-neutral-50"
                >
                  Reset link
                </button>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      <hr className="mt-4 border-0 border-t border-neutral-200" />

      <button
        type="button"
        className="mt-4 inline-flex items-center gap-2 border-0 bg-transparent p-1.5 pl-0 text-[15px] font-extrabold text-navy-900"
        aria-expanded={usersOpen}
        onClick={() => setUsersOpen((o) => !o)}
      >
        {usersOpen ? "Hide users" : "See users"}
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
          className={usersOpen ? "rotate-180" : ""}
        >
          <path
            d="M4 6l4 4 4-4"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {usersOpen ? (
        <div className="mt-2.5 overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr>
                <th className="px-3 pb-2.5 text-left text-xs font-extrabold tracking-wide text-neutral-500 uppercase">
                  Name
                </th>
                <th className="px-3 pb-2.5 text-left text-xs font-extrabold tracking-wide text-neutral-500 uppercase">
                  Role
                </th>
                <th className="hidden px-3 pb-2.5 text-left text-xs font-extrabold tracking-wide text-neutral-500 uppercase max-[760px]:hidden sm:table-cell">
                  Last active
                </th>
                <th className="px-3 pb-2.5 text-right">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {members.map((m) => {
                const active = formatLastActive(m.last_active);
                const isMe = m.id === meId;
                const name = `${m.first_name} ${m.last_name}`.trim();
                return (
                  <tr key={m.id} className="border-t border-neutral-200">
                    <td className="px-3 py-3.5 align-middle text-[14.5px]">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full bg-brand-soft text-sm font-extrabold text-brand">
                          {initials(m.first_name, m.last_name)}
                        </span>
                        <span className="min-w-0">
                          <b className="block text-[15px] font-bold text-navy-900">
                            {name}
                            {isMe ? (
                              <span className="ml-1.5 text-xs font-bold text-neutral-500">
                                you
                              </span>
                            ) : null}
                          </b>
                          <small className="block truncate text-[13px] text-neutral-600">
                            {m.email}
                          </small>
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-3.5 align-middle">
                      <span
                        className={`inline-block rounded-full px-2.5 py-1 text-[12.5px] font-extrabold ${
                          m.role === "admin"
                            ? "bg-navy-900 text-true-white"
                            : "bg-neutral-100 text-neutral-600"
                        }`}
                      >
                        {m.role === "admin" ? "Admin" : "General"}
                      </span>
                    </td>
                    <td
                      className={`hidden px-3 py-3.5 align-middle text-[14.5px] sm:table-cell ${
                        active.stale ? "font-bold text-[#b9852a]" : "text-navy-900"
                      }`}
                    >
                      {active.label}
                    </td>
                    <td className="px-3 py-3.5 text-right align-middle">
                      {isAdmin && !isMe ? (
                        <div className="relative inline-block" ref={menuId === m.id ? menuRef : null}>
                          <button
                            type="button"
                            aria-label={`Actions for ${name}`}
                            className="h-9 w-9 rounded-[10px] text-xl font-extrabold leading-none hover:bg-panel-grey"
                            onClick={(e) => {
                              e.stopPropagation();
                              setMenuId(menuId === m.id ? null : m.id);
                            }}
                          >
                            ···
                          </button>
                          {menuId === m.id ? (
                            <div
                              role="menu"
                              className="absolute top-[calc(100%+4px)] right-0 z-20 min-w-[230px] rounded-2xl border border-neutral-200 bg-true-white p-1.5 text-left shadow-lg"
                            >
                              {m.role === "general" ? (
                                <button
                                  type="button"
                                  role="menuitem"
                                  className="block w-full rounded-[10px] px-3 py-2.5 text-left text-[14.5px] font-semibold hover:bg-panel-grey"
                                  onClick={() => {
                                    setMenuId(null);
                                    void setRole(m, "admin");
                                  }}
                                >
                                  Make admin
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  role="menuitem"
                                  className="block w-full rounded-[10px] px-3 py-2.5 text-left text-[14.5px] font-semibold hover:bg-panel-grey"
                                  onClick={() => {
                                    setMenuId(null);
                                    setConfirm({
                                      title: "Remove admin access?",
                                      body: `${name} will keep their seat and can still run inspections, but can no longer manage the team or company.`,
                                      label: "Remove admin access",
                                      danger: false,
                                      action: () => setRole(m, "general"),
                                    });
                                  }}
                                >
                                  Remove admin access
                                </button>
                              )}
                              <hr className="my-1.5 border-0 border-t border-neutral-200" />
                              <button
                                type="button"
                                role="menuitem"
                                className="block w-full rounded-[10px] px-3 py-2.5 text-left text-[14.5px] font-semibold text-danger hover:bg-panel-grey"
                                onClick={() => {
                                  setMenuId(null);
                                  setConfirm({
                                    title: `Remove ${name}?`,
                                    body: `They lose access to Tenify straight away and their seat is freed. Reports they completed stay with ${companyName}.`,
                                    label: `Remove ${m.first_name}`,
                                    action: () => removeMember(m),
                                  });
                                }}
                              >
                                Remove from company
                              </button>
                            </div>
                          ) : null}
                        </div>
                      ) : null}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : null}

      <ConfirmDialog
        open={Boolean(confirm)}
        title={confirm?.title ?? ""}
        body={confirm?.body ?? ""}
        confirmLabel={confirm?.label ?? "Confirm"}
        danger={confirm?.danger !== false}
        busy={busy}
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          if (confirm) void confirm.action();
        }}
      />
    </section>
  );
}
