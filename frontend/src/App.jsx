import { HashRouter, Navigate, Route, Routes } from "react-router";
import Layout from "./components/Layout";
import { ToastProvider } from "./components/Toast";
import { AuthProvider, useAuth } from "./lib/auth";
import { DataProvider } from "./lib/data";
import Courses from "./pages/Courses";
import Enrollments from "./pages/Enrollments";
import Login from "./pages/Login";
import Overview from "./pages/Overview";
import { Faculty, Students } from "./pages/People";

function Screens() {
  const { token } = useAuth();
  if (!token) return <Login />;

  return (
    <DataProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Overview />} />
          <Route path="students" element={<Students />} />
          <Route path="faculty" element={<Faculty />} />
          <Route path="courses" element={<Courses />} />
          <Route path="enrollments" element={<Enrollments />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </DataProvider>
  );
}

// Hash URLs (/#/students) work on refresh without extra Nginx rules.
export default function App() {
  return (
    <HashRouter>
      <AuthProvider>
        <ToastProvider>
          <Screens />
        </ToastProvider>
      </AuthProvider>
    </HashRouter>
  );
}
