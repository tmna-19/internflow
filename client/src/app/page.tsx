
import Link from "next/link";

const features = [
  {
    number: "01",
    title: "Track every application",
    description:
      "Keep all your internship applications organized in one place. Never lose track of an opportunity.",
  },
  {
    number: "02",
    title: "Know your progress",
    description:
      "See your applications, interviews, offers and rejections through a clear dashboard.",
  },
  {
    number: "03",
    title: "Stay organized",
    description:
      "Manage deadlines, company details and application statuses without messy spreadsheets.",
  },
];

const applications = [
  {
    company: "Google",
    role: "Software Engineering Intern",
    status: "Interview",
    color: "text-violet-300 bg-violet-400/10",
  },
  {
    company: "Microsoft",
    role: "Frontend Developer Intern",
    status: "Applied",
    color: "text-blue-300 bg-blue-400/10",
  },
  {
    company: "Adobe",
    role: "Product Engineering Intern",
    status: "Shortlisted",
    color: "text-emerald-300 bg-emerald-400/10",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#080B18] text-white">
      {/* Navigation */}
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6 lg:px-10">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600 text-xl font-bold">
            I
          </div>
          <span className="text-2xl font-bold tracking-tight">
            Intern<span className="text-violet-400">Flow</span>
          </span>
        </Link>

        <div className="hidden items-center gap-9 text-sm text-gray-400 md:flex">
          <a href="#features" className="transition hover:text-white">
            Features
          </a>
          <a href="#about" className="transition hover:text-white">
            About
          </a>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="hidden rounded-lg px-4 py-2 text-sm text-gray-300 transition hover:text-white sm:block"
          >
            Log in
          </Link>
          <Link
            href="/register"
            className="rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-semibold transition hover:bg-violet-500"
          >
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative mx-auto grid max-w-7xl items-center gap-16 px-6 pb-24 pt-20 lg:grid-cols-2 lg:px-10 lg:pb-32 lg:pt-28">
        <div className="absolute left-0 top-10 -z-0 h-72 w-72 rounded-full bg-violet-600/20 blur-[120px]" />

        <div className="relative z-10">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-400/10 px-4 py-2 text-sm text-violet-300">
            <span className="h-2 w-2 rounded-full bg-violet-400" />
            Your internship journey, simplified
          </div>

          <h1 className="max-w-2xl text-5xl font-bold leading-tight tracking-tight sm:text-6xl lg:text-7xl">
            Your career starts with{" "}
            <span className="bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
              one smart move.
            </span>
          </h1>

          <p className="mt-7 max-w-xl text-lg leading-8 text-gray-400">
            Stop managing applications across endless spreadsheets.
            Track opportunities, organize interviews and take control
            of your internship journey — all in one place.
          </p>

          <div className="mt-10 flex flex-wrap gap-4">
            <Link
              href="/register"
              className="rounded-xl bg-violet-600 px-7 py-4 font-semibold shadow-lg shadow-violet-600/20 transition hover:-translate-y-1 hover:bg-violet-500"
            >
              Start tracking for free →
            </Link>
            <a
              href="#features"
              className="rounded-xl border border-white/10 px-7 py-4 font-semibold text-gray-300 transition hover:border-violet-400/50 hover:text-white"
            >
              Explore features
            </a>
          </div>

          <div className="mt-12 flex flex-wrap gap-6 text-sm text-gray-400">
            <span>✓ Simple to use</span>
            <span>✓ Organized workflow</span>
            <span>✓ Built for students</span>
          </div>
        </div>

        {/* Dashboard Preview */}
        <div className="relative z-10">
          <div className="absolute -inset-5 rounded-3xl bg-violet-600/20 blur-3xl" />

          <div className="relative rounded-2xl border border-white/10 bg-[#111629] p-5 shadow-2xl sm:p-7">
            <div className="flex items-center justify-between border-b border-white/10 pb-5">
              <div>
                <p className="text-sm text-gray-400">Dashboard overview</p>
                <h2 className="mt-1 text-xl font-semibold">
                  Welcome back!
                </h2>
              </div>
              <div className="rounded-lg bg-violet-500/10 px-3 py-2 text-sm text-violet-300">
                My workspace
              </div>
            </div>

            <div className="mt-6 grid grid-cols-3 gap-3">
              {[
                ["24", "Applied"],
                ["08", "Interviews"],
                ["03", "Offers"],
              ].map(([value, label]) => (
                <div
                  key={label}
                  className="rounded-xl border border-white/10 bg-white/[0.03] p-3 sm:p-4"
                >
                  <p className="text-2xl font-bold sm:text-3xl">{value}</p>
                  <p className="mt-1 text-xs text-gray-400 sm:text-sm">
                    {label}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-7">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-semibold">Recent applications</h3>
                <span className="text-xs text-violet-300">View all</span>
              </div>

              <div className="space-y-3">
                {applications.map((application) => (
                  <div
                    key={application.company}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-4 sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="font-semibold">{application.company}</p>
                      <p className="mt-1 text-xs text-gray-400">
                        {application.role}
                      </p>
                    </div>
                    <span
                      className={`w-fit rounded-full px-3 py-1.5 text-xs font-medium ${application.color}`}
                    >
                      {application.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 rounded-xl border border-violet-400/20 bg-violet-500/10 p-4">
              <p className="text-sm font-medium text-violet-200">
                Your next opportunity is waiting.
              </p>
              <p className="mt-1 text-xs text-gray-400">
                Stay consistent. Keep moving forward.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section
        id="features"
        className="border-t border-white/10 bg-[#0D1122] px-6 py-24 lg:px-10"
      >
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-violet-400">
              Everything in one place
            </p>
            <h2 className="mt-4 text-3xl font-bold sm:text-4xl">
              Make your internship hunt less stressful.
            </h2>
            <p className="mt-5 leading-7 text-gray-400">
              A smarter way to organize your search and focus on what
              matters — getting your next opportunity.
            </p>
          </div>

          <div className="mt-16 grid gap-6 md:grid-cols-3">
            {features.map((feature) => (
              <div
                key={feature.number}
                className="rounded-2xl border border-white/10 bg-[#111629] p-8 transition hover:-translate-y-2 hover:border-violet-400/40"
              >
                <span className="text-sm font-semibold text-violet-400">
                  {feature.number}
                </span>
                <h3 className="mt-6 text-xl font-semibold">
                  {feature.title}
                </h3>
                <p className="mt-4 leading-7 text-gray-400">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About / CTA */}
      <section id="about" className="px-6 py-24 text-center lg:px-10">
        <div className="mx-auto max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-violet-400">
            Your journey starts here
          </p>
          <h2 className="mt-5 text-4xl font-bold sm:text-5xl">
            Less searching. More progressing.
          </h2>
          <p className="mt-6 leading-7 text-gray-400">
            Take the first step towards a more organized internship
            search. Your future deserves a better workflow.
          </p>
          <Link
            href="/register"
            className="mt-9 inline-flex rounded-xl bg-violet-600 px-8 py-4 font-semibold transition hover:-translate-y-1 hover:bg-violet-500"
          >
            Create your free account →
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 px-6 py-8 lg:px-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-sm text-gray-500 sm:flex-row">
          <p>
            © {new Date().getFullYear()} InternFlow. Built for your next big move.
          </p>
          <p>Organize. Apply. Succeed.</p>
        </div>
      </footer>
    </main>
  );
}
