import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of, delay } from 'rxjs';

export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
}

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8080/api/users';

  // Mock data pentru simulare
  private mockUsers: User[] = [
    { id: 1, email: 'john.doe@example.com', firstName: 'John', lastName: 'Doe' },
    { id: 2, email: 'jane.smith@example.com', firstName: 'Jane', lastName: 'Smith' },
    { id: 3, email: 'mike.johnson@example.com', firstName: 'Mike', lastName: 'Johnson' },
    { id: 4, email: 'sarah.williams@example.com', firstName: 'Sarah', lastName: 'Williams' },
    { id: 5, email: 'robert.brown@example.com', firstName: 'Robert', lastName: 'Brown' },
    { id: 6, email: 'emily.davis@example.com', firstName: 'Emily', lastName: 'Davis' },
    { id: 7, email: 'david.miller@example.com', firstName: 'David', lastName: 'Miller' },
    { id: 8, email: 'lisa.wilson@example.com', firstName: 'Lisa', lastName: 'Wilson' },
    { id: 9, email: 'james.moore@example.com', firstName: 'James', lastName: 'Moore' },
    { id: 10, email: 'maria.taylor@example.com', firstName: 'Maria', lastName: 'Taylor' }
  ];

  
   //Search users by email or username (SIMULATED)
   //TODO: Replace with real API call when backend endpoint is ready
   //@param query - Search term (email or username)
   
  searchUsers(query: string): Observable<User[]> {
    // Simulate API delay
    const filteredUsers = this.mockUsers.filter(user => {
      const searchTerm = query.toLowerCase();
      const fullName = `${user.firstName} ${user.lastName}`.toLowerCase();
      return (
        user.email.toLowerCase().includes(searchTerm) ||
        user.firstName.toLowerCase().includes(searchTerm) ||
        user.lastName.toLowerCase().includes(searchTerm) ||
        fullName.includes(searchTerm)
      );
    });

    // Simulate network delay
    return of(filteredUsers).pipe(delay(300));

    // Real API call (uncomment when backend is ready):
    // const params = new HttpParams().set('query', query);
    // return this.http.get<User[]>(`${this.apiUrl}/search`, { params });
  }

  
   //Get user by ID (SIMULATED)
   // TODO: Replace with real API call when backend endpoint is ready
   
  getUserById(id: number): Observable<User> {
    const user = this.mockUsers.find(u => u.id === id);
    return of(user!).pipe(delay(200));

    // Real API call (uncomment when backend is ready):
    // return this.http.get<User>(`${this.apiUrl}/${id}`);
  }

  
   //Add user to sphere (SIMULATED)
   //TODO: Replace with real API call when backend endpoint is ready
   
  addUserToSphere(sphereId: number, userId: number): Observable<any> {
    console.log(`[SIMULATED] Adding user ${userId} to sphere ${sphereId}`);
    return of({ success: true, message: 'User added to sphere' }).pipe(delay(300));

    // Real API call (uncomment when backend is ready):
    // return this.http.post(`${this.apiUrl}/spheres/${sphereId}/members`, { userId });
  }
}
