import { Routes } from '@angular/router';

import { LoginComponent } from './pages/auth/login/login';
import { RegisterComponent } from './pages/auth/register/register';
import { DashboardComponent } from './pages/dashboard/dashboard';
import { MainLayoutComponent } from './layout/main-layout/main-layout.component';
import { CreateSphereComponent } from './pages/sphere/create.sphere';
import { SphereDetailComponent } from './pages/sphere/sphere-detail.component';
import { AddMembersComponent } from './pages/add-members/add-members.component';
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
        component: SphereDetailComponent
      },
      {
        path: 'sphere/:id/add-members',
        component: AddMembersComponent
      }
    ]
  },
  {
    path: '**',
    redirectTo: 'login'
  }
];