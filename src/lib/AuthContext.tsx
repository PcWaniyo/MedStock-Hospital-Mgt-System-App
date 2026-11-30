import * as SecureStore from "expo-secure-store";
import Constants from "expo-constants";
import { Platform } from "react-native";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { createApiClient, type ApiRequest } from "./api";
import type { SessionData } from "./types";

function getExpoLanHost(): string | null {
  const hostUri = Constants.expoConfig?.hostUri;
  if (!hostUri) return null;

  let hostname: string;
  try {
    hostname = new URL(`http://${hostUri}`).hostname;
  } catch {
    return null;
  }

  const octets = hostname.split(".").map(Number);
  if (
    octets.length !== 4 ||
    octets.some((octet) => !Number.isInteger(octet) || octet < 0 || octet > 255)
  ) {
    return null;
  }

  const [first, second] = octets;
  const isPrivateAddress = first === 10 ||
    (first === 172 && second >= 16 && second <= 31) ||
    (first === 192 && second === 168);
  return isPrivateAddress ? hostname : null;
}

const apiHost = getExpoLanHost() || (Platform.OS === "ios" ? "localhost" : "10.0.2.2");
export const DEFAULT_API_URL = Platform.OS === "web"
  ? "http://localhost/HospitalInventoryManagementSystem/hospital-inventory-mobile/Hospital_Inventory_api/functions.php"
  : `http://${apiHost}/HospitalInventoryManagementSystem/hospital-inventory-mobile/Hospital_Inventory_api/functions.php`;

export const API_URL_HELPER =
  "On a physical phone, use your computer's LAN IPv4 address. The Expo tunnel carries the app bundle, not the PHP API.";

const API_URL_KEY = "medstock.apiUrl";
const PREVIOUS_API_PATH =
  "/HospitalInventoryManagementSystem/Hospital_Inventory_api/functions.php";
const MOBILE_API_PATH =
  "/HospitalInventoryManagementSystem/hospital-inventory-mobile/Hospital_Inventory_api/functions.php";

async function loadApiUrl() {
  const savedUrl = Platform.OS === "web"
    ? window.localStorage.getItem(API_URL_KEY)
    : await SecureStore.getItemAsync(API_URL_KEY);
  if (!savedUrl) return savedUrl;

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(savedUrl);
  } catch {
    return savedUrl;
  }
  if (!parsedUrl.pathname.toLowerCase().endsWith(PREVIOUS_API_PATH.toLowerCase())) {
    return savedUrl;
  }

  parsedUrl.pathname = `${parsedUrl.pathname.slice(0, -PREVIOUS_API_PATH.length)}${MOBILE_API_PATH}`;
  const migratedUrl = parsedUrl.toString();
  await storeApiUrl(migratedUrl);
  return migratedUrl;
}

async function storeApiUrl(value: string) {
  if (Platform.OS === "web") {
    window.localStorage.setItem(API_URL_KEY, value);
    return;
  }
  await SecureStore.setItemAsync(API_URL_KEY, value);
}

