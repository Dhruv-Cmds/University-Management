import ResourcePage from "../components/ResourcePage";
import { useAuth } from "../lib/auth";
import { useData } from "../lib/data";

export default function Courses() {
  const { role } = useAuth();
  const { enrollments } = useData();
  const enrolled = (course) => enrollments.items.filter((e) => e.course_id === course.id).length;

  return (
    <ResourcePage
      collection="courses"
      title="Courses"
      noun="course"
      description="Courses students can enroll in."
      canCreate
      canDelete={role === "admin"}
      describe={(c) => c.course_name}
      columns={[
        { label: "Course", render: (c) => c.course_name },
        {
          label: "Students",
          render: (c) => (enrollments.status === "ready" ? enrolled(c) : "–"),
          className: "w-28 text-right tabular-nums",
        },
        { label: "ID", render: (c) => c.id, className: "hidden w-24 text-right tabular-nums sm:table-cell" },
      ]}
      fields={[{ name: "course_name", label: "Course name", minLength: 2, maxLength: 100, autoComplete: "off" }]}
      deleteNote={(c) => (enrolled(c) ? `Its student enrollments (${enrolled(c)}) will be deleted too.` : "")}
    />
  );
}
