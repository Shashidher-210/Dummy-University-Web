import "@/App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { Toaster } from "@/components/ui/sonner";
import Layout from "@/components/Layout";
import { Loader2 } from "lucide-react";

import Login from "@/pages/Login";
import Home from "@/pages/Home";
import Profile from "@/pages/Profile";
import Courses from "@/pages/Courses";
import CourseDetail from "@/pages/CourseDetail";
import Registration from "@/pages/Registration";
import Records from "@/pages/Records";
import Mail from "@/pages/Mail";
import Appointments from "@/pages/Appointments";
import International from "@/pages/International";
import Finance from "@/pages/Finance";
import Support from "@/pages/Support";
import Forms from "@/pages/Forms";
import Library from "@/pages/Library";
import Career from "@/pages/Career";
import Campus from "@/pages/Campus";
import Directory from "@/pages/Directory";
import Notifications from "@/pages/Notifications";
import Search from "@/pages/Search";

function Protected({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;
  if (!user) return <Navigate to="/login" replace />;
  return <Layout>{children}</Layout>;
}

const R = (el) => <Protected>{el}</Protected>;

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" richColors />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<Navigate to="/home" replace />} />
          <Route path="/home" element={R(<Home />)} />
          <Route path="/profile" element={R(<Profile />)} />
          <Route path="/lms" element={R(<Courses />)} />
          <Route path="/lms/:id" element={R(<CourseDetail />)} />
          <Route path="/registration" element={R(<Registration />)} />
          <Route path="/records" element={R(<Records />)} />
          <Route path="/mail" element={R(<Mail />)} />
          <Route path="/appointments" element={R(<Appointments />)} />
          <Route path="/international" element={R(<International />)} />
          <Route path="/finance" element={R(<Finance />)} />
          <Route path="/support" element={R(<Support />)} />
          <Route path="/forms" element={R(<Forms />)} />
          <Route path="/library" element={R(<Library />)} />
          <Route path="/career" element={R(<Career />)} />
          <Route path="/campus" element={R(<Campus />)} />
          <Route path="/directory" element={R(<Directory />)} />
          <Route path="/notifications" element={R(<Notifications />)} />
          <Route path="/search" element={R(<Search />)} />
          <Route path="*" element={<Navigate to="/home" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
export default App;
