export type ApiEndpoint = "auth" | "items" | "inventory" | "management";
export type HttpMethod = "GET" | "POST" | "PUT" | "DELETE";

export type ApiRoute = {
  endpoint: ApiEndpoint;
  action?: string;
  resource?: string;
  id?: number | string;
};

export type ApiOptions = {
  method?: HttpMethod;
  body?: unknown;
};

export type ApiError = Error & { status?: number };
export type ApiRequest = <T = unknown>(
  route: ApiRoute,
  options?: ApiOptions,
) => Promise<T>;

export function createApiClient(
  baseUrl: string,
  getCsrfToken: () => string,
  onUnauthorized: (message?: string) => void,
): ApiRequest {
  return async function apiRequest<T>(route: ApiRoute, options: ApiOptions = {}): Promise<T> {
    const url = new URL(baseUrl);
    url.searchParams.set("endpoint", route.endpoint);
    if (route.action) url.searchParams.set("action", route.action);
    if (route.resource) url.searchParams.set("resource", route.resource);
    if (route.id !== undefined) url.searchParams.set("id", String(route.id));

    const method = options.method ?? "GET";
    const csrfToken = getCsrfToken();
    const headers: Record<string, string> = {};
    if (options.body !== undefined) headers["Content-Type"] = "application/json";
    if (method !== "GET" && csrfToken) headers["X-CSRF-Token"] = csrfToken;

    let response: Response;
    try {
      response = await fetch(url.toString(), {
        method,
        headers,
        credentials: "include",
        body: options.body === undefined ? undefined : JSON.stringify(options.body),
      });
    } catch {
      throw new Error("Cannot reach the MedStock API. Check the server address and network connection.");
    }

    let result: unknown;
    try {
      result = await response.json();
    } catch {
      throw new Error("The MedStock API returned an invalid response.");
    }

    if (!response.ok) {
      const body = result && typeof result === "object" ? result as Record<string, unknown> : {};
      const error = new Error(
        response.status === 403
          ? ""
          : (getErrorMessage(body.error) ||
            getErrorMessage(body.message) ||
            "The request could not be completed."),
      ) as ApiError;
      error.status = response.status;
      if (response.status === 401 && csrfToken) {
        onUnauthorized(getErrorMessage(body.error) || getErrorMessage(body.message));
      }
      throw error;
    }

    return result as T;
  };
}

function getErrorMessage(value: unknown): string {
  return typeof value === "string" ? value : "";
}
