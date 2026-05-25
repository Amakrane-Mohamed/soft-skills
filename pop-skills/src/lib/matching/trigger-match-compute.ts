/**
 * Fire-and-forget: ask the compute-match-scores edge function to refresh
 * scores for a specific student or offer.  Errors are silently swallowed
 * because this is a background optimisation, not critical path.
 */
export function triggerMatchCompute(params: { student_id?: string; offer_id?: string }): void {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url) return;

  const endpoint = `${url}/functions/v1/compute-match-scores`;
  void fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  }).catch(() => {});
}
