export function formatINR(amount: number, opts?: { signed?: boolean }): string {
  const abs = Math.abs(Math.round(amount));
  const formatted = abs.toLocaleString("en-IN");
  if (opts?.signed) {
    if (amount < 0) return `−₹${formatted}`;
    if (amount > 0) return `+₹${formatted}`;
  }
  return amount < 0 ? `−₹${formatted}` : `₹${formatted}`;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatConfidence(conf: number | null): string {
  if (conf === null || Number.isNaN(conf)) return "N/A";
  return `${Math.round(conf * 100)}% sure`;
}

export function getStatusLabel(status: string): string {
  switch (status) {
    case "under_review":
      return "Being reviewed";
    case "approved":
      return "Approved";
    case "partly_approved":
      return "Partly approved";
    case "escalated":
      return "Escalated";
    default:
      return "Please check this";
  }
}

export function formatTimestampIST(iso: string): string {
  try {
    const date = new Date(iso);
    return date.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  } catch {
    return iso;
  }
}
