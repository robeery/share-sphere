import { Component, EventEmitter, Output, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserService, User } from '../../services/user.service';
import { Subject, debounceTime, distinctUntilChanged, switchMap } from 'rxjs';

@Component({
  selector: 'app-user-search',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './user-search.component.html',
  styleUrl: './user-search.component.scss'
})
export class UserSearchComponent {
  @Input() sphereId?: number;
  @Input() existingMemberIds: number[] = [];
  @Input() currentUserEmail: string = '';
  @Output() userSelected = new EventEmitter<User>();

  searchQuery = '';
  searchResults: User[] = [];
  isSearching = false;
  showResults = false;
  private searchSubject = new Subject<string>();

  constructor(private userService: UserService) {
    // Setup debounced search
    this.searchSubject
      .pipe(
        debounceTime(300), // Wait 300ms after user stops typing
        distinctUntilChanged(), // Only search if query changed
        switchMap(query => {
          if (query.trim().length < 2) {
            return [];
          }
          this.isSearching = true;
          return this.userService.searchUsers(query);
        })
      )
      .subscribe({
        next: (results) => {
          this.searchResults = results;
          this.isSearching = false;
          this.showResults = true;
        },
        error: (error) => {
          console.error('Search error:', error);
          this.isSearching = false;
          this.searchResults = [];
        }
      });
  }

  onSearchInput(event: Event): void {
    const query = (event.target as HTMLInputElement).value;
    this.searchQuery = query;
    this.searchSubject.next(query);
  }

  selectUser(user: User): void {
    this.userSelected.emit(user);
    this.clearSearch();
  }

  clearSearch(): void {
    this.searchQuery = '';
    this.searchResults = [];
    this.showResults = false;
  }

  closeResults(): void {
    setTimeout(() => {
      this.showResults = false;
    }, 200);
  }

  isCurrentUser(user: User): boolean {
    return user.email.toLowerCase() === this.currentUserEmail.toLowerCase();
  }

  isExistingMember(user: User): boolean {
    return this.existingMemberIds.includes(user.id);
  }

  canAddUser(user: User): boolean {
    return !this.isCurrentUser(user) && !this.isExistingMember(user);
  }
}