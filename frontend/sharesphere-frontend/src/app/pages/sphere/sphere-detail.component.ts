import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { SphereService, SphereDetail } from '../../services/sphere.service';
import { DocumentService } from '../../services/document.service';
import { FolderService, FolderResponse } from '../../services/folder.service';
import { AuthService } from '../../services/auth';
import { Subscription } from 'rxjs';
import { FileListComponent } from '../../components/file-list/file-list';
import { HttpEventType, HttpResponse } from '@angular/common/http';

interface ToastState {
  visible: boolean;
  type: 'UPLOAD' | 'CONFIRM_DELETE' | 'SUCCESS' | 'ERROR' | 'CREATE_FOLDER' | 'CHANGE_ROLE' | 'EDIT_SPHERE' | 'CONFIRM_DELETE_SPHERE' | 'CONFIRM_REMOVE_MEMBER';
  title: string;
  message?: string;
  progress?: number;
  fileName?: string;
  itemToDelete?: {id: number, type: 'FILE' | 'FOLDER'};
  inputValue?: string;
  inputValue2?: string;
  targetMemberId?: number;
  selectedRole?: string;
  memberToRemove?: {id: number, name: string};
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
  breadcrumbs: { id: number | null; name: string }[] = [{ id: null, name: 'Main' }];
  isLoading = true;
  activeTab: 'overview' | 'members' | 'documents' = 'overview';
  private routeSubscription?: Subscription;
  isUploading = false;
  uploadProgress= 0
  currentFileName = '';
  uploadErrorMessage: string | null = null;
  currentUserEmail: string = '';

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
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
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

