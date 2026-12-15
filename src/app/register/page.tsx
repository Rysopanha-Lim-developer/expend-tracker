import type { Metadata } from "next";
import AuthPage from "../auth-page";

export const metadata: Metadata = {
  title: "Create account | MoneyGuard",
};

export default function RegisterPage() {
  return <AuthPage mode="register" />;
}
