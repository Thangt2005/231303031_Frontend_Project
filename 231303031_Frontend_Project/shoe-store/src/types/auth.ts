export interface User {
  id: number;
  username: string;
  name: string;
  email: string;
  address: string;
  sdt: string;
}

export interface RegisterData {
  username: string;
  password: string;
  name?: string;
  email: string;
  address?: string;
  sdt?: string;
}

export interface AuthRes {
  user: User;
  token: string;
}

export interface ApiRes {
  success: boolean;
  message?: string;
}
