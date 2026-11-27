import { HttpClient, HttpInterceptorFn, HttpParams } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of, switchMap, tap } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class SessaoService {
  private readonly http = inject(HttpClient);
  private readonly estado = signal(false);
  readonly autenticada = this.estado.asReadonly();

  consultar() {
    return this.http.get<{ autenticada: boolean }>('/api/sessao').pipe(
      map((sessao) => sessao.autenticada),
      tap((autenticada) => this.estado.set(autenticada)),
    );
  }

  entrar(usuario: string, senha: string) {
    const dados = new HttpParams().set('username', usuario).set('password', senha);
    return this.consultar().pipe(
      switchMap(() => this.http.post<void>('/login', dados, { headers: { Accept: 'application/json' } })),
      switchMap(() => this.consultar()),
    );
  }

  sair() {
    return this.http.post<void>('/logout', null, { headers: { Accept: 'application/json' } }).pipe(
      tap(() => this.estado.set(false)),
    );
  }

  expirar(): void {
    this.estado.set(false);
  }
}

export const cozinhaGuard: CanActivateFn = (_, state) => {
  const sessao = inject(SessaoService);
  const router = inject(Router);
  const login = router.createUrlTree(['/entrar'], { queryParams: { voltar: state.url } });
  return sessao.consultar().pipe(
    map((autenticada) => autenticada || login),
    catchError(() => of(login)),
  );
};

export const sessaoInterceptor: HttpInterceptorFn = (request, next) => {
  const router = inject(Router);
  const sessao = inject(SessaoService);
  const cozinha = /^\/api\/(cliente|pedido|prato)(\/|$)/.test(request.url)
    && !/^\/api\/(prato\/cardapio|pedido\/(visitante|acompanhar\/))/.test(request.url);

  return next(request).pipe(tap({
    error: (error) => {
      if (cozinha && error.status === 401) {
        sessao.expirar();
        void router.navigate(['/entrar'], { queryParams: { voltar: router.url } });
      }
    },
  }));
};
