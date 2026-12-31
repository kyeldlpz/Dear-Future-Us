import type { LifecycleStatus } from "./constants";
export type { LifecycleStatus };

export interface CapsuleTiming {
  lifecycle_status: LifecycleStatus;
  opens_at: string;
  closes_at: string;
  reveals_at: string;
  early_closed_at?: string | null;
  opened_at?: string | null;
  archived_at?: string | null;
}

/**
 * Authoritatively derives a capsule's effective lifecycle status from server time
 * so availability never depends solely on cron jobs or client clocks.
 */
export function deriveLifecycleStatus(
  capsule: CapsuleTiming,
  serverNow: Date = new Date()
): LifecycleStatus {
  const now = serverNow.getTime();
  const opensAt = new Date(capsule.opens_at).getTime();
  const closesAt = new Date(capsule.closes_at).getTime();
  const revealsAt = new Date(capsule.reveals_at).getTime();

  if (capsule.lifecycle_status === "archived" || capsule.archived_at) {
    return "archived";
  }

  if (capsule.lifecycle_status === "draft") {
    return "draft";
  }

  if (capsule.lifecycle_status === "opened" && now >= revealsAt) {
    return "opened";
  }

  if (now >= revealsAt) {
    return "ready_to_open";
  }

  if (capsule.early_closed_at || capsule.lifecycle_status === "sealed" || now >= closesAt) {
    return "sealed";
  }

  if (now < opensAt) {
    return "draft";
  }

  return "accepting";
}

export function canAcceptContributions(
  capsule: CapsuleTiming,
  serverNow: Date = new Date()
): boolean {
  const status = deriveLifecycleStatus(capsule, serverNow);
  if (status !== "accepting") return false;
  const now = serverNow.getTime();
  return now >= new Date(capsule.opens_at).getTime() && now < new Date(capsule.closes_at).getTime();
}

export function canRevealCapsule(
  capsule: CapsuleTiming,
  serverNow: Date = new Date()
): boolean {
  const now = serverNow.getTime();
  return (
    now >= new Date(capsule.reveals_at).getTime() &&
    capsule.lifecycle_status !== "draft"
  );
}

export function getLifecycleLabel(status: LifecycleStatus): string {
  switch (status) {
    case "draft":
      return "Draft";
    case "accepting":
      return "Open for Notes";
    case "sealed":
      return "Sealed & Waiting";
    case "ready_to_open":
      return "Ready to Open";
    case "opened":
      return "Opened";
    case "archived":
      return "Archived";
  }
}
