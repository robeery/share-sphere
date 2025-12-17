import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { SphereService, Sphere } from '../../services/sphere.service';
import { of, Subscription } from 'rxjs';
import { delay } from 'rxjs/operators';

interface SphereDetail extends Sphere {
  memberCount: number;
  documentCount: number;
  owner: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
  };
  members: Array<{
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    role: string;
    joinedAt: string;
  }>;
  recentDocuments: Array<{
    id: number;
    name: string;
    type: string;
    size: string;
    uploadedBy: string;
    uploadedAt: string;
  }>;
}

@Component({
  selector: 'app-sphere-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './sphere-detail.component.html',
  styleUrl: './sphere-detail.component.scss'
})
export class SphereDetailComponent implements OnInit, OnDestroy {
  sphereId?: number;
  sphere?: SphereDetail;
  isLoading = true;
  activeTab: 'overview' | 'members' | 'documents' = 'overview';
  private routeSubscription?: Subscription;

  // Mock data pentru simulare
  private mockSphereDetails: SphereDetail = {
    id: 1,
    name: 'Project Alpha',
    description: 'Main project workspace for team collaboration and document sharing',
    createdAt: '2025-01-15T10:30:00',
    role: 'ADMIN',
    memberCount: 8,
    documentCount: 24,
    owner: {
      id: 1,
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@example.com'
    },
    members: [
      { id: 1, firstName: 'John', lastName: 'Doe', email: 'john.doe@example.com', role: 'ADMIN', joinedAt: '2025-01-15' },
      { id: 2, firstName: 'Jane', lastName: 'Smith', email: 'jane.smith@example.com', role: 'MEMBER', joinedAt: '2025-01-16' },
      { id: 3, firstName: 'Mike', lastName: 'Johnson', email: 'mike.johnson@example.com', role: 'MEMBER', joinedAt: '2025-01-17' },
      { id: 4, firstName: 'Sarah', lastName: 'Williams', email: 'sarah.williams@example.com', role: 'MEMBER', joinedAt: '2025-01-18' },
      { id: 5, firstName: 'Robert', lastName: 'Brown', email: 'robert.brown@example.com', role: 'MEMBER', joinedAt: '2025-01-19' },
      { id: 6, firstName: 'Emily', lastName: 'Davis', email: 'emily.davis@example.com', role: 'VIEWER', joinedAt: '2025-01-20' },
      { id: 7, firstName: 'David', lastName: 'Miller', email: 'david.miller@example.com', role: 'VIEWER', joinedAt: '2025-01-21' },
      { id: 8, firstName: 'Lisa', lastName: 'Wilson', email: 'lisa.wilson@example.com', role: 'MEMBER', joinedAt: '2025-01-22' }
    ],
    recentDocuments: [
      { id: 1, name: 'Project Proposal.pdf', type: 'PDF', size: '2.4 MB', uploadedBy: 'John Doe', uploadedAt: '2025-01-20T14:30:00' },
      { id: 2, name: 'Meeting Notes.docx', type: 'DOCX', size: '156 KB', uploadedBy: 'Jane Smith', uploadedAt: '2025-01-20T11:15:00' },
      { id: 3, name: 'Budget_2025.xlsx', type: 'XLSX', size: '892 KB', uploadedBy: 'Mike Johnson', uploadedAt: '2025-01-19T16:45:00' },
      { id: 4, name: 'Design_Mockup.png', type: 'PNG', size: '3.1 MB', uploadedBy: 'Sarah Williams', uploadedAt: '2025-01-19T09:20:00' },
      { id: 5, name: 'Requirements.pdf', type: 'PDF', size: '1.8 MB', uploadedBy: 'Robert Brown', uploadedAt: '2025-01-18T13:00:00' }
    ]
  };

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private sphereService: SphereService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    // Subscribe to route parameter changes to reload data when navigating between spheres
    this.routeSubscription = this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      console.log('[SphereDetail] Route param ID:', id);
      if (id) {
        this.sphereId = parseInt(id, 10);
        console.log('[SphereDetail] Loading sphere with ID:', this.sphereId);
        this.loadSphereDetails();
      }
    });
  }

  loadSphereDetails(): void {
    this.isLoading = true;
    this.cdr.detectChanges();
    console.log('[SphereDetail] Started loading, isLoading:', this.isLoading);

    // TODO: Replace with real API call when backend is ready
    // this.sphereService.getSphereById(this.sphereId!).subscribe({...});

    // Simulated API call
    of(this.mockSphereDetails).pipe(delay(500)).subscribe({
      next: (sphere) => {
        console.log('[SphereDetail] Received sphere data:', sphere);
        this.sphere = { ...sphere, id: this.sphereId! };
        this.isLoading = false;
        this.cdr.detectChanges();
        console.log('[SphereDetail] Finished loading, isLoading:', this.isLoading);
      },
      error: (error) => {
        console.error('[SphereDetail] Error loading sphere:', error);
        this.isLoading = false;
        this.cdr.detectChanges();
        alert('Error loading sphere details');
      }
    });
  }

  setActiveTab(tab: 'overview' | 'members' | 'documents'): void {
    this.activeTab = tab;
  }

  goToAddMembers(): void {
    this.router.navigate(['/sphere', this.sphereId, 'add-members']);
  }

  goBack(): void {
    this.router.navigate(['/dashboard']);
  }

  getRoleBadgeClass(role: string): string {
    switch (role) {
      case 'ADMIN':
        return 'badge-admin';
      case 'MEMBER':
        return 'badge-member';
      case 'VIEWER':
        return 'badge-viewer';
      default:
        return 'badge-default';
    }
  }

  getFileIcon(type: string): string {
    switch (type.toUpperCase()) {
      case 'PDF':
        return '📄';
      case 'DOCX':
      case 'DOC':
        return '📝';
      case 'XLSX':
      case 'XLS':
        return '📊';
      case 'PNG':
      case 'JPG':
      case 'JPEG':
        return '🖼️';
      case 'ZIP':
        return '📦';
      default:
        return '📎';
    }
  }

  getInitials(firstName: string, lastName: string): string {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`;
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return 'Today';
    } else if (diffDays === 1) {
      return 'Yesterday';
    } else if (diffDays < 7) {
      return `${diffDays} days ago`;
    } else {
      return date.toLocaleDateString();
    }
  }

  downloadDocument(documentId: number): void {
    console.log(`[SIMULATED] Downloading document ${documentId}`);
    alert('Download functionality will be implemented with backend');
  }

  removeMember(memberId: number): void {
    if (confirm('Are you sure you want to remove this member?')) {
      console.log(`[SIMULATED] Removing member ${memberId}`);
      alert('Remove member functionality will be implemented with backend');
    }
  }

  uploadDocument(): void {
    console.log('[SIMULATED] Upload document');
    alert('Upload functionality will be implemented with backend');
  }

  editSphere(): void {
    console.log('[SIMULATED] Edit sphere');
    alert('Edit functionality will be implemented with backend');
  }

  deleteSphere(): void {
    if (confirm('Are you sure you want to delete this sphere? This action cannot be undone.')) {
      console.log('[SIMULATED] Delete sphere');
      alert('Delete functionality will be implemented with backend');
    }
  }

  ngOnDestroy(): void {
    if (this.routeSubscription) {
      this.routeSubscription.unsubscribe();
    }
  }
}
