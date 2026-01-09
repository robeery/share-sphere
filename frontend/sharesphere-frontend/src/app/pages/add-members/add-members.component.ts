import { Component, ChangeDetectorRef, NgZone, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { UserSearchComponent } from '../../components/user-search/user-search.component';
import { User, UserService } from '../../services/user.service';
import { SphereService } from '../../services/sphere.service';
import { AuthService } from '../../services/auth';

interface ToastState {
  visible: boolean;
  type: 'SUCCESS' | 'ERROR';
  title: string;
}

@Component({
  selector: 'app-add-members',
  standalone: true,
  imports: [CommonModule, FormsModule, UserSearchComponent],
  templateUrl: './add-members.component.html',
  styleUrl: './add-members.component.scss'
})
export class AddMembersComponent implements OnInit {
  sphereId?: number;
  sphereName = 'My Sphere';
  selectedUsers: User[] = [];
  addedUsers: User[] = [];
  existingMemberIds: number[] = [];
  currentUserEmail: string = '';
  emailInput = '';
  isAdding = false;
  toast: ToastState = {
    visible: false,
    type: 'SUCCESS',
    title: ''
  };

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private userService: UserService,
    private sphereService: SphereService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef,
    private ngZone: NgZone
  ) {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.sphereId = parseInt(id, 10);
    }
  }

  ngOnInit(): void {
    // Get current user email
    const userInfo = this.authService.getUserInfo();
    if (userInfo && userInfo.email) {
      this.currentUserEmail = userInfo.email.toLowerCase();
    } else {
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        try {
          const parsed = JSON.parse(storedUser);
          this.currentUserEmail = parsed.email?.toLowerCase() || '';
        } catch (e) {}
      }
    }

    // Load existing sphere members
    if (this.sphereId) {
      this.sphereService.getSphereDetail(this.sphereId).subscribe({
        next: (sphere) => {
          this.sphereName = sphere.name;
          this.existingMemberIds = sphere.members.map(m => m.id);
          this.addedUsers = sphere.members.map(m => ({
            id: m.id,
            email: m.email,
            firstName: m.firstName,
            lastName: m.lastName
          }));
        },
        error: (error) => {
          console.error('Error loading sphere details:', error);
        }
      });
    }
  }

  showToast(type: 'SUCCESS' | 'ERROR', title: string): void {
    this.ngZone.run(() => {
      this.toast = { visible: true, type, title };
      this.cdr.detectChanges();
    });

    setTimeout(() => {
      this.ngZone.run(() => {
        this.toast.visible = false;
        this.cdr.detectChanges();
      });
    }, 3000);
  }

  onUserSelected(user: User): void {
    if (this.selectedUsers.find(u => u.id === user.id)) {
      this.showToast('ERROR', 'User already selected!');
      return;
    }

    if (this.addedUsers.find(u => u.id === user.id)) {
      this.showToast('ERROR', 'User already added to sphere!');
      return;
    }

    this.selectedUsers.push(user);
  }

  removeSelectedUser(userId: number): void {
    this.selectedUsers = this.selectedUsers.filter(u => u.id !== userId);
  }

  addEmail(): void {
    if (!this.emailInput.trim()) {
      this.showToast('ERROR', 'Please enter an email address');
      return;
    }

    if (!this.isValidEmail(this.emailInput)) {
      this.showToast('ERROR', 'Please enter a valid email address');
      return;
    }

    if (!this.sphereId) {
      this.showToast('ERROR', 'Sphere ID is missing');
      return;
    }

    this.isAdding = true;

    // Invite by email using sphere service
    this.sphereService.inviteUserByEmail(this.sphereId, this.emailInput).subscribe({
      next: () => {
        console.log('User invited successfully via email');
        this.showToast('SUCCESS', `Invitation sent to ${this.emailInput}!`);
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

        this.showToast('ERROR', errorMessage);
        this.isAdding = false;
      }
    });
  }

  addSelectedUsers(): void {
    if (this.selectedUsers.length === 0) {
      this.showToast('ERROR', 'Please select at least one user');
      return;
    }

    if (!this.sphereId) {
      this.showToast('ERROR', 'Sphere ID is missing');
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
        this.showToast('SUCCESS', 'Users added successfully!');
      })
      .catch((error) => {
        console.error('Error adding users:', error);
        this.isAdding = false;
        const errorMessage = error?.error?.message || error?.message || 'Error adding users. Please try again.';
        this.showToast('ERROR', errorMessage);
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
