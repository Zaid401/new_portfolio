export const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
export const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export function getConfig() {
  if (!url || !key) throw new Error("Missing Supabase URL or publishable key.");
  return { url, key };
}
