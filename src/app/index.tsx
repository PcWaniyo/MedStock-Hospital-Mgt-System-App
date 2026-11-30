import { Redirect } from "expo-router";
import { useAuth } from "../lib/AuthContext";
import AuthScreen from "../screens/AuthScreen";
import LoadingScreen from "../screens/LoadingScreen";

export default function IndexRoute() {
  const { ready, checkingSession, session } = useAuth();

  if (!ready || checkingSession) return <LoadingScreen message="Connecting to MedStock…" />;
  if (session) return <Redirect href="/home" />;
  return <AuthScreen />;
}
