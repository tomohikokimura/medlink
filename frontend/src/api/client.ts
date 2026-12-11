import type {
  Conversation,
  EmployerDashboardData,
  Facility,
  JobApplication,
  JobPosting,
  MessageItem,
  PaginationMeta,
  PlatformMeta,
  Scout,
  SeekerProfile,
  SessionCounts,
  User,
} from "@/types/models";

let csrfToken: string | null = null;
let apiLocale: "ja" | "en" = "ja";

export class ApiError extends Error {
  status: number;
  details: string[];

  constructor(message: string, status: number, details: string[] = []) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

export function setCsrfToken(token: string | null) {
  csrfToken = token;
}

export function setApiLocale(locale: "ja" | "en") {
  apiLocale = locale;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const method = (options.method || "GET").toUpperCase();
  const headers: Record<string, string> = {
    Accept: "application/json",
    "X-Locale": apiLocale,
    ...(options.headers as Record<string, string>),
  };

  if (options.body && !(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  if (method !== "GET" && method !== "HEAD" && csrfToken) {
    headers["X-CSRF-Token"] = csrfToken;
  }

  const res = await fetch(path, {
    ...options,
    method,
    headers,
    credentials: "include",
  });

  const nextToken = res.headers.get("X-CSRF-Token");
  if (nextToken) {
    csrfToken = nextToken;
  }

  const text = await res.text();
  const data = text ? JSON.parse(text) : {};

  if (!res.ok) {
    throw new ApiError(
      data.error || `Request failed (${res.status})`,
      res.status,
      Array.isArray(data.details) ? data.details : []
    );
  }

  if (data && typeof data === "object" && typeof data.csrf_token === "string") {
    csrfToken = data.csrf_token;
  }

  return data as T;
}

export const api = {
  meta: {
    get: () => request<PlatformMeta>("/api/v1/meta"),
  },

  session: {
    get: () =>
      request<{ user: User | null; counts: SessionCounts; csrf_token: string }>("/api/v1/session"),
    login: (email: string, password: string) =>
      request<{ user: User; counts: SessionCounts; csrf_token: string }>("/api/v1/session", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      }),
    logout: () =>
      request<{ user: null; csrf_token: string }>("/api/v1/session", {
        method: "DELETE",
      }),
    updateLocale: (locale: "ja" | "en") =>
      request<{ user: User | null; counts: SessionCounts; locale: string; csrf_token: string }>(
        "/api/v1/session",
        {
          method: "PATCH",
          body: JSON.stringify({ locale }),
        }
      ),
    register: (payload: {
      email: string;
      password: string;
      full_name: string;
      role: "seeker" | "employer";
      primary_occupation_id?: number;
      facility_name?: string;
      facility_type?: string;
      prefecture?: string;
      city?: string;
    }) =>
      request<{ user: User; csrf_token: string }>("/api/v1/registrations", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
  },

  jobs: {
    list: (params: Record<string, string | number | string[] | undefined> = {}) => {
      const search = new URLSearchParams();
      Object.entries(params).forEach(([key, value]) => {
        if (value === undefined || value === "") return;
        if (Array.isArray(value)) {
          value.forEach((v) => search.append(`${key}[]`, v));
        } else {
          search.set(key, String(value));
        }
      });
      const qs = search.toString();
      return request<{ jobs: JobPosting[]; pagination: PaginationMeta }>(
        `/api/v1/jobs${qs ? `?${qs}` : ""}`
      );
    },
    get: (id: number | string) => request<{ job: JobPosting }>(`/api/v1/jobs/${id}`),
  },

  seeker: {
    getProfile: () => request<{ profile: SeekerProfile }>("/api/v1/seeker/profile"),
    updateProfile: (payload: Partial<SeekerProfile>) =>
      request<{ profile: SeekerProfile }>("/api/v1/seeker/profile", {
        method: "PATCH",
        body: JSON.stringify(payload),
      }),
    listSavedJobs: () => request<{ jobs: JobPosting[] }>("/api/v1/seeker/saved_jobs"),
    saveJob: (job_posting_id: number) =>
      request<{ saved: boolean; job_posting_id: number }>("/api/v1/seeker/saved_jobs", {
        method: "POST",
        body: JSON.stringify({ job_posting_id }),
      }),
    unsaveJob: (job_posting_id: number) =>
      request<{ saved: boolean; job_posting_id: number }>(
        `/api/v1/seeker/saved_jobs/${job_posting_id}`,
        { method: "DELETE" }
      ),
    listApplications: () =>
      request<{ applications: JobApplication[] }>("/api/v1/seeker/applications"),
    apply: (payload: {
      job_posting_id: number;
      cover_message: string;
      desired_start_date?: string;
    }) =>
      request<{ application: JobApplication; conversation_id: number }>(
        "/api/v1/seeker/applications",
        {
          method: "POST",
          body: JSON.stringify(payload),
        }
      ),
    withdrawApplication: (id: number) =>
      request<{ application: JobApplication }>(`/api/v1/seeker/applications/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: "withdrawn" }),
      }),
    listScouts: () => request<{ scouts: Scout[] }>("/api/v1/seeker/scouts"),
    acceptScout: (id: number, reply_message: string) =>
      request<{ scout: Scout; application: JobApplication; conversation_id: number }>(
        `/api/v1/seeker/scouts/${id}/accept`,
        {
          method: "POST",
          body: JSON.stringify({ reply_message }),
        }
      ),
    declineScout: (id: number) =>
      request<{ scout: Scout }>(`/api/v1/seeker/scouts/${id}/decline`, {
        method: "POST",
      }),
  },

  employer: {
    getDashboard: () => request<EmployerDashboardData>("/api/v1/employer/dashboard"),
    getFacility: () => request<{ facility: Facility }>("/api/v1/employer/facility"),
    updateFacility: (payload: Partial<Facility>) =>
      request<{ facility: Facility }>("/api/v1/employer/facility", {
        method: "PATCH",
        body: JSON.stringify(payload),
      }),
    listJobs: () => request<{ jobs: JobPosting[] }>("/api/v1/employer/jobs"),
    createJob: (payload: Record<string, unknown>) =>
      request<{ job: JobPosting }>("/api/v1/employer/jobs", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
    updateJob: (id: number, payload: Record<string, unknown>) =>
      request<{ job: JobPosting }>(`/api/v1/employer/jobs/${id}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      }),
    deleteJob: (id: number) =>
      request<{ deleted: boolean; id: number }>(`/api/v1/employer/jobs/${id}`, {
        method: "DELETE",
      }),
    listApplications: (params: { job_posting_id?: string; status?: string } = {}) => {
      const search = new URLSearchParams();
      if (params.job_posting_id) search.set("job_posting_id", params.job_posting_id);
      if (params.status) search.set("status", params.status);
      const qs = search.toString();
      return request<{ applications: JobApplication[] }>(
        `/api/v1/employer/applications${qs ? `?${qs}` : ""}`
      );
    },
    updateApplicationStatus: (id: number, status: string) =>
      request<{ application: JobApplication }>(`/api/v1/employer/applications/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      }),
    searchCandidates: (params: {
      occupation_id?: string;
      prefecture?: string;
      min_experience?: string;
      job_posting_id?: string;
    }) => {
      const search = new URLSearchParams();
      Object.entries(params).forEach(([k, v]) => {
        if (v) search.set(k, v);
      });
      const qs = search.toString();
      return request<{ candidates: SeekerProfile[] }>(
        `/api/v1/employer/candidates${qs ? `?${qs}` : ""}`
      );
    },
    listScouts: () => request<{ scouts: Scout[] }>("/api/v1/employer/scouts"),
    sendScout: (payload: { recipient_id: number; job_posting_id: number; message: string }) =>
      request<{ scout: Scout }>("/api/v1/employer/scouts", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
  },

  conversations: {
    list: () => request<{ conversations: Conversation[] }>("/api/v1/conversations"),
    get: (id: number | string) =>
      request<{ conversation: Conversation }>(`/api/v1/conversations/${id}`),
    sendMessage: (id: number | string, body: string) =>
      request<{ message: MessageItem }>(`/api/v1/conversations/${id}/messages`, {
        method: "POST",
        body: JSON.stringify({ body }),
      }),
  },
};
