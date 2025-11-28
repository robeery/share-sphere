import { Routes } from '@angular/router';

// 1. Calea este către fișierul '.ts' (fără extensie în import)
// 2. Numele importat trebuie să fie cel al CLASEI din fișier (RegisterComponent, nu Register)
import { LoginComponent } from './pages/auth/login/login';
import { RegisterComponent } from './pages/auth/register/register';
import { Dashboard } from './pages/dashboard/dashboard'; 

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: 'login',
    component: LoginComponent
  },
  {
    path: 'register',
    // Aici folosim clasa importată sus
    component: RegisterComponent
  },
  {
    path: 'dashboard',
    component: Dashboard
  },
  {
    path: '**',
    redirectTo: 'login'
  }
];