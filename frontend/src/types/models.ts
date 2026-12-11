export type UserRole = "seeker" | "employer" | "admin";

export interface User {
  id: number;
  email: string;
  full_name: string;
  role: UserRole;
  locale: string;
  seeker_profile_id?: number;
  anonymized_code?: string;
  primary_occupation_id?: number | null;
  facility_id?: number;
  facility_name?: string;
}

export interface SessionCounts {
  unread_messages: number;
  pending_scouts: number;
  saved_jobs: number;
}

export interface Occupation {
  id: number;
  slug: string;
  name: string;
  category: string;
  description?: string;
  published_jobs_count?: number;
}

export interface SelectOption {
  value: string;
  label: string;
}

export interface PlatformMeta {
  locale: "ja" | "en";
  stats: {
    total_published_jobs: number;
    total_facilities: number;
    total_scoutable_professionals: number;
  };
  occupations: Occupation[];
  prefectures: SelectOption[];
  facility_types: SelectOption[];
  employment_types: SelectOption[];
  feature_tags: SelectOption[];
  application_statuses: string[];
}

export interface Facility {
  id: number;
  name: string;
  facility_type: string;
  facility_type_label: string;
  prefecture: string;
  prefecture_label?: string;
  city: string;
  address_line?: string | null;
  nearest_station?: string | null;
  bed_count?: number | null;
  staff_count?: number | null;
  website_url?: string | null;
  description?: string | null;
  verified: boolean;
}

export interface JobPosting {
  id: number;
  title: string;
  status: "draft" | "published" | "paused" | "closed";
  employment_type: string;
  employment_type_label: string;
  salary_min: number | null;
  salary_max: number | null;
  salary_unit: string;
  prefecture: string;
  prefecture_label?: string;
  city: string;
  nearest_station: string | null;
  description: string;
  requirements: string | null;
  working_hours: string | null;
  holidays: string | null;
  benefits: string | null;
  feature_tags: string[];
  feature_tag_labels: string[];
  views_count: number;
  applications_count: number;
  published_at: string | null;
  created_at: string;
  occupation: {
    id: number;
    slug: string;
    name: string;
    category: string;
  };
  facility: Facility;
  match_score: number | null;
  match_reasons: string[];
  saved: boolean;
  applied: boolean;
}

export interface PaginationMeta {
  total_count: number;
  page: number;
  per_page: number;
  total_pages: number;
}

export interface LicenseItem {
  name: string;
  year: number | string;
}

export interface WorkHistoryItem {
  facility: string;
  role: string;
  period: string;
  summary: string;
}

export interface SeekerProfile {
  id: number;
  user_id: number;
  anonymized_code: string;
  primary_occupation_id: number | null;
  primary_occupation: {
    id: number;
    slug: string;
    name: string;
    category: string;
  } | null;
  headline: string | null;
  bio: string | null;
  years_experience: number;
  licenses: LicenseItem[];
  work_history: WorkHistoryItem[];
  preferred_prefectures: string[];
  preferred_prefecture_labels?: string[];
  preferred_employment_types: string[];
  desired_salary_min: number | null;
  scoutable: boolean;
  available_from: string | null;
  full_name?: string;
  email?: string;
  match_score?: number | null;
  match_reasons?: string[];
  already_scouted?: boolean;
}

export interface JobApplication {
  id: number;
  status: string;
  source: "direct" | "scout";
  cover_message: string | null;
  desired_start_date: string | null;
  created_at: string;
  updated_at: string;
  conversation_id: number | null;
  job_posting: {
    id: number;
    title: string;
    prefecture: string;
    prefecture_label?: string;
    city: string;
    employment_type: string;
    employment_type_label: string;
    salary_min: number | null;
    salary_max: number | null;
    occupation_name: string;
    facility_name: string;
  };
  candidate?: {
    id: number;
    full_name: string;
    email: string;
    profile: SeekerProfile;
  };
}

export interface Scout {
  id: number;
  status: "sent" | "accepted" | "declined";
  message: string;
  responded_at: string | null;
  created_at: string;
  conversation_id: number | null;
  facility: Facility;
  job_posting: {
    id: number;
    title: string;
    prefecture: string;
    prefecture_label?: string;
    city: string;
    employment_type: string;
    employment_type_label: string;
    salary_min: number | null;
    salary_max: number | null;
    occupation_name: string;
  };
  candidate?: SeekerProfile;
}

export interface MessageItem {
  id: number;
  sender_id: number;
  sender_name: string;
  sender_role: UserRole;
  body: string;
  read_at: string | null;
  created_at: string;
}

export interface Conversation {
  id: number;
  last_message_at: string;
  unread_count: number;
  facility: {
    id: number;
    name: string;
    facility_type: string;
    prefecture: string;
  };
  seeker: {
    id: number;
    full_name: string;
    headline: string | null;
  };
  job_posting: {
    id: number;
    title: string;
  } | null;
  application_id: number | null;
  application_status: string | null;
  last_message: {
    id: number;
    sender_id: number;
    body: string;
    created_at: string;
  } | null;
  messages?: MessageItem[];
}

export interface EmployerDashboardData {
  facility: Facility;
  metrics: {
    published_jobs: number;
    total_jobs: number;
    total_applications: number;
    new_applications: number;
    sent_scouts: number;
    accepted_scouts: number;
    scout_response_rate: number;
    unread_messages: number;
  };
  recent_applications: JobApplication[];
}
