import { Injectable, computed, signal } from '@angular/core';

import { DadosEntrega } from './pedido';
import { Prato } from './prato';

interface ItemCarrinho {
  pratoId: number;
  quantidade: number;
}

@Injectable({ providedIn: 'root' })
export class CarrinhoService {
  private readonly chave = 'meu-delivery-carrinho';
  private envio?: { dados: string; identificador: string };
  private readonly estado = signal<ItemCarrinho[]>(this.carregar());
  readonly itens = this.estado.asReadonly();
  readonly quantidade = computed(() => this.itens().reduce((total, item) => total + item.quantidade, 0));

  adicionar(prato: Prato): void {
    const atual = this.itens().find((item) => item.pratoId === prato.id);
    this.alterar(prato.id, (atual?.quantidade ?? 0) + 1);
  }

  alterar(pratoId: number, quantidade: number): void {
    const itens = [...this.itens()];
    const indice = itens.findIndex((item) => item.pratoId === pratoId);

    if (quantidade <= 0) {
      if (indice < 0) return;
      itens.splice(indice, 1);
    } else if (indice < 0) {
      itens.push({ pratoId, quantidade });
    } else {
      itens[indice] = { pratoId, quantidade };
    }

    this.salvar(itens);
  }

  identificadorPara(entrega: DadosEntrega, itens: ItemCarrinho[]): string {
    const dados = JSON.stringify({ entrega, itens });
    if (this.envio?.dados !== dados) {
      // getRandomValues também funciona na demonstração via HTTP na rede local.
      const bytes = crypto.getRandomValues(new Uint8Array(16));
      bytes[6] = (bytes[6] & 0x0f) | 0x40;
      bytes[8] = (bytes[8] & 0x3f) | 0x80;
      const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
      const identificador = [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16),
        hex.slice(16, 20), hex.slice(20)].join('-');
      this.envio = { dados, identificador };
    }
    return this.envio.identificador;
  }

  confirmar(itensEnviados: ItemCarrinho[]): void {
    const restantes = this.itens().flatMap((item) => {
      const enviado = itensEnviados.find((linha) => linha.pratoId === item.pratoId);
      const quantidade = item.quantidade - (enviado?.quantidade ?? 0);
      return quantidade > 0 ? [{ ...item, quantidade }] : [];
    });
    this.envio = undefined;
    this.salvar(restantes);
  }

  private salvar(itens: ItemCarrinho[]): void {
    this.estado.set(itens);
    try {
      localStorage.setItem(this.chave, JSON.stringify(itens));
    } catch {
      // O carrinho continua disponível em memória.
    }
  }

  private carregar(): ItemCarrinho[] {
    try {
      const dados: unknown = JSON.parse(localStorage.getItem(this.chave) ?? '[]');
      if (Array.isArray(dados)) {
        return dados.filter((item) => item && Number.isSafeInteger(item.pratoId) && item.pratoId > 0
          && Number.isSafeInteger(item.quantidade) && item.quantidade > 0);
      }
    } catch {
      return [];
    }
    return [];
  }
}
