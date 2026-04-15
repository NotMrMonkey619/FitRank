export default function NotConfigured({ feature }: { feature: string }) {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="max-w-md text-center space-y-5">
        <div className="text-4xl">🔌</div>
        <h2 className="text-xl font-bold text-white">Supabase not connected</h2>
        <p className="text-white/50 text-sm leading-relaxed">
          {feature} requires a Supabase project. Follow the steps below to enable it.
        </p>

        <ol className="text-left text-sm text-white/60 space-y-3 bg-white/5 border border-white/10 rounded-2xl p-5">
          <li>
            <span className="text-white font-medium">1. Create a free project</span> at{" "}
            <span className="text-indigo-400">supabase.com</span>
          </li>
          <li>
            <span className="text-white font-medium">2. Run the schema</span> — paste the contents of{" "}
            <code className="text-indigo-300 bg-white/10 px-1 rounded">lib/supabase/schema.sql</code>{" "}
            into your project's SQL Editor
          </li>
          <li>
            <span className="text-white font-medium">3. Add your credentials</span> — copy{" "}
            <code className="text-indigo-300 bg-white/10 px-1 rounded">.env.local.example</code>{" "}
            to{" "}
            <code className="text-indigo-300 bg-white/10 px-1 rounded">.env.local</code>{" "}
            and fill in your project URL and anon key
          </li>
          <li>
            <span className="text-white font-medium">4. Restart the dev server</span> —{" "}
            <code className="text-indigo-300 bg-white/10 px-1 rounded">npm run dev</code>
          </li>
        </ol>

        <a href="/"
          className="inline-block px-5 py-2.5 rounded-xl border border-white/20 hover:border-white/40 text-white/60 hover:text-white text-sm font-medium transition">
          ← Back to rankings
        </a>
      </div>
    </div>
  );
}
