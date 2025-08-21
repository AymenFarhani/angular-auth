import {
  HttpEvent,
  HttpHandlerFn,
  HttpInterceptorFn,
  HttpRequest,
  HttpResponse,
} from '@angular/common/http';
import { Observable, of, throwError, delay } from 'rxjs';

interface DbUser {
  username: string;
  password: string;
  token: string;
}
const USERS: DbUser[] = [
  { username: 'alice', password: 'password', token: 'mock-token-alice' },
];

function ok<T>(body: T): Observable<HttpEvent<T>> {
  return of(new HttpResponse({ status: 200, body })).pipe(delay(400));
}
function err(message: string, status = 400): Observable<never> {
  return throwError(() => ({ status, error: { message } }));
}
function extractBearer(req: HttpRequest<any>): string | null {
  const auth = req.headers.get('Authorization');
  if (!auth) return null;
  const [type, token] = auth.split(' ');
  return type === 'Bearer' ? token : null;
}

export const mockBackendInterceptor: HttpInterceptorFn = (
  req: HttpRequest<any>,
  next: HttpHandlerFn
) => {
  const { url, method, body } = req;

  // Handle only /api/* — pass through others
  if (!url.startsWith('/api/')) return next(req);

  // /api/register
  if (url.endsWith('/api/register') && method === 'POST') {
    const { username, password } = body || {};
    if (!username || !password)
      return err('username and password are required');
    if (USERS.find((u) => u.username === username))
      return err('username already exists', 409);
    const token = `mock-token-${username}`;
    const user = { username, password, token };
    USERS.push(user);
    return ok(user);
  }

  // /api/login
  if (url.endsWith('/api/login') && method === 'POST') {
    const { username, password } = body || {};
    const user = USERS.find(
      (u) => u.username === username && u.password === password
    );
    if (!user) return err('invalid credentials', 401);
    return ok(user);
  }

  // /api/me (requires Bearer token)
  if (url.endsWith('/api/me') && method === 'GET') {
    const token = extractBearer(req);
    if (!token) return err('missing token', 401);
    const user = USERS.find((u) => u.token === token);
    if (!user) return err('invalid token', 401);
    return ok(user);
  }

  // Fallback (should not hit for our demo)
  return next(req);
};
