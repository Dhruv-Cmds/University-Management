import ResourcePage from "../components/ResourcePage";
import { useData } from "../lib/data";
import { useNames } from "../lib/names";

export default function Enrollments() {
  const { students, courses, enrollments } = useData();
  const names = useNames();

  const ready = students.status === "ready" && courses.status === "ready";
  const blocked =
    ready && (!students.items.length || !courses.items.length)
      ? "Add at least one student and one course before enrolling."
      : "";

  const courseOptions = ({ student_id }) => {
    const taken = new Set(
      enrollments.items.filter((e) => String(e.student_id) === student_id).map((e) => e.course_id),
    );
    return courses.items.map((c) => ({
      value: String(c.id),
      label: taken.has(c.id) ? `${c.course_name} (already enrolled)` : c.course_name,
      disabled: taken.has(c.id),
    }));
  };

  return (
    <ResourcePage
      collection="enrollments"
      title="Enrollments"
      noun="enrollment"
      addLabel="Enroll student"
      description="Which students are taking which courses."
      canCreate
      canDelete
      blocked={blocked}
      describe={(e) => `${names.student(e.student_id)} in ${names.course(e.course_id)}`}
      columns={[
        { label: "Student", render: (e) => names.student(e.student_id) },
        { label: "Course", render: (e) => names.course(e.course_id) },
        { label: "ID", render: (e) => e.id, className: "hidden w-24 text-right tabular-nums sm:table-cell" },
      ]}
      fields={[
        {
          name: "student_id",
          label: "Student",
          placeholder: "Select a student",
          options: students.items.map((s) => ({ value: String(s.id), label: `${s.student_name} (${s.email})` })),
        },
        { name: "course_id", label: "Course", placeholder: "Select a course", options: courseOptions },
      ]}
      toBody={(v) => ({ student_id: Number(v.student_id), course_id: Number(v.course_id) })}
    />
  );
}
