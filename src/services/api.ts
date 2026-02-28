import type {
  JobFormData,
  JobApiResponse,
  ApiErrorResponse,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
} from '../types';

// ============================================
// BASE API CONFIGURATION
// ============================================

const API_BASE_URL = 'http://127.0.0.1:8000';

// ============================================
// CUSTOM ERROR CLASS
// ============================================

export class ApiError extends Error {
  constructor(
    public statusCode: number,
    public detail: string
  ) {
    super(detail);
    this.name = 'ApiError';
  }
}

// ============================================
// GENERIC FETCH WRAPPER
// ============================================

async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {

  const url = `${API_BASE_URL}${endpoint}`;

  try {

    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      const errorData = data as ApiErrorResponse;
      throw new ApiError(
        response.status,
        errorData.detail || 'Request failed'
      );
    }

    return data as T;

  } catch (error) {

    if (error instanceof ApiError) {
      throw error;
    }

    throw new ApiError(
      0,
      'Network error: Server connection failed'
    );
  }
}

// ============================================
// AUTHENTICATION API
// ============================================

export const authApi = {

  login: async (
    credentials: LoginRequest
  ): Promise<LoginResponse> => {

    return apiRequest<LoginResponse>(
      '/login',
      {
        method: 'POST',
        body: JSON.stringify(credentials),
      }
    );
  },

  register: async (
    userData: RegisterRequest
  ): Promise<RegisterResponse> => {

    return apiRequest<RegisterResponse>(
      '/register',
      {
        method: 'POST',
        body: JSON.stringify(userData),
      }
    );
  },

};

// ============================================
// JOB API
// ============================================

export const jobApi = {

  /**
   * SAVE JOB
   */
  saveJob: async (
    jobData: JobFormData
  ): Promise<JobApiResponse> => {

    const token = tokenHelper.get();

    if (!token) {
      throw new ApiError(
        401,
        'Authentication required'
      );
    }

    return apiRequest<JobApiResponse>(
      '/save-job',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(jobData),
      }
    );
  },

  /**
   * GET ALL JOBS
   */
  getJobs: async (): Promise<any> => {

    const token = tokenHelper.get();

    if (!token) {
      throw new ApiError(
        401,
        'Authentication required'
      );
    }

    return apiRequest<any>(
      '/jobs',
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
  },

  /**
   * GET SINGLE JOB
   */
  getJobById: async (
    jobId: number
  ): Promise<any> => {

    const token = tokenHelper.get();

    if (!token) {
      throw new ApiError(
        401,
        'Authentication required'
      );
    }

    return apiRequest<any>(
      `/jobs/${jobId}`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
  },

  /**
   * DELETE JOB
   */
  deleteJob: async (
    id: number
  ): Promise<any> => {

    const token = tokenHelper.get();

    if (!token) {
      throw new ApiError(
        401,
        'Authentication required'
      );
    }

    return apiRequest<any>(
      `/jobs/${id}`,
      {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
  },

};

// ============================================
// TOKEN HELPER
// ============================================

export const tokenHelper = {

  get: (): string | null =>
    localStorage.getItem('adminToken'),

  set: (token: string): void =>
    localStorage.setItem('adminToken', token),

  remove: (): void =>
    localStorage.removeItem('adminToken'),

  exists: (): boolean =>
    !!localStorage.getItem('adminToken'),

};