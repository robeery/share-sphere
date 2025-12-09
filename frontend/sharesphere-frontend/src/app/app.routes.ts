import { Routes } from '@angular/router';

// 1. Calea este către fișierul '.ts' (fără extensie în import)
// 2. Numele importat trebuie să fie cel al CLASEI din fișier (RegisterComponent, nu Register)
import { LoginComponent } from './pages/auth/login/login';
import { RegisterComponent } from './pages/auth/register/register';
import { Dashboard } from './pages/dashboard/dashboard';
import { authGuard } from './guards/auth.guard';
import { publicGuard } from './guards/public.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: 'login',
    component: LoginComponent,
    canActivate: [publicGuard] // Prevent access if already logged in
  },
  {
    path: 'register',
    component: RegisterComponent,
    canActivate: [publicGuard] // Prevent access if already logged in
  },
  {
    path: 'dashboard',
    component: Dashboard,
    canActivate: [authGuard] // Protect this route - requires authentication
  },
  {
    path: '**',
    redirectTo: 'login'
  }
];