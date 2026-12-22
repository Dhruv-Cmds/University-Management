import { Link } from "react-router";
import { useData } from "../lib/data";
import { useNames } from "../lib/names";
import { Alert, PageHeader } from "../components/ui";

const STATS = [
  { name: "students", label: "Students", to: "/students" },
  { name: "faculties", label: "Faculty", to: "/faculty" },
  { name: "courses", label: "Courses", to: "/courses" },
  { name: "enrollments", label: "Enrollments", to: "/enrollments" },
];
const TOP = 8;

export default function Overview() {
  const data = useData();
  const names = useNames();
  const { courses, enrollments } = data;
  const failed = STATS.filter((s) => data[s.name].status === "error");
  const ready = courses.status === "ready" && enrollments.status === "ready";

  const counts = new Map();
  enrollments.items.forEach((e) => counts.set(e.course_id, (counts.get(e.course_id) ?? 0) + 1));
  const ranked = courses.items
    .map((c) => ({ ...c, count: counts.get(c.id) ?? 0 }))
    .sort((a, b) => b.count - a.count);
  const max = Math.max(1, ranked[0]?.count ?? 0);

  return (
    <>
      <PageHeader title="Overview" description="Current records across the university." />

      {failed.length > 0 && (
        <div className="mb-4">
          <Alert>
            Couldn't load {failed.map((s) => s.label.toLowerCase()).join(", ")}. {data[failed[0].name].error}{" "}
            <button type="button" onClick={() => data.reload(failed.map((s) => s.name))} className="cursor-pointer font-semibold underline">
              Try again
            </button>
          </Alert>
        </div>
      )}

      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line lg:grid-cols-4">
        {STATS.map(({ name, label, to }) => (
          <Link key={name} to={to} className="bg-white p-5 outline-none transition-colors hover:bg-brand-soft focus-visible:bg-brand-soft">
            <span className="block text-sm text-muted">{label}</span>
            <span className="mt-1 block text-3xl font-semibold tracking-tight">
              {data[name].status === "ready" ? data[name].items.length.toLocaleString() : "–"}
            </span>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-5">
        <Panel title="Students per course" to="/courses" className="lg:col-span-3">
          {ranked.length ? (
            <ul className="space-y-4 p-5">
              {ranked.slice(0, TOP).map((c) => (
                <li key={c.id}>
                  <div className="mb-1.5 flex justify-between gap-4 text-sm">
                    <span className="min-w-0 truncate" title={c.course_name}>{c.course_name}</span>
                    <span className="font-medium tabular-nums">{c.count}</span>
                  </div>
                  <div className="h-2 rounded-r bg-canvas">
                    <div className="h-full rounded-r bg-brand" style={{ width: `${(c.count / max) * 100}%` }} />
                  </div>
                </li>
              ))}
              {ranked.length > TOP && (
                <li className="text-sm text-muted">Showing the {TOP} largest of {ranked.length} courses.</li>
              )}
            </ul>
          ) : (
            <Empty ready={ready} to="/courses?new=1" action="Add a course">No courses yet.</Empty>
          )}
        </Panel>

        <Panel title="Latest enrollments" to="/enrollments" className="lg:col-span-2">
          {enrollments.items.length ? (
            <ul className="divide-y divide-line">
              {enrollments.items.slice(0, 6).map((e) => (
                <li key={e.id} className="px-5 py-3 text-sm wrap-anywhere">
                  <span className="block font-medium">{names.student(e.student_id)}</span>
                  <span className="text-muted">{names.course(e.course_id)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <Empty ready={ready} to="/enrollments?new=1" action="Enroll a student">No enrollments yet.</Empty>
          )}
        </Panel>
      </div>
    </>
  );
}

function Panel({ title, to, className, children }) {
  return (
    <section className={`overflow-hidden rounded-xl border border-line bg-white ${className}`}>
      <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-3.5">
        <h2 className="font-semibold">{title}</h2>
        <Link to={to} className="text-sm font-medium text-brand underline-offset-4 hover:underline">View all</Link>
      </div>
      {children}
    </section>
  );
}

function Empty({ ready, to, action, children }) {
  return (
    <p className="px-5 py-10 text-center text-sm text-muted">
      {ready ? (
        <>
          {children}{" "}
          <Link to={to} className="font-medium text-brand underline underline-offset-4">{action}</Link>
        </>
      ) : (
        "No data to show."
      )}
    </p>
  );
}
