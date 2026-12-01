const required = ['VITE_SUPABASE_URL', 'VITE_SUPABASE_ANON_KEY'];
const missing = required.filter((name) => {
  const value = process.env[name]?.trim();
  return !value || value.includes('your-project') || value.includes('your_anon_key');
});

if (missing.length) {
  console.error(`Missing Vercel build variables: ${missing.join(', ')}`);
  process.exit(1);
}

try {
  const url = new URL(process.env.VITE_SUPABASE_URL);
  if (url.protocol !== 'https:') throw new Error('HTTPS is required');
} catch {
  console.error('VITE_SUPABASE_URL must be a valid HTTPS URL.');
  process.exit(1);
}
