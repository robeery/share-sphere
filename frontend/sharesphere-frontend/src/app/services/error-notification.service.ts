import { Injectable } from '@angular/core';
import { Subject, Observable } from 'rxjs';

export interface ErrorNotification {
  message: string;
  status?: number;
  timestamp: Date;
  type: 'error' | 'warning' | 'info';
}


 //Error Notification Service
 //serviciu centralizat pentru manageriere si display mesaje de eroare
@Injectable({
  providedIn: 'root'
})
export class ErrorNotificationService {
  private errorSubject = new Subject<ErrorNotification>();
  public errors$: Observable<ErrorNotification> = this.errorSubject.asObservable();

  
   //Display an error notification
   
  showError(message: string, status?: number): void {
    this.errorSubject.next({
      message,
      status,
      timestamp: new Date(),
      type: 'error'
    });

    
    console.error(`[HTTP Error ${status || ''}]:`, message);
  }

  //warning display
  showWarning(message: string): void {
    this.errorSubject.next({
      message,
      timestamp: new Date(),
      type: 'warning'
    });
  }

  //display info
  showInfo(message: string): void {
    this.errorSubject.next({
      message,
      timestamp: new Date(),
      type: 'info'
    });
  }
}
