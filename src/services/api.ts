export interface User {
  id: number;
  name: string;
  email: string;
  phone: string;
  college: string;
  department: string;
  year_of_study: string;
  role: 'participant' | 'admin';
  created_at?: string;
}

export interface EventRound {
  no: string;
  title: string;
  desc: string;
}

export interface EventCoordinator {
  role: string;
  name: string;
  dept: string;
  phone: string;
}

export interface StepconeEvent {
  id: number;
  slug: string;
  title: string;
  category: 'Technical' | 'Non-Technical' | 'Workshop' | 'Paper Presentation' | 'Project Expo';
  department: string;
  stage: 'DISCOVER' | 'DESIGN' | 'DEVELOP' | 'DECARBONIZE' | 'DELIVER';
  tagline: string;
  description: string;
  rules: string[];
  eligibility: string;
  team_min: number;
  team_max: number;
  fee_inr: number;
  event_date: string;
  event_time: string;
  venue: string;
  rounds: EventRound[];
  coordinators: EventCoordinator[];
  registration_open: boolean;
  featured: boolean;
  registration_count: number;
}

export interface RegistrationMember {
  id?: number;
  member_name: string;
  member_email: string;
  member_phone: string;
  member_department: string;
  member_year: string;
}

export interface Registration {
  id: number;
  registration_code: string;
  event_id: number;
  event_title: string;
  event_slug: string;
  event_category: string;
  event_date: string;
  event_time: string;
  venue: string;
  participant_name: string;
  email: string;
  phone: string;
  college: string;
  department: string;
  year_of_study: string;
  participation_type: 'individual' | 'team';
  team_name: string;
  status: 'confirmed' | 'pending' | 'cancelled';
  created_at: string;
  members: RegistrationMember[];
}

export interface Announcement {
  id: number;
  title: string;
  body: string;
  category: string;
  pinned: boolean;
  created_at: string;
}

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: 'open' | 'replied';
  admin_reply: string;
  replied_at: string | null;
  created_at: string;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(path, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  getMe: () => request<{ user: User | null }>('/api/auth/me'),
  signup: (payload: Record<string, string>) =>
    request<{ user: User }>('/api/auth/signup', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload: { email: string; password: string }) =>
    request<{ user: User }>('/api/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  logout: () => request<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }),
  updateProfile: (payload: Record<string, string>) =>
    request<{ user: User }>('/api/auth/profile', { method: 'PATCH', body: JSON.stringify(payload) }),
  changePassword: (payload: { currentPassword: string; newPassword: string }) =>
    request<{ ok: boolean; message: string }>('/api/auth/change-password', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  requestResetInfo: (email: string) =>
    request<{ ok: boolean; message: string }>('/api/auth/reset-info', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),

  getEvents: (params?: { category?: string; department?: string; stage?: string; q?: string; sort?: string }) => {
    const qs = new URLSearchParams();
    if (params?.category && params.category !== 'All') qs.set('category', params.category);
    if (params?.department && params.department !== 'All') qs.set('department', params.department);
    if (params?.stage && params.stage !== 'All') qs.set('stage', params.stage);
    if (params?.q) qs.set('q', params.q);
    if (params?.sort) qs.set('sort', params.sort);
    const s = qs.toString();
    return request<{ events: StepconeEvent[] }>(`/api/events${s ? `?${s}` : ''}`);
  },
  getEvent: (slug: string) => request<{ event: StepconeEvent }>(`/api/events/${encodeURIComponent(slug)}`),

  createRegistration: (payload: unknown) =>
    request<{ registration: Registration }>('/api/registrations', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getMyRegistrations: () => request<{ registrations: Registration[] }>('/api/registrations/my'),
  getRegistrationByCode: (code: string) =>
    request<{ registration: Registration }>(`/api/registrations/code/${encodeURIComponent(code)}`),
  cancelRegistration: (id: number) =>
    request<{ ok: boolean }>(`/api/registrations/${id}/cancel`, { method: 'PATCH' }),

  submitContact: (payload: { name: string; email: string; phone?: string; subject: string; message: string; website?: string }) =>
    request<{ ok: boolean; id: number; message: string }>('/api/contact', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getAnnouncements: () => request<{ announcements: Announcement[] }>('/api/announcements'),
  getStats: () => request<{ visits: number; eventsCount: number; registrationsCount: number }>('/api/stats'),
  recordVisit: () => request<{ visits: number }>('/api/stats/visit', { method: 'POST' }),

  // Admin endpoints
  adminOverview: () =>
    request<{
      metrics: {
        totalParticipants: number;
        totalRegistrations: number;
        confirmedRegistrations: number;
        pendingRegistrations: number;
        totalEvents: number;
        openMessages: number;
      };
      byCategory: Array<{ category: string; count: number }>;
      byEvent: Array<{ id: number; title: string; category: string; count: number }>;
    }>('/api/admin/overview'),
  adminRegistrations: (params?: { q?: string; status?: string }) => {
    const qs = new URLSearchParams();
    if (params?.q) qs.set('q', params.q);
    if (params?.status && params.status !== 'all') qs.set('status', params.status);
    const s = qs.toString();
    return request<{ registrations: Registration[] }>(`/api/admin/registrations${s ? `?${s}` : ''}`);
  },
  adminUpdateRegStatus: (id: number, status: 'confirmed' | 'pending' | 'cancelled') =>
    request<{ ok: boolean }>(`/api/admin/registrations/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  adminParticipants: () => request<{ participants: User[] }>('/api/admin/participants'),
  adminCreateEvent: (payload: unknown) =>
    request<{ event: StepconeEvent }>('/api/admin/events', { method: 'POST', body: JSON.stringify(payload) }),
  adminUpdateEvent: (id: number, payload: unknown) =>
    request<{ event: StepconeEvent }>(`/api/admin/events/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  adminDeleteEvent: (id: number) =>
    request<{ ok: boolean }>(`/api/admin/events/${id}`, { method: 'DELETE' }),
  adminMessages: () => request<{ messages: ContactMessage[] }>('/api/admin/messages'),
  adminReplyMessage: (id: number, reply: string) =>
    request<{ ok: boolean }>(`/api/admin/messages/${id}/reply`, {
      method: 'PATCH',
      body: JSON.stringify({ reply }),
    }),
  adminAnnouncements: () => request<{ announcements: Announcement[] }>('/api/admin/announcements'),
  adminCreateAnnouncement: (payload: { title: string; body: string; category: string; pinned: boolean }) =>
    request<{ announcement: Announcement }>('/api/admin/announcements', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  adminDeleteAnnouncement: (id: number) =>
    request<{ ok: boolean }>(`/api/admin/announcements/${id}`, { method: 'DELETE' }),
};
