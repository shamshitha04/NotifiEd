import { ThemeProvider } from "../ThemeProvider";
import StudentDashboard from "../../pages/StudentDashboard";

export default function StudentDashboardExample() {
  return (
    <ThemeProvider>
      <StudentDashboard onLogout={() => console.log("Logout")} />
    </ThemeProvider>
  );
}
