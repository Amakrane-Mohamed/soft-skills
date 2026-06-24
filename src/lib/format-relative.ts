/** Human-readable relative time for application list (no date-fns dependency). */
export function relativeTimeLabels(iso: string, nowMs = Date.now()): { fr: string; en: string } {
  const t = new Date(iso).getTime();
  if (!Number.isFinite(t)) {
    return { fr: "Récemment", en: "Recently" };
  }
  const diff = Math.max(0, nowMs - t);
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return { fr: "À l’instant", en: "Just now" };
  if (mins < 60) return { fr: `Il y a ${mins} min`, en: `${mins} min ago` };
  const hours = Math.floor(mins / 60);
  if (hours < 24) return { fr: `Il y a ${hours} h`, en: `${hours} h ago` };
  const days = Math.floor(hours / 24);
  if (days === 1) return { fr: "Hier", en: "Yesterday" };
  if (days < 7) return { fr: `Il y a ${days} jours`, en: `${days} days ago` };
  const weeks = Math.floor(days / 7);
  if (weeks < 5) return { fr: `Il y a ${weeks} sem.`, en: `${weeks} wk ago` };
  const months = Math.floor(days / 30);
  return { fr: `Il y a ${months} mois`, en: `${months} mo ago` };
}
