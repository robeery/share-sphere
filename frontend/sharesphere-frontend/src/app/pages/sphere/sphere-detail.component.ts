import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { SphereService, SphereDetail } from '../../services/sphere.service';
import { DocumentService } from '../../services/document.service';
import { FolderService, FolderResponse } from '../../services/folder.service';
import { Subscription } from 'rxjs';
import { FileListComponent } from '../../components/file-list/file-list';
import { HttpEventType, HttpResponse } from '@angular/common/http';

interface ToastState {
  visible: boolean;
  type: 'UPLOAD' | 'CONFIRM_DELETE' | 'SUCCESS' | 'ERROR' | 'CREATE_FOLDER' | 'CHANGE_ROLE';
  title: string;
  message?: string;
  progress?: number;
  fileName?: string;
  itemToDelete?: {id: number, type: 'FILE' | 'FOLDER'};
  inputValue?: string;
  targetMemberId?: number;
  selectedRole?: string;
}

@Component({
  selector: 'app-sphere-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, FileListComponent],
  templateUrl: './sphere-detail.component.html',
  styleUrl: './sphere-detail.component.scss'
})
export class SphereDetailComponent implements OnInit, OnDestroy {
  sphereId?: number;
  sphere?: SphereDetail;
  folders: FolderResponse[] = [];
  documents: any[] = [];
  combinedItems: any[] = [];
  recentItems: any[] = [];
  currentFolderId: number | null = null;
  breadcrumbs: { id: number | null; name: string }[] = [{ id: null, name: '' }];
  isLoading = true;
  activeTab: 'overview' | 'members' | 'documents' = 'overview';
  private routeSubscription?: Subscription;
  isUploading = false;
  uploadProgress= 0
  currentFileName = '';
  uploadErrorMessage: string | null = null;
  toast: ToastState = {
    visible: false,
    type: 'SUCCESS',
    title: '',
    progress: 0
  };


  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private sphereService: SphereService,
    private documentService: DocumentService,
    private folderService: FolderService,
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

        // Load folders
        this.loadFolders();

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

  loadFolders(): void {
    if (!this.sphereId) return;

    // Load both folders and documents for current folder
    this.folderService.getFolders(this.sphereId, this.currentFolderId).subscribe({
      next: (folders) => {
        this.folders = folders;
        this.loadDocuments();
      },
      error: (error) => {
        console.error('Error loading folders:', error);
        this.loadDocuments();
      }
    });
  }

