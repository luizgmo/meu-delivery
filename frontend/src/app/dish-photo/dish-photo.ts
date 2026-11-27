import { Component, input, signal } from '@angular/core';

@Component({
  selector: 'app-dish-photo',
  templateUrl: './dish-photo.html',
  styleUrl: './dish-photo.css',
})
export class DishPhoto {
  readonly url = input<string | null>();
  readonly descricao = input('');
  protected readonly falhou = signal<string | null>(null);
}
