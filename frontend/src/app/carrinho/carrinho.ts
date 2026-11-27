import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';

import { CarrinhoService } from '../carrinho-service';
import { PedidoPublico } from '../pedido';
import { PedidoService } from '../pedido-service';
import { Prato } from '../prato';
import { PratoService } from '../prato-service';

const letras = /^\p{L}[\p{L}\p{M} .’'-]*$/u;
const endereco = /^[\p{L}0-9][\p{L}\p{M}0-9 .,’'ºª°/()-]*$/u;
const numero = /^(?:[0-9]+[a-zA-Z]?|[sS]\/[nN])$/;

function campoObrigatorio(formato: RegExp, maximo: number) {
  return [Validators.required, Validators.pattern(formato), Validators.maxLength(maximo)];
}

@Component({
  selector: 'app-carrinho',
  imports: [CurrencyPipe, ReactiveFormsModule, RouterLink],
  templateUrl: './carrinho.html',
  styleUrl: './carrinho.css',
})
export class Carrinho {
  protected readonly carrinho = inject(CarrinhoService);
  private readonly pedidos = inject(PedidoService);
  protected readonly pratos = signal<Prato[] | null>(null);
  protected readonly erroCardapio = signal(false);
  protected readonly erroEnvio = signal('');
  protected readonly enviando = signal(false);
  protected readonly confirmado = signal<PedidoPublico | null>(null);
  protected readonly estados = 'AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' ');
  protected readonly form = inject(FormBuilder).nonNullable.group({
    nome: ['', [...campoObrigatorio(letras, 40), Validators.minLength(5)]],
    telefone: ['', [Validators.required, Validators.pattern(/^\([1-9][0-9]\) [0-9]{4,5}-[0-9]{4}$/)]],
    cep: ['', [Validators.required, Validators.pattern(/^[0-9]{5}-[0-9]{3}$/)]],
    logradouro: ['', campoObrigatorio(endereco, 120)],
    numero: ['', campoObrigatorio(numero, 20)],
    bairro: ['', campoObrigatorio(endereco, 80)],
    cidade: ['', campoObrigatorio(letras, 80)],
    uf: ['', [Validators.required, Validators.pattern(new RegExp(`^(?:${this.estados.join('|')})$`))]],
    complemento: ['', Validators.maxLength(120)],
  });

  protected readonly linhas = computed(() => this.carrinho.itens().map((item) => ({
    ...item,
    prato: this.pratos()?.find((prato) => prato.id === item.pratoId),
  })));
  protected readonly total = computed(() => this.linhas().reduce(
    (total, item) => total + (item.prato?.preco ?? 0) * item.quantidade, 0));
  protected readonly temIndisponivel = computed(() => this.linhas().some((item) => !item.prato));

  constructor() {
    inject(PratoService).getCardapio().subscribe({
      next: (pratos) => this.pratos.set(pratos),
      error: () => this.erroCardapio.set(true),
    });
  }

  protected formatar(campo: 'telefone' | 'cep', evento: Event): void {
    const input = evento.target as HTMLInputElement;
    const limite = campo === 'telefone' ? 11 : 8;
    const digitos = input.value.replace(/\D/g, '').slice(0, limite);
    const ateCursor = input.value.slice(0, input.selectionStart ?? undefined).replace(/\D/g, '').length;
    let formatado = digitos;

    if (campo === 'telefone' && digitos.length) {
      const ddd = digitos.slice(0, 2);
      const numero = digitos.slice(2);
      const prefixo = numero.length > 8 ? 5 : 4;
      const assinante = numero.length > prefixo
        ? numero.slice(0, prefixo) + '-' + numero.slice(prefixo)
        : numero;
      formatado = numero ? `(${ddd}) ${assinante}` : '(' + ddd;
    } else if (campo === 'cep' && digitos.length > 5) {
      formatado = digitos.slice(0, 5) + '-' + digitos.slice(5);
    }

    this.form.controls[campo].setValue(formatado);
    let cursor = 0;
    for (let restantes = ateCursor; restantes > 0 && cursor < formatado.length; cursor++) {
      if (/[0-9]/.test(formatado[cursor])) restantes--;
    }
    input.setSelectionRange(cursor, cursor);
  }

  protected confirmar(): void {
    for (const campo of Object.values(this.form.controls)) {
      campo.setValue(campo.value.trim());
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    if (this.enviando() || this.temIndisponivel() || !this.linhas().length) return;

    const campos = this.form.getRawValue();
    const entrega = {
      ...campos,
      telefone: campos.telefone.replace(/\D/g, ''),
      cep: campos.cep.replace(/\D/g, ''),
    };
    const itens = this.carrinho.itens();
    this.enviando.set(true);
    this.erroEnvio.set('');
    const identificadorEnvio = this.carrinho.identificadorPara(entrega, itens);

    this.pedidos.criarVisitante({ identificadorEnvio, entrega, itens })
      .pipe(finalize(() => this.enviando.set(false)))
      .subscribe({
        next: (pedido) => {
          this.carrinho.confirmar(itens);
          this.confirmado.set(pedido);
          this.form.reset();
        },
        error: (erro) => this.erroEnvio.set(erro.status === 400
          ? 'Confira os dados de entrega e o cardápio antes de tentar de novo.'
          : 'Não foi possível confirmar seu pedido. Tente novamente.'),
      });
  }
}
