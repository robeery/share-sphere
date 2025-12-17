import { Routes } from '@angular/router';

import { LoginComponent } from './pages/auth/login/login';
import { RegisterComponent } from './pages/auth/register/register';
import { DashboardComponent } from './pages/dashboard/dashboard';
import { MainLayoutComponent } from './layout/main-layout/main-layout.component';
import { CreateSphereComponent } from './pages/sphere/create.sphere';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    component: LoginComponent,
    // canActivate: [publicGuard] 
  },
  {
    path: 'register',
    component: RegisterComponent,
    // canActivate: [publicGuard]
  },
  
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      },
      {
        path: 'dashboard',
        component: DashboardComponent
      },
      {
        path: 'create-sphere',
        component: CreateSphereComponent
      },
      {
        path: 'sphere/:id', 
        component: DashboardComponent 
      }
    ]
  },
  {
    path: '**',
    redirectTo: 'login'
  }
];