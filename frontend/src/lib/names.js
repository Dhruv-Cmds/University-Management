import { useMemo } from "react";
import { useData } from "./data";

// Enrollments only carry IDs; this looks up the matching names.
export function useNames() {
  const { students, courses } = useData();
  return useMemo(() => {
    const studentNames = new Map(students.items.map((s) => [s.id, s.student_name]));
    const courseNames = new Map(courses.items.map((c) => [c.id, c.course_name]));
    return {
      student: (id) => studentNames.get(id) ?? `Student ${id}`,
      course: (id) => courseNames.get(id) ?? `Course ${id}`,
    };
  }, [students.items, courses.items]);
}
