import { Calculator } from "./components/Calculator";

export default function App() {
  return (
    <div className="min-h-screen bg-surface-950 text-surface-100">
      {/* Subtle grid background */}
      <div className="fixed inset-0 bg-[linear-gradient(rgba(99,102,241,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(99,102,241,0.03)_1px,transparent_1px)] bg-[size:64px_64px] pointer-events-none" />

      {/* Radial glow */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10">
        {/* Header */}
        <header className="border-b border-surface-800/60">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="text-white"
                    >
                      <path d="M12 2L2 7l10 5 10-5-10-5z" />
                      <path d="M2 17l10 5 10-5" />
                      <path d="M2 12l10 5 10-5" />
                    </svg>
                  </div>
                  <h1 className="text-xl font-bold text-surface-50 tracking-tight">
                    Impermanent Loss Calculator
                  </h1>
                </div>
                <p className="text-sm text-surface-400 mt-2 ml-12">
                  Simulate and visualize impermanent loss for AMM liquidity positions
                </p>
              </div>
              <div className="flex items-center gap-2 ml-12 sm:ml-0">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  No Wallet Required
                </span>
                <span className="inline-flex items-center px-3 py-1 rounded-full bg-surface-800 border border-surface-700/50 text-surface-400 text-xs font-medium">
                  50/50 Pool
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
          <Calculator />
        </main>

        {/* Footer */}
        <footer className="border-t border-surface-800/40 mt-8">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-surface-500">
              <p>
                Impermanent Loss & Yield Calculator &middot; A stateless
                simulation tool
              </p>
              <p>
                Built for{" "}
                <span className="text-surface-300 font-medium">CreateOS</span>
                {" "}&middot; No funds at risk
              </p>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}