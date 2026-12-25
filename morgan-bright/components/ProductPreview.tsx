export function ProductPreview() {
  const students = [
    { name: "Ava M.", status: "Reteach", pathway: "Visual", progress: 42 },
    { name: "Jonah R.", status: "On track", pathway: "Verbal", progress: 78 },
    { name: "Leila S.", status: "Extend", pathway: "Kinesthetic", progress: 91 },
    { name: "Marcus T.", status: "Check-in", pathway: "Auditory", progress: 61 },
  ];

  return (
    <div className="overflow-hidden rounded-xl border border-white/10 bg-white shadow-[0_24px_60px_rgba(4,24,57,0.35)]">
      <div className="flex items-center justify-between border-b border-line bg-navy px-4 py-3 text-white sm:px-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-white/70">
            Teacher workspace
          </p>
          <p className="text-sm font-bold">Grade 4 · Period 2</p>
        </div>
        <span className="rounded bg-accent px-2.5 py-1 text-xs font-bold">
          Live class view
        </span>
      </div>

      <div className="grid gap-4 p-4 sm:grid-cols-3 sm:p-5">
        {[
          { label: "Screened", value: "28" },
          { label: "Need a new path", value: "7" },
          { label: "Weekly mastery", value: "74%" },
        ].map((stat) => (
          <div key={stat.label} className="rounded bg-paper-warm p-3">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-mute">
              {stat.label}
            </p>
            <p className="mt-1 text-2xl font-bold text-navy">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="border-t border-line px-4 pb-4 sm:px-5 sm:pb-5">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-sm font-bold text-navy">Learning profiles</p>
          <p className="text-xs text-mute">Diagnose · Adapt · Monitor</p>
        </div>
        <ul className="space-y-2">
          {students.map((student) => (
            <li
              key={student.name}
              className="grid grid-cols-[1fr_auto] items-center gap-3 rounded border border-line px-3 py-2.5 sm:grid-cols-[7rem_6rem_1fr_3rem]"
            >
              <span className="text-sm font-semibold text-ink">{student.name}</span>
              <span className="hidden text-xs font-semibold text-accent sm:inline">
                {student.status}
              </span>
              <span className="hidden h-2 overflow-hidden rounded-full bg-paper-warm sm:block">
                <span
                  className="block h-full rounded-full bg-navy"
                  style={{ width: `${student.progress}%` }}
                />
              </span>
              <span className="text-right text-xs font-semibold text-navy">
                {student.progress}%
              </span>
              <span className="col-span-2 text-xs text-mute sm:hidden">
                {student.status} · {student.pathway}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