    this.routeSubscription = this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.sphereId = parseInt(id, 10);
        this.loadSphereDetails();
      }
    });
  }

  loadSphereDetails(): void {
    this.isLoading = true;
    this.cdr.detectChanges();
    console.log('[SphereDetail] Started loading...');

    this.sphereService.getSphereDetail(this.sphereId!).subscribe({
      next: (sphere) => {
        this.sphere = sphere;
        this.loadFolders();
        console.log('[SphereDetail] Data loaded.');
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
    const folderItems = this.folders.map(folder => ({
      id: folder.id,
      name: folder.name,
      type: 'FOLDER',
      size: null,
      uploadedBy: folder.createdBy,
      uploadedAt: folder.createdAt
    }));

    this.combinedItems = [...folderItems, ...this.documents];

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
        return 'badge-owner';
      case 'ADMIN':
        return 'badge-admin';  
      case 'EDITOR':
        return 'badge-editor';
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
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString();
  }

  downloadDocument(documentId: number): void {
    if (!this.sphereId) return;

    this.documentService.downloadDocument(this.sphereId, documentId).subscribe({
      next: (response) => {
        const contentDisposition = response.headers.get('Content-Disposition');
        let filename = `document_${documentId}`;

        if (contentDisposition) {
          const filenameMatch = contentDisposition.match(/filename\*=UTF-8''(.+)/);
          if (filenameMatch && filenameMatch[1]) {
            filename = decodeURIComponent(filenameMatch[1]);
          }
        }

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
          this.showToast('SUCCESS', 'Document deleted successfully!');
          this.loadSphereDetails();
        },
        error: (error) => {
          const errorMessage = error.error?.message || error.message || 'Error deleting document';
          this.showToast('ERROR', errorMessage);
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
    if (!this.sphereId || !this.sphere) return;

    // Find the member to get their name
    const member = this.sphere.members.find(m => m.id === memberId);
    if (!member) return;

    const memberName = `${member.firstName} ${member.lastName}`;

    this.toast = {
      visible: true,
      type: 'CONFIRM_REMOVE_MEMBER',
      title: 'Remove Member',
      message: `Are you sure you want to remove ${memberName} from this sphere?`,
      memberToRemove: { id: memberId, name: memberName }
    };
  }

  confirmRemoveMember(): void {
    if (!this.sphereId || !this.toast.memberToRemove) return;

    this.toast.visible = false;
    const memberId = this.toast.memberToRemove.id;

    this.sphereService.removeMember(this.sphereId, memberId).subscribe({
      next: () => {
        // Remove member from local list without full reload
        if (this.sphere && this.sphere.members) {
          this.sphere.members = this.sphere.members.filter(m => m.id !== memberId);
        }
        this.showToast('SUCCESS', 'Member removed successfully!');
      },
      error: (error) => {
        const errorMessage = error.error?.message || error.message || 'Error removing member';
        this.showToast('ERROR', errorMessage);
      }
    });
  }

  cancelRemoveMember(): void {
    this.toast.visible = false;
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
  }

  uploadDocument(): void {
    this.triggerFileUpload();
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

    this.toast = {
      visible: true,
      type: 'EDIT_SPHERE',
      title: 'Edit Sphere',
      message: 'Update sphere information',
      inputValue: this.sphere.name,
      inputValue2: this.sphere.description
    };
  }

  confirmEditSphere(): void {
    if (!this.sphereId || !this.toast.inputValue?.trim()) return;

    const newName = this.toast.inputValue.trim();
    const newDescription = this.toast.inputValue2?.trim() || '';
    this.toast.visible = false;

    this.sphereService.updateSphere(this.sphereId, newName, newDescription).subscribe({
      next: () => {
        // Update sphere data locally without full reload
        if (this.sphere) {
          this.sphere.name = newName;
          this.sphere.description = newDescription;
        }
        this.showToast('SUCCESS', 'Sphere updated successfully!');
      },
      error: (error) => {
        const errorMessage = error.error?.message || error.message || 'Error updating sphere';
        this.showToast('ERROR', errorMessage);
      }
    });
  }

  deleteSphere(): void {
    if (!this.sphereId || !this.sphere) return;

    this.toast = {
      visible: true,
      type: 'CONFIRM_DELETE_SPHERE',
      title: 'Delete Sphere',
      message: `Are you sure you want to delete "${this.sphere.name}"? This action cannot be undone and will delete all documents and folders.`
    };
  }

  confirmDeleteSphere(): void {
    if (!this.sphereId) return;
    this.toast.visible = false;

    this.sphereService.deleteSphere(this.sphereId).subscribe({
      next: () => {
        this.showToast('SUCCESS', 'Sphere deleted successfully!');
        setTimeout(() => {
          this.router.navigate(['/dashboard']);
        }, 1500);
      },
      error: (error) => {
        const errorMessage = error.error?.message || error.message || 'Error deleting sphere';
        this.showToast('ERROR', errorMessage);
      }
    });
  }

  cancelEditSphere(): void {
    this.toast.visible = false;
  }

  ngOnDestroy(): void {
    if (this.routeSubscription) {
      this.routeSubscription.unsubscribe();
    }
  }

  onFileClick(file: any) { /* ... */ }

  onDocumentClick(document: any): void {
    if (document.type === 'FOLDER') {
      this.navigateToFolder(document);
    } else if (document && document.id) {
      this.downloadDocument(document.id);
    }
  }

  navigateToFolder(folder: any): void {
    this.currentFolderId = folder.id;
    const existingIndex = this.breadcrumbs.findIndex(b => b.id === folder.id);
    if (existingIndex === -1) {
      this.breadcrumbs.push({ id: folder.id, name: folder.name });
    } else {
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
    this.toast.visible = false; 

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
    this.loadFolders(); 
  }

  private showToast(type: ToastState['type'], title: string, progress = 0) {
    this.toast = {
      visible: true,
      type,
      title,
      progress,
      message: type === 'UPLOAD' ? 'Uploading...' : undefined
    };
    this.cdr.detectChanges();
    if (['SUCCESS', 'ERROR'].includes(type)) {
      setTimeout(() => {
        this.toast.visible = false;
        this.cdr.detectChanges();
      }, 3000);
    }
  }

  deleteFolder(folderId: number): void {
    if (!this.sphereId) return;
    if (confirm('Are you sure you want to delete this folder?')) {
      this.folderService.deleteFolder(this.sphereId, folderId).subscribe({
        next: () => {
          this.showToast('SUCCESS', 'Folder deleted successfully!');
          this.loadFolders();
        },
        error: (error) => {
          this.showToast('ERROR', 'Error deleting folder');
        }
      });
    }
  }
}