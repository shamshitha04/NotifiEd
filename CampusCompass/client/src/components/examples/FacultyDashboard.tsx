import { ThemeProvider } from "../ThemeProvider";
import FacultyDashboard from "../../pages/FacultyDashboard";

export default function FacultyDashboardExample() {
  return (
    <ThemeProvider>
      <FacultyDashboard onLogout={() => console.log("Logout")} />
    </ThemeProvider>
  );
}
