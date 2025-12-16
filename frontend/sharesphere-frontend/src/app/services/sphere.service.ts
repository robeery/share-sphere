import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

export interface Sphere {
  id: number;
  name: string;
  description: string;
  createdAt: Date;
  role?: 'ADMIN' | 'EDITOR' | 'VIEWER';
}

@Injectable({
  providedIn: 'root'
})
export class SphereService {

  private spheres: Sphere[] = [
    {
      id: 1,
      name: 'POS',
      description: 'POS Project Group.',
      createdAt: new Date(),
      role: 'ADMIN'
    },
    {
      id: 2,
      name: 'IA',
      description: 'IA Project Group.',
      createdAt: new Date(),
      role: 'EDITOR'
    },
    {
      id: 3,
      name: 'MPS',
      description: 'MPS Project Group',
      createdAt: new Date(),
      role: 'VIEWER'
    }
  ];

  constructor() { }

  getMySpheres(): Observable<Sphere[]> {
    return of(this.spheres);
  }
}