  loadDocuments(): void {
    if (!this.sphereId) return;

    this.documentService.listDocuments(this.sphereId, this.currentFolderId).subscribe({
      next: (documents) => {
        this.documents = documents;
        this.combineFoldersAndDocuments();
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading documents:', error);
        this.documents = [];
        this.combineFoldersAndDocuments();
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  combineFoldersAndDocuments(): void {
    // Convert folders to file list format
    const folderItems = this.folders.map(folder => ({
      id: folder.id,
      name: folder.name,
      type: 'FOLDER',
      size: null,
      uploadedBy: folder.createdBy,
      uploadedAt: folder.createdAt
    }));

    // Combine folders and documents from current folder
    this.combinedItems = [...folderItems, ...this.documents];

    // For overview tab - combine root folders with recent documents
    if (this.currentFolderId === null && this.sphere) {
      this.recentItems = [...folderItems, ...this.documents].slice(0, 5);
    }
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
      case 'OWNER':
        return 'badge-admin';
      case 'ADMIN':
        return 'badge-admin';  
      case 'EDITOR':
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

  get canEditContent(): boolean {
    if (!this.sphere) return false;
    const role = this.sphere.role;
    return role === 'OWNER' || role === "ADMIN" || role === 'EDITOR';
  }

  get canManageSphere(): boolean {
    if (!this.sphere) return false;
    const role = this.sphere.role;
    return role === 'OWNER' || role === "ADMIN";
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
      next: (response) => {
        // Extract filename from Content-Disposition header
        const contentDisposition = response.headers.get('Content-Disposition');
        let filename = `document_${documentId}`;

        if (contentDisposition) {
          const filenameMatch = contentDisposition.match(/filename\*=UTF-8''(.+)/);
          if (filenameMatch && filenameMatch[1]) {
            filename = decodeURIComponent(filenameMatch[1]);
          }
        }

        // Create download link
        const blob = response.body;
        if (blob) {
          const url = window.URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = filename;
          link.click();
          window.URL.revokeObjectURL(url);
        }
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

onRoleChange(member: any, event: Event): void {
    if (!this.sphereId) return;

    const selectElement = event.target as HTMLSelectElement;
    const newRole = selectElement.value;
    const oldRole = member.role;

    if (newRole === oldRole) return;

    if (confirm(`Are you sure you want to change ${member.firstName}'s role to ${newRole}?`)) {
      member.role = newRole;

      this.sphereService.updateMemberRole(this.sphereId, member.id, newRole).subscribe({
        next: () => {
          this.showToast('SUCCESS', 'Role updated successfully');
        },
        error: (error) => {
          member.role = oldRole;
          selectElement.value = oldRole; 
          this.showToast('ERROR', 'Failed to update role');
          console.error(error);
        }
      });
    } else {
      selectElement.value = oldRole;
    }
  }

onChangeRoleClick(member: any): void {
    this.toast = {
      visible: true,
      type: 'CHANGE_ROLE',
      title: 'Changing role for ' + member.firstName,
      targetMemberId: member.id,
      selectedRole: member.role
    };
  }

confirmChangeRole(): void {
    if (!this.sphereId || !this.toast.targetMemberId || !this.toast.selectedRole) return;

    const memberId = this.toast.targetMemberId;
    const newRole = this.toast.selectedRole;
    const member = this.sphere?.members.find(m => m.id === memberId);
    if (!member) return;

    const oldRole = member.role;
    this.toast.visible = false;

    member.role = newRole;

    this.sphereService.updateMemberRole(this.sphereId, memberId, newRole).subscribe({
      next: () => {
        this.showToast('SUCCESS', 'Role updated successfully');
      },
      error: (error) => {
        member.role = oldRole;
        this.showToast('ERROR', 'Failed to update role');
        console.error(error);
      }
    });
  }

selectRoleOption(role: string): void {
    this.toast.selectedRole = role;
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

  triggerFileUpload(): void {
    const fileInput = document.getElementById('hiddenFileInput') as HTMLInputElement;
    if (fileInput) {
      fileInput.click();
    }
  }

  onFileSelected(event: any): void {
    const file: File = event.target.files[0];
    event.target.value = '';

    if (!file || !this.sphereId) return;

    this.showToast('UPLOAD', 'Uploading...', 0);

    this.sphereService.uploadDocumentWithProgress(this.sphereId, file, this.currentFolderId).subscribe({
      next: (event: any) => {
        if (event.type === HttpEventType.UploadProgress && event.total) {
            this.toast.progress = Math.round(100 * event.loaded / event.total);
            this.cdr.detectChanges();
        } 
        else if (event instanceof HttpResponse) {
          this.toast.progress = 100;
          setTimeout(() => {
            this.showToast('SUCCESS', 'Upload Complete');
            this.loadFolders();
          }, 500);
        }
      },
      error: (error) => {
        this.showToast('ERROR', 'Upload Failed');
      }
    });

    event.target.value = '';
  }

  uploadDocument(): void {
    if (!this.sphereId) return;

    const input = document.createElement('input');
    input.type = 'file';
    input.onchange = (e: any) => {
      const file = e.target.files[0];
      if (!file) return;

      this.documentService.uploadDocument(this.sphereId!, file, this.currentFolderId).subscribe({
        next: (document) => {
          console.log('Document uploaded successfully:', document);
          alert('Document uploaded successfully!');
          // Reload current folder contents
          this.loadFolders();
        },
        error: (error) => {
          console.error('Error uploading document:', error);
          alert('Error uploading document. Please try again.');
        }
      });
    };
    input.click();
  }

  createFolder(): void {
    if (!this.sphereId) return;

    this.toast = {
      visible: true,
      type: 'CREATE_FOLDER',
      title: 'Create New Folder',
      message: 'Enter a name for the new folder',
      inputValue: ''
    };
  }

  confirmCreateFolder(): void {
    if (!this.sphereId || !this.toast.inputValue || this.toast.inputValue.trim() === '') return;

    const folderName = this.toast.inputValue.trim();
    this.toast.visible = false;

    this.folderService.createFolder(this.sphereId, {
      name: folderName,
      parentFolderId: this.currentFolderId
    }).subscribe({
      next: () => {
        this.showToast('SUCCESS', 'Folder created successfully!');
        this.loadFolders();
      },
      error: (error) => {
        console.error('Error creating folder:', error);
        const errorMessage = error.error?.message || error.message || 'Error creating folder';
        this.showToast('ERROR', errorMessage);
      }
    });
  }

  cancelCreateFolder(): void {
    this.toast.visible = false;
    this.toast.inputValue = '';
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
    // Check if it's a folder or document
    if (document.type === 'FOLDER') {
      this.navigateToFolder(document);
    } else if (document && document.id) {
      this.downloadDocument(document.id);
    }
  }

  navigateToFolder(folder: any): void {
    this.currentFolderId = folder.id;
    // Add to breadcrumbs if not already there
    const existingIndex = this.breadcrumbs.findIndex(b => b.id === folder.id);
    if (existingIndex === -1) {
      this.breadcrumbs.push({ id: folder.id, name: folder.name });
    } else {
      // Navigate back to an existing breadcrumb - truncate after it
      this.breadcrumbs = this.breadcrumbs.slice(0, existingIndex + 1);
    }
    this.loadFolders();
  }

  navigateToBreadcrumb(breadcrumb: { id: number | null; name: string }): void {
    this.currentFolderId = breadcrumb.id;
    const index = this.breadcrumbs.findIndex(b => b.id === breadcrumb.id);
    if (index !== -1) {
      this.breadcrumbs = this.breadcrumbs.slice(0, index + 1);
    }
    this.loadFolders();
  }

  onDocumentDeleteClick(item: any): void {
    // When user clicks delete button - check if it's a folder or document
    if (!item || !item.id) return;
    this.toast = {
      visible: true,
      type: 'CONFIRM_DELETE',
      title: 'Confirm Deletion',
      message: `Are you sure you want to delete ${item.name}?`,
      itemToDelete: {id: item.id, type: item.type}
    };
    this.cdr.detectChanges();
  }

  confirmDelete(): void {
    if (!this.toast.itemToDelete || !this.sphereId) return;

    const { id, type } = this.toast.itemToDelete;
    this.toast.visible = false; // Temporarily hide the confirmation (or show a loading indicator)

    if (type === 'FOLDER') {
      this.folderService.deleteFolder(this.sphereId, id).subscribe({
        next: () => this.handleDeleteSuccess(),
        error: () => this.showToast('ERROR', 'Failed to delete folder.')
      });
    } else {
      this.documentService.deleteDocument(this.sphereId, id).subscribe({
        next: () => this.handleDeleteSuccess(),
        error: () => this.showToast('ERROR', 'Failed to delete file.')
      });
    }
  }

  cancelDelete(): void {
    this.toast.visible = false;
  }

  private handleDeleteSuccess() {
    this.showToast('SUCCESS', 'Deleted successfully!');
    this.loadFolders(); // Reload the list
  }

  // Helper for quick display
  private showToast(type: ToastState['type'], title: string, progress = 0) {
    this.toast = {
      visible: true,
      type,
      title,
      progress,
      message: type === 'UPLOAD' ? 'Uploading...' : undefined
    };
    this.cdr.detectChanges();

    if (type === 'SUCCESS' || type === 'ERROR') {
      setTimeout(() => {
        this.toast.visible = false;
        this.cdr.detectChanges();
      }, 3000);
    }
  }

  deleteFolder(folderId: number): void {
    if (!this.sphereId) return;

    if (confirm('Are you sure you want to delete this folder? All contents (subfolders and files) will be permanently deleted.')) {
      this.folderService.deleteFolder(this.sphereId, folderId).subscribe({
        next: () => {
          console.log('Folder deleted successfully');
          alert('Folder deleted successfully!');
          this.loadFolders();
        },
        error: (error) => {
          console.error('Error deleting folder:', error);
          const errorMessage = error.error?.message || error.message || 'Error deleting folder';
          alert(errorMessage);
        }
      });
    }
  }
}
