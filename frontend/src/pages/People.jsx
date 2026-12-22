import ResourcePage from "../components/ResourcePage";
import { useAuth } from "../lib/auth";
import { useData } from "../lib/data";

const GENDERS = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "other", label: "Other" },
];

// Students and faculty have the same shape, apart from the name field.
function People({ nameKey, ...props }) {
  const { role } = useAuth();
  const isAdmin = role === "admin";

  return (
    <ResourcePage
      {...props}
      canCreate={isAdmin}
      canDelete={isAdmin}
      describe={(p) => p[nameKey]}
      searchText={(p) => `${p.email} ${p.phone_number}`}
      columns={[
        {
          label: "Name",
          render: (p) => (
            <>
              {p[nameKey]}
              <span className="block font-normal text-muted md:hidden">{p.email}</span>
            </>
          ),
        },
        { label: "Email", render: (p) => p.email, className: "hidden md:table-cell" },
        { label: "Phone", render: (p) => p.phone_number, className: "hidden sm:table-cell tabular-nums" },
        { label: "Gender", render: (p) => p.gender, className: "hidden lg:table-cell capitalize" },
        { label: "ID", render: (p) => p.id, className: "hidden sm:table-cell tabular-nums" },
      ]}
      fields={[
        { name: nameKey, label: "Full name", minLength: 2, maxLength: 100, autoComplete: "off" },
        { name: "email", label: "Email", type: "email", maxLength: 255, autoComplete: "off" },
        { name: "phone_number", label: "Phone number", type: "tel", minLength: 10, maxLength: 20, autoComplete: "off", hint: "10 to 20 characters" },
        { name: "gender", label: "Gender", options: GENDERS, placeholder: "Select gender" },
      ]}
    />
  );
}

export function Students() {
  const { enrollments } = useData();
  return (
    <People
      key="students"
      collection="students"
      title="Students"
      noun="student"
      description="Everyone registered to take courses."
      nameKey="student_name"
      deleteNote={(s) => {
        const count = enrollments.items.filter((e) => e.student_id === s.id).length;
        return count ? `Their course enrollments (${count}) will be deleted too.` : "";
      }}
    />
  );
}

export function Faculty() {
  return (
    <People
      key="faculties"
      collection="faculties"
      title="Faculty"
      noun="faculty member"
      description="Teaching staff and their contact details."
      nameKey="faculty_name"
    />
  );
}
