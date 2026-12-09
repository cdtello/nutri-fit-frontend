import { ApiError, request } from '../../../lib/api-client';
import {
  CreateUserRequest,
  UpdateUserRequest,
  User,
  UserFilters,
} from '../types';

const USERS_ENDPOINT = '/api/users';

function normalizeUserPayload<T extends object>(payload: T): T {
  return Object.fromEntries(
    Object.entries(payload).filter(([, value]) => {
      if (typeof value === 'string') {
        return value.trim().length > 0;
      }

      return !Array.isArray(value) || value.length > 0;
    }),
  ) as T;
}

export function getAllUsers(): Promise<User[]> {
  return request<User[]>(USERS_ENDPOINT);
}

export async function getUserById(id: number): Promise<User | null> {
  try {
    return await request<User>(`${USERS_ENDPOINT}/${id}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return null;
    }
    throw error;
  }
}

export function createUser(userData: CreateUserRequest): Promise<User> {
  return request<User>(USERS_ENDPOINT, {
    method: 'POST',
    body: JSON.stringify(normalizeUserPayload(userData)),
  });
}

export function updateUser({ id, ...userData }: UpdateUserRequest): Promise<User> {
  return request<User>(`${USERS_ENDPOINT}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(normalizeUserPayload(userData)),
  });
}

export async function deleteUser(id: number): Promise<boolean> {
  try {
    await request<void>(`${USERS_ENDPOINT}/${id}`, { method: 'DELETE' });
    return true;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return false;
    }
    throw error;
  }
}

export function filterUsers(users: User[], filters: UserFilters): User[] {
  return users.filter((user) => {
    const matchesRole = !filters.role || user.role === filters.role;
    const matchesStatus = !filters.status || user.status === filters.status;
    const query = filters.search?.trim().toLowerCase();
    const matchesSearch =
      !query ||
      user.name.toLowerCase().includes(query) ||
      user.email.toLowerCase().includes(query);

    return matchesRole && matchesStatus && matchesSearch;
  });
}