type AuthContextValue = {
  apiUrl: string;
  ready: boolean;
  checkingSession: boolean;
  session: SessionData | null;
  connectionError: string;
  signInRequired: boolean;
  signInFormOpen: boolean;
  signOutPending: boolean;
  request: ApiRequest;
  saveApiUrl: (value: string) => Promise<void>;
  checkSession: () => Promise<void>;
  continueToSignIn: () => void;
  signIn: (username: string, password: string) => Promise<void>;
  register: (username: string, password: string, role: string) => Promise<void>;
  signOut: (reason?: string) => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [apiUrl, setApiUrl] = useState(DEFAULT_API_URL);
  const [ready, setReady] = useState(false);
  const [checkingSession, setCheckingSession] = useState(false);
  const [session, setSession] = useState<SessionData | null>(null);
  const [connectionError, setConnectionError] = useState("");
  const [signInRequired, setSignInRequired] = useState(false);
  const [signInFormOpen, setSignInFormOpen] = useState(false);
  const [signOutPending, setSignOutPending] = useState(false);
  const [csrfToken, setCsrfToken] = useState("");

  const onUnauthorized = useCallback((message?: string) => {
    setCsrfToken("");
    setSignInRequired(true);
    setSignInFormOpen(false);
    setConnectionError(message || "Your session ended. Please sign in again.");
  }, []);

  const request = useMemo(
    () => createApiClient(apiUrl, () => csrfToken, onUnauthorized),
    [apiUrl, csrfToken, onUnauthorized],
  );

  const checkSession = useCallback(async () => {
    setCheckingSession(true);
    setConnectionError("");
    try {
      const current = await request<SessionData>({ endpoint: "auth", action: "session" });
      setCsrfToken(current.csrfToken);
      setSession(current);
    } catch (error) {
      setCsrfToken("");
      setSession(null);
      if ((error as { status?: number }).status !== 401) {
        setConnectionError(error instanceof Error ? error.message : "Unable to connect to MedStock.");
      }
    } finally {
      setCheckingSession(false);
    }
  }, [request]);

  const continueToSignIn = useCallback(() => {
    setCsrfToken("");
    setSession(null);
    setConnectionError("");
    setSignInFormOpen(true);
  }, []);

  useEffect(() => {
    let active = true;
    loadApiUrl()
      .then((savedUrl) => {
        if (!active) return;
        if (savedUrl) setApiUrl(savedUrl);
        setReady(true);
      })
      .catch((error: unknown) => {
        if (!active) return;
        const storage = Platform.OS === "web" ? "browser storage" : "secure storage";
        const detail = error instanceof Error ? ` ${error.message}` : "";
        setConnectionError(`Could not load the saved API address from ${storage}.${detail}`);
        setReady(true);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    const timer = setTimeout(() => void checkSession(), 0);
    return () => clearTimeout(timer);
  }, [ready, checkSession]);

  const saveApiUrl = useCallback(async (value: string) => {
    const trimmed = value.trim();
    let parsed: URL;
    try {
      parsed = new URL(trimmed);
    } catch {
      throw new Error("Enter a complete API URL, including http:// or https://.");
    }
    if (
      !["http:", "https:"].includes(parsed.protocol) ||
      !parsed.pathname.toLowerCase().endsWith("/functions.php")
    ) {
      throw new Error("The API URL must be an HTTP(S) URL ending in functions.php.");
    }
    try {
      await storeApiUrl(trimmed);
    } catch (error) {
      const storage = Platform.OS === "web" ? "browser storage" : "secure storage";
      const detail = error instanceof Error ? ` ${error.message}` : "";
      throw new Error(`Could not save the API address in ${storage}.${detail}`);
    }
    setSession(null);
    setCsrfToken("");
    setSignInRequired(false);
    setSignInFormOpen(false);
    setConnectionError("");
    setApiUrl(trimmed);
  }, []);

  const signIn = useCallback(async (username: string, password: string) => {
    const result = await request<SessionData>(
      { endpoint: "auth", action: "login" },
      { method: "POST", body: { Username: username, Password: password } },
    );
    setCsrfToken(result.csrfToken);
    setSession(result);
    setSignInRequired(false);
    setSignInFormOpen(false);
    setConnectionError("");
  }, [request]);

  const register = useCallback(async (username: string, password: string, role: string) => {
    await request(
      { endpoint: "auth", action: "register" },
      { method: "POST", body: { Username: username, Password: password, Role: role } },
    );
  }, [request]);

  const signOut = useCallback(async (reason?: string) => {
    let logoutError = "";
    if (reason) {
      setSignInRequired(true);
      setSignInFormOpen(false);
      setSignOutPending(true);
      setConnectionError(reason);
    }
    try {
      await request(
        { endpoint: "auth", action: "logout" },
        { method: "POST" },
      );
    } catch (error) {
      logoutError = error instanceof Error ? error.message : "Unable to complete sign out.";
    } finally {
      setCsrfToken("");
      if (!reason) setSession(null);
      setSignInRequired(Boolean(reason));
      setSignInFormOpen(false);
      setSignOutPending(false);
    }
    if (reason) setConnectionError(logoutError ? `${reason} ${logoutError}` : reason);
    else if (logoutError) setConnectionError(logoutError);
  }, [request]);

  const value = useMemo<AuthContextValue>(() => ({
    apiUrl,
    ready,
    checkingSession,
    session,
    connectionError,
    signInRequired,
    signInFormOpen,
    signOutPending,
    request,
    saveApiUrl,
    checkSession,
    continueToSignIn,
    signIn,
    register,
    signOut,
  }), [
    apiUrl,
    ready,
    checkingSession,
    session,
    connectionError,
    signInRequired,
    signInFormOpen,
    signOutPending,
    request,
    saveApiUrl,
    checkSession,
    continueToSignIn,
    signIn,
    register,
    signOut,
  ]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider.");
  return context;
}
