import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Observable, of, tap } from 'rxjs';
import { User } from './user';

type LoginPayload = Pick<User, 'username' | 'password'>;
type RegisterPayload = Pick<User, 'username' | 'password'>;

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly http = inject(HttpClient);

  private readonly tokenSig = signal<string | null>(this.readToken());
  isAuthenticated = computed(() => !!this.tokenSig());

  private readToken(): string | null {
    return localStorage.getItem('token');
  }

  private writeToken(token: string | null) {
    if (token) localStorage.setItem('token', token);
    else localStorage.removeItem('token');
    this.tokenSig.set(token);
  }

  login(payload: LoginPayload): Observable<User> {
    return this.http
      .post<User>('/api/login', payload)
      .pipe(tap((user) => this.writeToken(user.token)));
  }

  register(payload: RegisterPayload): Observable<User> {
    return this.http
      .post<User>('/api/register', payload)
      .pipe(tap((user) => this.writeToken(user.token)));
  }

  me(): Observable<User> {
    if (!this.tokenSig()) return of({ username: '', password: '', token: '' });
    return this.http.get<User>('/api/me');
  }

  logout() {
    this.writeToken(null);
  }
  getToken(): string | null {
    return this.tokenSig();
  }
}
