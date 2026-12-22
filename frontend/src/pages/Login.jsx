import { useState } from "react";
import wave from "../assets/wave.svg";
import { Alert, Brand, Button, Field } from "../components/ui";
import { useAuth } from "../lib/auth";

// Matches the roles the API accepts.
const ROLES = [
  { value: "admin", label: "Admin" },
  { value: "faculty", label: "Faculty" },
];

export default function Login() {
  const { login, signup, notice } = useAuth();
  const [mode, setMode] = useState("login");
  const [values, setValues] = useState({ email: "", password: "", role: "admin" });
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const isSignup = mode === "signup";

  const bind = (name) => ({
    name,
    required: true,
    value: values[name],
    error: error?.fields[name],
    onChange: (e) => setValues({ ...values, [name]: e.target.value }),
  });

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    const email = values.email.trim();
    try {
      if (isSignup) {
        await signup({ ...values, email });
        setMode("login");
      }
      await login(email, values.password);
    } catch (e) {
      setError(e);
      setBusy(false);
    }
  }

  return (
    <div className="grid min-h-dvh bg-white text-ink max-lg:grid-rows-[auto_1fr] lg:grid-cols-2">
      <div className="relative flex flex-col justify-between overflow-hidden bg-navy p-6 lg:p-12">
        <Brand />
        <div className="relative z-10 hidden max-w-md pb-32 lg:block">
          <p className="text-4xl leading-tight font-semibold tracking-tight text-balance text-white">
            Student, faculty and course records in one place.
          </p>
        </div>
        <img src={wave} alt="" className="absolute inset-x-0 bottom-0 hidden w-full opacity-25 lg:block" />
      </div>

      <main className="flex justify-center px-6 py-12 lg:items-center">
        <div className="w-full max-w-sm">
          <h1 className="text-2xl font-bold tracking-tight">{isSignup ? "Create an account" : "Sign in"}</h1>
          <p className="mt-1 text-sm text-muted">
            {isSignup ? "You'll be signed in right away." : "Use your staff account to continue."}
          </p>

          <form onSubmit={submit} className="mt-8 space-y-4">
            {(error || notice) && <Alert>{error?.message ?? notice}</Alert>}
            <Field label="Email" type="email" autoComplete="email" {...bind("email")} />
            <Field
              label="Password"
              type="password"
              autoComplete={isSignup ? "new-password" : "current-password"}
              minLength={isSignup ? 6 : undefined}
              maxLength={128}
              hint={isSignup ? "At least 6 characters" : undefined}
              {...bind("password")}
            />
            {isSignup && <Field label="Role" options={ROLES} {...bind("role")} />}
            <Button type="submit" busy={busy} className="mt-2 h-11 w-full">
              {isSignup ? "Create account" : "Sign in"}
            </Button>
          </form>

          <p className="mt-6 text-sm text-muted">
            {isSignup ? "Already have an account?" : "New here?"}{" "}
            <button
              type="button"
              onClick={() => {
                setMode(isSignup ? "login" : "signup");
                setError(null);
              }}
              className="cursor-pointer font-semibold text-brand underline-offset-4 hover:underline"
            >
              {isSignup ? "Sign in" : "Create an account"}
            </button>
          </p>
        </div>
      </main>
    </div>
  );
}
