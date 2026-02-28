// ============================================
// CORE JOB DATA TYPES
// ============================================

export interface JobFormData {
  website_id: string;
  job_title: string;
  job_role: string;
  job_description: string;
  organization_name: string;
  category: string;           // Maps to job_category
  job_type: string;            // Full-time, Part-time, Contract
  job_status: JobStatus;
  location: string;
  qualification: string;
  age_limit: string;
  total_vacancies: string;
  start_date: string;
  last_date: string;
  apply_url: string;           // Maps to apply_link
  source_url: string;          // Maps to source_website
  notification_pdf_url: string; // Maps to upload_file
}

export type JobStatus = 'Active' | 'Expired' | 'Upcoming';

export type JobType = 'Full-time' | 'Part-time' | 'Contract';

// ============================================
// API RESPONSE TYPES
// ============================================

export interface JobApiResponse {
  api_id: string;
  message?: string;
}

export interface ApiErrorResponse {
  detail: string;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
}

export interface RegisterResponse {
  message: string;
  user_id?: string;
}

// ============================================
// COMPONENT PROP TYPES
// ============================================

export interface PrivateRouteProps {
  children: React.ReactNode;
}

// ============================================
// FORM STATE TYPES
// ============================================

export interface LoginFormState {
  email: string;
  password: string;
}

export interface RegisterFormState {
  username: string;
  email: string;
  password: string;
}

// ============================================
// UTILITY TYPES
// ============================================

export type FormFieldName = keyof JobFormData;

export interface FormInputEvent extends React.ChangeEvent<HTMLInputElement> {}
export interface FormTextAreaEvent extends React.ChangeEvent<HTMLTextAreaElement> {}
export interface FormSelectEvent extends React.ChangeEvent<HTMLSelectElement> {}
export interface FormSubmitEvent extends React.FormEvent<HTMLFormElement> {}