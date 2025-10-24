import { useState } from "react";
import { Route, Switch, useLocation } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/ThemeProvider";
import LoginPage from "@/pages/LoginPage";
import StudentDashboard from "@/pages/StudentDashboard";
import FacultyDashboard from "@/pages/FacultyDashboard";
import AdminDashboard from "@/pages/AdminDashboard";
import { useAuth } from "@/lib/auth";

function Router() {
  const [, setLocation] = useLocation();
  const { role, setAuth, clearAuth } = useAuth();

  const handleLogin = (role: "student" | "faculty" | "admin") => {
    setLocation(`/${role}`);
  };

  const handleLogout = () => {
    clearAuth();
    setLocation("/");
  };

  return (
    <Switch>
      <Route path="/">
        <LoginPage onLogin={handleLogin} />
      </Route>
      <Route path="/student">
        <StudentDashboard onLogout={handleLogout} />
      </Route>
      <Route path="/faculty">
        <FacultyDashboard onLogout={handleLogout} />
      </Route>
      <Route path="/admin">
        <AdminDashboard onLogout={handleLogout} />
      </Route>
    </Switch>
  );
}

import { AuthProvider } from "@/lib/auth"; // adjust path if needed

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <ThemeProvider>
            <Toaster />
            <Router />
          </ThemeProvider>
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;

