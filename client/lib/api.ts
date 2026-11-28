import axios from "axios";

const apiBaseUrl =
  process.env.NEXT_PUBLIC_API_URL?.trim() ||
  (process.env.NODE_ENV === "development"
    ? "http://localhost:4500"
    : undefined);

export const api = axios.create({
  baseURL: apiBaseUrl,
});

//attach jwt if it exists
api.interceptors.request.use((config) => {
  if (!apiBaseUrl) {
    return Promise.reject(
      new Error("NEXT_PUBLIC_API_URL must be configured for this environment."),
    );
  }

  if (typeof window !== "undefined") {
    //run on client only
    const token = localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }

  return config;
});

//response interceptor - handle errors globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const message = error.response?.data?.error || "Something went wrong";

    //AuthProvider handles expired tokens
    if (status === 401) {
      if (typeof window !== "undefined") {
        return Promise.reject(error);
      }
    }

    if (status === 404) {
      if (error.config?.url?.endsWith("/stats")) {
        return Promise.reject(new Error("Link not found!"));
      }

      if (
        error.config?.method?.toLowerCase() === "post" &&
        error.config.url?.endsWith("/shorten")
      ) {
        return Promise.reject(
          new Error(
            "The shorten API endpoint was not found. Check that the backend is running and NEXT_PUBLIC_API_URL points to it.",
          ),
        );
      }

      return Promise.reject(new Error(message));
    }
    if (status === 410) return Promise.reject(new Error("Link has expired"));
    if (status === 500)
      return Promise.reject(new Error("Server error, please try again later!"));

    return Promise.reject(new Error(message));
  },
);

export interface ShortenResponse {
  shortCode: string;
  shortUrl: string;
}

export interface AuthResponse {
  token: string;
  refreshToken: string;
  username: string;
  email: string;
}

export interface StatsResponse {
  shortCode: string;
  originalUrl: string;
  clicks: number;
  createdAt: string;
  expiresAt: Date | null;
}

export async function shortenUrl(
  originalUrl: string,
  customCode?: string,
  expiresAt?: string,
): Promise<ShortenResponse> {
  const res = await api.post<ShortenResponse>("/shorten", {
    originalUrl,
    customCode,
    expiresAt,
  });

  return res.data;
}

export async function getStats(code: string): Promise<StatsResponse> {
  const res = await api.get<StatsResponse>(`/${code}/stats`);

  return res.data;
}

export async function login(
  email: string,
  password: string
): Promise<AuthResponse> {
  const res = await api.post<AuthResponse>("/auth/login", {
    email,
    password,
  });

  return res.data;
}

export async function register(
  email: string,
  username: string,
  password: string
): Promise<AuthResponse> {
  const res = await api.post<AuthResponse>("/auth/register", {
    email,
    username,
    password,
  });

  return res.data;
}


export async function getMyLinks(): Promise<StatsResponse[]> {
  const res = await api.get<StatsResponse[]>("/urls/my-links");

  return res.data;
}
