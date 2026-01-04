import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { SphereService, SphereDetail } from '../../services/sphere.service';
import { DocumentService } from '../../services/document.service';
import { Subscription } from 'rxjs';
import { FileListComponent } from '../../components/file-list/file-list';


@Component({
  selector: 'app-sphere-detail',
  standalone: true,
  imports: [CommonModule, FileListComponent],
  templateUrl: './sphere-detail.component.html',
  styleUrl: './sphere-detail.component.scss'
})
export class SphereDetailComponent implements OnInit, OnDestroy {
  sphereId?: number;
  sphere?: SphereDetail;
  isLoading = true;
  activeTab: 'overview' | 'members' | 'documents' = 'overview';
  private routeSubscription?: Subscription;


  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private sphereService: SphereService,
    private documentService: DocumentService,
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

    // Real API call to backend
    this.sphereService.getSphereDetail(this.sphereId!).subscribe({
      next: (sphere) => {
        console.log('[SphereDetail] ========== RECEIVED FRESH DATA FROM BACKEND ==========');
        console.log('[SphereDetail] Sphere ID:', sphere.id);
        console.log('[SphereDetail] Sphere Name:', sphere.name);
        console.log('[SphereDetail] Members Count:', sphere.members?.length || 0);
        console.log('[SphereDetail] All Members:', sphere.members);
        console.log('[SphereDetail] Member IDs:', sphere.members?.map(m => m.id) || []);
        console.log('[SphereDetail] =====================================================');

        this.sphere = sphere;
        this.isLoading = false;
        this.cdr.detectChanges();

        console.log('[SphereDetail] UI updated - now displaying', this.sphere.members?.length, 'members');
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

  getInitials(firstName: string, lastName: string): string {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`;
  }

  trackByMemberId(index: number, member: any): number {
    return member.id;
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();

    // Use floor instead of ceil for accurate day difference
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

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
    if (!this.sphereId) return;

    this.documentService.downloadDocument(this.sphereId, documentId).subscribe({
      next: (blob) => {
        // Find document name
        const doc = this.sphere?.recentDocuments.find(d => d.id === documentId);
        const filename = doc?.name || `document_${documentId}`;

        // Create download link
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        link.click();
        window.URL.revokeObjectURL(url);
      },
      error: (error) => {
        console.error('Error downloading document:', error);
        alert('Error downloading document. Please try again.');
      }
    });
  }

  deleteDocument(documentId: number): void {
    if (!this.sphereId) return;

    if (confirm('Are you sure you want to delete this document?')) {
      this.documentService.deleteDocument(this.sphereId, documentId).subscribe({
        next: () => {
          console.log('Document deleted successfully');
          alert('Document deleted successfully!');
          // Reload sphere details
          this.loadSphereDetails();
        },
        error: (error) => {
          console.error('Error deleting document:', error);
          const errorMessage = error.error?.message || error.message || 'Error deleting document';
          alert(errorMessage);
        }
      });
    }
  }

  formatFileSize(bytes?: number): string {
    if (!bytes || bytes === 0) return '-';

    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  }

 removeMember(memberId: number): void {
    if (!this.sphereId) return;

    if (confirm('Are you sure you want to remove this member?')) {
      console.log('========== REMOVE MEMBER STARTED ==========');
      console.log('Member ID to remove:', memberId);
      console.log('Sphere ID:', this.sphereId);
      console.log('Current member count BEFORE remove:', this.sphere?.members.length);
      console.log('Current member IDs:', this.sphere?.members.map(m => m.id));

      this.sphereService.removeMember(this.sphereId, memberId).subscribe({
        next: () => {
          console.log('✅ Backend confirmed: Member removed successfully');
          alert('Member removed successfully!');

          console.log('Now reloading sphere details...');
          this.loadSphereDetails();
        },
        error: (error) => {
          console.error('❌ Error removing member:', error);
          console.error('Error status:', error.status);
          console.error('Error details:', error.error);
          const errorMessage = error.error?.message || error.message || 'Error removing member';
          alert(errorMessage);
        }
      });
    }
  }

  uploadDocument(): void {
    if (!this.sphereId) return;

    const input = document.createElement('input');
    input.type = 'file';
    input.onchange = (e: any) => {
      const file = e.target.files[0];
      if (!file) return;

      this.documentService.uploadDocument(this.sphereId!, file).subscribe({
        next: (document) => {
          console.log('Document uploaded successfully:', document);
          alert('Document uploaded successfully!');
          // Reload sphere details to show new document
          this.loadSphereDetails();
        },
        error: (error) => {
          console.error('Error uploading document:', error);
          alert('Error uploading document. Please try again.');
        }
      });
    };
    input.click();
  }

  editSphere(): void {
    if (!this.sphereId || !this.sphere) return;

    const newName = prompt('Enter new sphere name:', this.sphere.name);
    if (newName === null) return; // User cancelled

    const newDescription = prompt('Enter new description:', this.sphere.description);
    if (newDescription === null) return; // User cancelled

    this.sphereService.updateSphere(this.sphereId, newName, newDescription).subscribe({
      next: () => {
        console.log('Sphere updated successfully');
        alert('Sphere updated successfully!');
        // Reload sphere details
        this.loadSphereDetails();
      },
      error: (error) => {
        console.error('Error updating sphere:', error);
        const errorMessage = error.error?.message || error.message || 'Error updating sphere';
        alert(errorMessage);
      }
    });
  }

  deleteSphere(): void {
    if (!this.sphereId) return;

    if (confirm('Are you sure you want to delete this sphere? This action cannot be undone.')) {
      console.log('Deleting sphere:', this.sphereId);
      this.sphereService.deleteSphere(this.sphereId).subscribe({
        next: () => {
          console.log('Sphere deleted successfully');
          alert('Sphere deleted successfully!');
          console.log('Navigating to dashboard...');
          // Navigate back to dashboard
          this.router.navigate(['/dashboard']);
        },
        error: (error) => {
          console.error('Error deleting sphere:', error);
          const errorMessage = error.error?.message || error.message || 'Error deleting sphere';
          alert(errorMessage);
        }
      });
    }
  }

  ngOnDestroy(): void {
    if (this.routeSubscription) {
      this.routeSubscription.unsubscribe();
    }
  }

  onFileClick(file: any) {
    console.log('Selected file:', file);
    if (file.type === 'FILE') {
      alert(`Downloading ${file.name}...`);
    } else {
      console.log('Entering folder:', file.name);
    }
  }

  onDocumentClick(document: any): void {
    // When user clicks a document in the file list, download it
    if (document && document.id) {
      this.downloadDocument(document.id);
    }
  }

  onDocumentDeleteClick(document: any): void {
    // When user clicks delete button on a document
    if (document && document.id) {
      this.deleteDocument(document.id);
    }
  }
}
