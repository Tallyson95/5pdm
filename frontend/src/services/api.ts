// Troque para o IP da sua máquina quando testar em dispositivo físico.
// Em emulador Android use: http://10.0.2.2:8000
// Em emulador iOS ou Expo Go no mesmo Wi-Fi: http://SEU_IP_LOCAL:8000
export const BASE_URL = 'http://localhost:8000/api/v1';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface Author {
  id: number;
  name: string;
}

export interface PostItem {
  id: number;
  title: string;
  content: string;
  author: Author;
  avg_rating: number;
  comment_count: number;
  created_at: string;
}

export interface PostList {
  content: PostItem[];
  page: number;
  size: number;
  total_elements: number;
  total_pages: number;
}

export interface Comment {
  id: number;
  content: string;
  author: Author;
  created_at: string;
}

export interface PostDetail {
  id: number;
  title: string;
  content: string;
  author: Author;
  avg_rating: number;
  rating_count: number;
  comments: Comment[];
  created_at: string;
  updated_at: string;
}

export interface Tip {
  id: number;
  title: string;
  content: string;
  source: string;
  created_at: string;
}

export interface RedditPost {
  reddit_id: string;
  title: string;
  url: string;
  author: string;
  created_at: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface RatingResponse {
  id: number;
  post_id: number;
  score: number;
  new_avg: number;
  created_at: string;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null,
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });

  if (!res.ok) {
    let message = `Erro ${res.status}`;
    try {
      const err = await res.json();
      message = err.detail || message;
    } catch {}
    throw new Error(message);
  }

  return res.json() as Promise<T>;
}

// ─── Auth ─────────────────────────────────────────────────────────────────────

export const authApi = {
  register: (name: string, email: string, password: string) =>
    request<User>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    }),

  login: (email: string, password: string) =>
    request<LoginResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
};

// ─── Posts ────────────────────────────────────────────────────────────────────

export const postsApi = {
  list: (page = 0, size = 10) =>
    request<PostList>(`/posts?page=${page}&size=${size}`),

  detail: (id: number) =>
    request<PostDetail>(`/posts/${id}`),

  create: (title: string, content: string, token: string) =>
    request<PostItem>('/posts', {
      method: 'POST',
      body: JSON.stringify({ title, content }),
    }, token),

  rate: (postId: number, score: number, token: string) =>
    request<RatingResponse>(`/posts/${postId}/ratings`, {
      method: 'POST',
      body: JSON.stringify({ score }),
    }, token),

  comment: (postId: number, content: string, token: string) =>
    request<Comment>(`/posts/${postId}/comments`, {
      method: 'POST',
      body: JSON.stringify({ content }),
    }, token),

  delete: (postId: number, token: string) =>
    fetch(`${BASE_URL}/posts/${postId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    }).then(res => {
      if (!res.ok) throw new Error('Não foi possível apagar o post.');
    }),
};

// ─── Tips ─────────────────────────────────────────────────────────────────────

export const tipsApi = {
  list: () => request<Tip[]>('/tips'),
  random: () => request<Tip>('/tips/random'),
};

// ─── Reddit ───────────────────────────────────────────────────────────────────

export const redditApi = {
  golpes: (limit = 5) =>
    request<RedditPost[]>(`/reddit/golpes?limit=${limit}`),
};
