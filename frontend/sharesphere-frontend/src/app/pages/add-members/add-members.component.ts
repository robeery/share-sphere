import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { UserSearchComponent } from '../../components/user-search/user-search.component';
import { User, UserService } from '../../services/user.service';

@Component({
  selector: 'app-add-members',
  standalone: true,
  imports: [CommonModule, UserSearchComponent],
  templateUrl: './add-members.component.html',
  styleUrl: './add-members.component.scss'
})
export class AddMembersComponent {
  sphereId?: number;
  sphereName = 'My Sphere'; // TODO: leaga cu backendul odata ce e facut
  selectedUsers: User[] = [];
  addedUsers: User[] = [];
  isAdding = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private userService: UserService
  ) {
    // Get sphere ID from route
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.sphereId = parseInt(id, 10);
    }
  }

  onUserSelected(user: User): void {
    // Check if user is already selected
    if (this.selectedUsers.find(u => u.id === user.id)) {
      alert('User already selected!');
      return;
    }

    // Check if user is already added
    if (this.addedUsers.find(u => u.id === user.id)) {
      alert('User already added to sphere!');
      return;
    }

    this.selectedUsers.push(user);
  }

  removeSelectedUser(userId: number): void {
    this.selectedUsers = this.selectedUsers.filter(u => u.id !== userId);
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

    // Add all selected users (simulated)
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

  goBack(): void {
    this.router.navigate(['/dashboard']);
  }
}
