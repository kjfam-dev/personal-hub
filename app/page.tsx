export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-8">
      <div className="mx-auto max-w-5xl">
        {/* Hero Section */}
        <div className="mb-12 text-center">
          <div className="mb-6 inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600 to-purple-600 shadow-lg">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
          </div>
          <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            KJ's Personal Hub
          </h1>
          <p className="mt-4 text-xl text-neutral-600 max-w-2xl mx-auto">
            A curated collection of productivity tools and mini-apps built for personal use.
          </p>
        </div>

        {/* Apps Grid */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {/* Planning App */}
          <a
            href="/apps/2026-planning"
            className="group relative overflow-hidden rounded-2xl bg-white p-6 shadow-lg ring-1 ring-black/5 transition-all duration-300 hover:shadow-xl hover:scale-105"
          >
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-purple-500"></div>
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-blue-100 to-purple-100">
                <span className="text-2xl">📊</span>
              </div>
              <div className="text-xs font-medium text-neutral-500 bg-green-100 px-2 py-1 rounded-full">
                Live
              </div>
            </div>
            <h3 className="text-xl font-bold text-neutral-800 group-hover:text-blue-600 transition-colors">
              2026 Planning
            </h3>
            <p className="mt-2 text-sm text-neutral-600 leading-relaxed">
              Set yearly goals, organize by categories, and track monthly tasks with beautiful kanban boards.
            </p>
            <div className="mt-4 flex items-center text-xs text-blue-600 font-medium">
              <span>Open app</span>
              <svg className="ml-1 w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </a>

          {/* Coming Soon Cards */}
          <div className="group relative overflow-hidden rounded-2xl bg-white p-6 shadow-lg ring-1 ring-black/5 transition-all duration-300 hover:shadow-xl">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-orange-400 to-red-400"></div>
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-orange-100 to-red-100">
                <span className="text-2xl">📈</span>
              </div>
              <div className="text-xs font-medium text-neutral-500 bg-orange-100 px-2 py-1 rounded-full">
                Soon
              </div>
            </div>
            <h3 className="text-xl font-bold text-neutral-800">
              Work Tracker
            </h3>
            <p className="mt-2 text-sm text-neutral-600 leading-relaxed">
              Track accomplishments, wins, and career highlights for performance reviews and updates.
            </p>
            <div className="mt-4 text-xs text-neutral-400 font-medium">
              Coming soon...
            </div>
          </div>

          <div className="group relative overflow-hidden rounded-2xl bg-white p-6 shadow-lg ring-1 ring-black/5 transition-all duration-300 hover:shadow-xl">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-green-400 to-emerald-400"></div>
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-green-100 to-emerald-100">
                <span className="text-2xl">✍️</span>
              </div>
              <div className="text-xs font-medium text-neutral-500 bg-green-100 px-2 py-1 rounded-full">
                Soon
              </div>
            </div>
            <h3 className="text-xl font-bold text-neutral-800">
              Content Drafts
            </h3>
            <p className="mt-2 text-sm text-neutral-600 leading-relaxed">
              Organize blog post ideas, drafts, and content pieces with tags and publishing workflows.
            </p>
            <div className="mt-4 text-xs text-neutral-400 font-medium">
              Coming soon...
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-16 text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 shadow-sm ring-1 ring-black/5">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-sm text-neutral-600">Built with Next.js & Tailwind CSS</span>
          </div>
        </div>
      </div>
    </main>
  );
}