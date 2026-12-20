import { account, ApiError, login, rename } from './api.ts';

const TOKEN_KEY = 'aim-session';

export interface Identity {
  readonly token: string | null;
  readonly nickname: string | null;
}

let token = localStorage.getItem(TOKEN_KEY);
let nickname: string | null = null;

export function identity(): Identity {
  return { token, nickname };
}

export function authorized(): string {
  if (token === null) throw new Error('not signed in');
  return token;
}

export function signOut(): void {
  token = null;
  nickname = null;
  localStorage.removeItem(TOKEN_KEY);
}

export async function restore(): Promise<void> {
  try {
    if (token !== null) ({ nickname } = await account(token));
  } catch (error) {
    if (!(error instanceof ApiError && error.status === 401)) throw error;
    signOut();
  }
}

export async function signIn(credential: string): Promise<void> {
  const session = await login(credential);
  ({ token, nickname } = session);
  localStorage.setItem(TOKEN_KEY, session.token);
}

export async function choose(name: string): Promise<void> {
  ({ nickname } = await rename(authorized(), name));
}
