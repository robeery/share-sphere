import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { UserSearchComponent } from '../../components/user-search/user-search.component';
import { User, UserService } from '../../services/user.service';
import { SphereService } from '../../services/sphere.service';

@Component({
  selector: 'app-add-members',
  standalone: true,
  imports: [CommonModule, FormsModule, UserSearchComponent],
  templateUrl: './add-members.component.html',
  styleUrl: './add-members.component.scss'
})
export class AddMembersComponent {
  sphereId?: number;
  sphereName = 'My Sphere';
  selectedUsers: User[] = [];
  addedUsers: User[] = [];
  emailInput = '';
  isAdding = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private userService: UserService,
    private sphereService: SphereService
  ) {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.sphereId = parseInt(id, 10);
    }
  }

  onUserSelected(user: User): void {
    if (this.selectedUsers.find(u => u.id === user.id)) {
      alert('User already selected!');
      return;
    }

    if (this.addedUsers.find(u => u.id === user.id)) {
      alert('User already added to sphere!');
      return;
    }

    this.selectedUsers.push(user);
  }

  removeSelectedUser(userId: number): void {
    this.selectedUsers = this.selectedUsers.filter(u => u.id !== userId);
  }

  addEmail(): void {
    if (!this.emailInput.trim()) {
      alert('Please enter an email address');
      return;
    }

    if (!this.isValidEmail(this.emailInput)) {
      alert('Please enter a valid email address');
      return;
    }

    if (!this.sphereId) {
      alert('Sphere ID is missing');
      return;
    }

    this.isAdding = true;

    // Invite by email using sphere service
    this.sphereService.inviteUserByEmail(this.sphereId, this.emailInput).subscribe({
      next: () => {
        console.log('User invited successfully via email');
        alert(`Invitation sent to ${this.emailInput}!`);
        this.emailInput = '';
        this.isAdding = false;
      },
      error: (error) => {
        console.error('Error inviting user:', error);
        console.error('Error status:', error.status);
        console.error('Error response:', error.error);
        let errorMessage = 'Error sending invitation';

        if (error.error?.message) {
          errorMessage = error.error.message;
        } else if (error.status === 0) {
          errorMessage = 'Network error - cannot reach server';
        } else if (error.status === 400) {
          errorMessage = 'Invalid email address';
        } else if (error.status === 401) {
          errorMessage = 'Please login first';
        } else if (error.status === 403) {
          errorMessage = 'You do not have permission to invite users';
        } else if (error.status === 404) {
          errorMessage = 'Sphere not found';
        } else if (error.status === 500) {
          errorMessage = 'Server error - please try again later';
        }

        alert(errorMessage);
        this.isAdding = false;
      }
    });
  }

  addSelectedUsers(): void {
    if (this.selectedUsers.length === 0) {
      alert('Please select at least one user');
      return;
    }

    if (!this.sphereId) {
      alert('Sphere ID is missing');
      return;
    }

    this.isAdding = true;

    const addPromises = this.selectedUsers.map(user =>
      this.userService.addUserToSphere(this.sphereId!, user.id).toPromise()
    );

    Promise.all(addPromises)
      .then(() => {
        console.log('All users added successfully');
        this.addedUsers.push(...this.selectedUsers);
        this.selectedUsers = [];
        this.isAdding = false;
        alert('Users added successfully!');
      })
      .catch(error => {
        console.error('Error adding users:', error);
        this.isAdding = false;
        alert('Error adding users. Please try again.');
      });
  }

  isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  goBack(): void {
    this.router.navigate([`/sphere/${this.sphereId}`]);
  }
}
