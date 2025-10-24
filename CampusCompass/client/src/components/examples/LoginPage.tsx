import { ThemeProvider } from "../ThemeProvider";
import LoginPage from "../../pages/LoginPage";

export default function LoginPageExample() {
  return (
    <ThemeProvider>
      <LoginPage onLogin={(role) => console.log("Login as:", role)} />
    </ThemeProvider>
  );
}
