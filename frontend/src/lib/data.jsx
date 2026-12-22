import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useAuth } from "./auth";

const PATHS = {
  students: "/students/",
  faculties: "/faculties/",
  courses: "/courses/",
  enrollments: "/enrollments/",
};
const NAMES = Object.keys(PATHS);
const EMPTY = Object.fromEntries(NAMES.map((n) => [n, { items: [], status: "loading", error: "" }]));

const DataContext = createContext(null);

// Loads the four collections once and shares them between pages.
export function DataProvider({ children }) {
  const { authed } = useAuth();
  const [data, setData] = useState(EMPTY);

  const load = useCallback(
    async (name) => {
      try {
        const items = await authed(PATHS[name]);
        items.sort((a, b) => b.id - a.id);
        setData((d) => ({ ...d, [name]: { items, status: "ready", error: "" } }));
      } catch (error) {
        setData((d) => ({ ...d, [name]: { ...d[name], status: "error", error: error.message } }));
      }
    },
    [authed],
  );

  const reload = useCallback(
    (names = NAMES) => {
      setData((d) => ({
        ...d,
        ...Object.fromEntries(names.map((n) => [n, { ...d[n], status: "loading", error: "" }])),
      }));
      names.forEach(load);
    },
    [load],
  );

  useEffect(() => {
    NAMES.forEach(load);
  }, [load]);

  const create = useCallback(
    async (name, body) => {
      const item = await authed(PATHS[name], { method: "POST", body });
      setData((d) => ({ ...d, [name]: { ...d[name], items: [item, ...d[name].items] } }));
      return item;
    },
    [authed],
  );

  const remove = useCallback(
    async (name, id) => {
      await authed(`${PATHS[name]}${id}`, { method: "DELETE" });
      // The API also deletes the enrollments of a deleted student or course.
      const key = { students: "student_id", courses: "course_id" }[name];
      setData((d) => ({
        ...d,
        ...(key && {
          enrollments: { ...d.enrollments, items: d.enrollments.items.filter((e) => e[key] !== id) },
        }),
        [name]: { ...d[name], items: d[name].items.filter((i) => i.id !== id) },
      }));
    },
    [authed],
  );

  const value = useMemo(() => ({ ...data, reload, create, remove }), [data, reload, create, remove]);
  return <DataContext value={value}>{children}</DataContext>;
}

export const useData = () => useContext(DataContext);
