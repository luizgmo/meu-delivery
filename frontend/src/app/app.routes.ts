import { Routes } from '@angular/router';

import { CustomerDetail } from './customer-detail/customer-detail';
import { CustomerForm } from './customer-form/customer-form';
import { CustomerList } from './customer-list/customer-list';
import { Home } from './home/home';
import { OrderDetail } from './order-detail/order-detail';
import { OrderForm } from './order-form/order-form';
import { OrderList } from './order-list/order-list';
import { DishDetail } from './dish-detail/dish-detail';
import { DishForm } from './dish-form/dish-form';
import { DishList } from './dish-list/dish-list';

import { Acompanhamento } from './acompanhamento/acompanhamento';
import { Cardapio } from './cardapio/cardapio';
import { Carrinho } from './carrinho/carrinho';
import { Login } from './login/login';
import { cozinhaGuard } from './sessao-service';

export const routes: Routes = [
  { path: 'cardapio', component: Cardapio },
  { path: 'carrinho', component: Carrinho },
  { path: 'acompanhar/:codigo', component: Acompanhamento },
  { path: 'entrar', component: Login },
  {
    path: '',
    component: Home,
  },
  {
    path: 'pratos',
    canActivate: [cozinhaGuard],
    component: DishList,
  },
  {
    path: 'pratos/novo',
    canActivate: [cozinhaGuard],
    component: DishForm,
  },
  {
    path: 'pratos/:id/editar',
    canActivate: [cozinhaGuard],
    component: DishForm,
  },
  {
    path: 'pratos/:id',
    canActivate: [cozinhaGuard],
    component: DishDetail,
  },
  {
    path: 'clientes',
    canActivate: [cozinhaGuard],
    component: CustomerList,
  },
  {
    path: 'clientes/novo',
    canActivate: [cozinhaGuard],
    component: CustomerForm,
  },
  {
    path: 'clientes/:id/editar',
    canActivate: [cozinhaGuard],
    component: CustomerForm,
  },
  {
    path: 'clientes/:id',
    canActivate: [cozinhaGuard],
    component: CustomerDetail,
  },
  {
    path: 'pedidos',
    canActivate: [cozinhaGuard],
    component: OrderList,
  },
  {
    path: 'pedidos/novo',
    canActivate: [cozinhaGuard],
    component: OrderForm,
  },
  {
    path: 'pedidos/:id',
    canActivate: [cozinhaGuard],
    component: OrderDetail,
  },
  {
    path: '**',
    redirectTo: '',
  },
];
