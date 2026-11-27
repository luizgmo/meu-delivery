import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs';

import { SessaoService } from '../sessao-service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule],
  templateUrl: './login.html',
})
export class Login {
  private readonly sessao = inject(SessaoService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  protected readonly enviando = signal(false);
  protected readonly erro = signal('');
  protected readonly form = inject(FormBuilder).nonNullable.group({
    usuario: ['', Validators.required],
    senha: ['', Validators.required],
  });

  protected entrar(): void {
    if (this.form.invalid || this.enviando()) return;
    this.enviando.set(true);
    this.erro.set('');

    const { usuario, senha } = this.form.getRawValue();
    this.sessao.entrar(usuario, senha).pipe(finalize(() => this.enviando.set(false))).subscribe({
      next: (autenticada) => {
        if (!autenticada) {
          this.erro.set('Não foi possível iniciar a sessão.');
          return;
        }
        const voltar = this.route.snapshot.queryParamMap.get('voltar') ?? '';
        const painel = /^\/(pratos|pedidos|clientes)(\/|$)/.test(voltar);
        void this.router.navigateByUrl(painel ? voltar : '/pedidos');
      },
      error: (erro) => this.erro.set(erro.status === 401
        ? 'Usuário ou senha incorretos.'
        : 'Não foi possível entrar. Tente novamente.'),
    });
  }
}
