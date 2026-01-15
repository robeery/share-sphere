import { Component, OnInit, inject, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule, NavigationEnd } from '@angular/router';
import { SphereService, Sphere } from '../../services/sphere.service';
import { AuthService } from '../../services/auth';
import { FolderService, FolderResponse } from '../../services/folder.service';
import { DocumentService } from '../../services/document.service';
import { filter, Subscription, forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';

interface HelpState {
  visible: boolean;
  title: string;
  content: string; 
}

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './main-layout.component.html',
  styleUrls: ['./main-layout.component.scss']
})
export class MainLayoutComponent implements OnInit, OnDestroy {

  // User Data
  user = {
    initials: '',
    name: ''
  };

   helpState: HelpState = {
    visible: false,
    title: 'How to use the app',
    content: ''
  };

  isSpheresExpanded = true;
  isExplorerExpanded = true;
  isExplorerLoading = false;
  private lastLoadedSphereId: number | null = null;

  // Sphere List
  spheres: Sphere[] = [];
  selectedSphere: Sphere | null = null;

  // UI state
  isInSphereContext = false;
  currentSphereId: number | null = null;
  pageTitle = 'Dashboard';

  explorerItems: Array<{
    name: string;
    type: 'FOLDER' | 'FILE';
    id: number;
    folderId?: number | null;
    isExpanded?: boolean;
    children?: Array<any>;
    fileType?: string;
  }> = [];


  private router = inject(Router);
  private sphereService = inject(SphereService);
  private authService = inject(AuthService);
  private folderService = inject(FolderService);
  private documentService = inject(DocumentService);
  private cdr = inject(ChangeDetectorRef);

  private navSub?: Subscription;

  ngOnInit() {
    this.loadUserData();
    this.loadUserSpheres();

    // Keep header buttons/title in sync with the current route.
    this.navSub = this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe(() => this.syncRouteContext());
    this.cdr.detectChanges();
    // Initial sync
    this.syncRouteContext();
  }

  ngOnDestroy(): void {
    this.navSub?.unsubscribe();
  }

  private syncRouteContext(): void {
    const url = this.router.url;
    const match = url.match(/\/sphere\/(\d+)/);

    if (match) {
      this.isInSphereContext = true;
      this.currentSphereId = parseInt(match[1], 10);

      // Ensure selectedSphere points to the current sphere (so header title shows sphere name).
      const existing = this.spheres.find(s => s.id === this.currentSphereId) || null;
      if (existing) {
        this.selectedSphere = existing;
        // Auto-expand explorer when entering a sphere
        this.isExplorerExpanded = true;
        // Only load explorer items if we haven't loaded them for this sphere yet
        if (this.lastLoadedSphereId !== this.currentSphereId) {
          this.loadExplorerItems();
        }
      }
    } else {
      this.isInSphereContext = false;
      this.currentSphereId = null;
      this.selectedSphere = null;
      this.explorerItems = [];
      this.lastLoadedSphereId = null;

      // Set page title based on route
      if (url.includes('/profile')) {
        this.pageTitle = '';
      } else {
        this.pageTitle = 'Dashboard';
      }
    }
  }

  private loadExplorerItems(): void {
    if (!this.currentSphereId || !this.selectedSphere) {
      this.explorerItems = [];
      this.isExplorerLoading = false;
      return;
    }

    // Set loading state
    this.isExplorerLoading = true;

    // Add sphere root as the first item
    const sphereRoot = {
      name: this.selectedSphere.name,
      type: 'FOLDER' as const,
      id: -1, // Special ID for root
      folderId: null,
      isExpanded: true, // Always expanded
      children: [] as any[]
    };

    // Load both folders and documents in parallel
    const folders$ = this.folderService.getFolders(this.currentSphereId, null).pipe(
      catchError(err => {
        console.error('Error loading folders for explorer:', err);
        return of([]);
      })
    );

    const documents$ = this.documentService.listDocuments(this.currentSphereId, null).pipe(
      catchError(err => {
        console.error('Error loading documents for explorer:', err);
        return of([]);
      })
    );

    // Combine both observables
    forkJoin({
      folders: folders$,
      documents: documents$
    }).subscribe({
      next: ({ folders, documents }) => {
        const folderItems = folders.map((folder: FolderResponse) => ({
          name: folder.name,
          type: 'FOLDER' as const,
          id: folder.id,
          folderId: folder.parentId,
          isExpanded: false,
          children: []
        }));

        const fileItems = documents.map((doc: any) => ({
          name: doc.name || doc.fileName,
          type: 'FILE' as const,
          id: doc.id,
          folderId: null,
          fileType: doc.type
        }));

        // Set children of sphere root
        sphereRoot.children = [...folderItems, ...fileItems];

        // Set sphere root as the only top-level item
        this.explorerItems = [sphereRoot];
        this.isExplorerLoading = false;
        // Mark this sphere as loaded
        this.lastLoadedSphereId = this.currentSphereId;

        console.log('Explorer items loaded:', this.explorerItems);
        console.log('Loading state:', this.isExplorerLoading);

        // Trigger change detection
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        console.error('Error loading explorer items:', err);
        this.explorerItems = [];
        this.isExplorerLoading = false;
        // Trigger change detection
        this.cdr.detectChanges();
      }
    });
  }

  toggleFolder(item: any): void {
    if (item.type !== 'FOLDER') return;

    console.log('Toggling folder:', item.name, 'ID:', item.id, 'isExpanded:', !item.isExpanded);

    item.isExpanded = !item.isExpanded;

    // Skip loading for sphere root (id === -1) as it's already loaded
    if (item.id === -1) return;

    // If expanding and children not loaded yet, load them
    if (item.isExpanded && (!item.children || item.children.length === 0)) {
      console.log('Loading contents for folder:', item.name, 'ID:', item.id);
      this.loadFolderContents(item);
    }
  }

  private loadFolderContents(folder: any): void {
    if (!this.currentSphereId) return;

    // Load both subfolders and documents in parallel
    const subfolders$ = this.folderService.getFolders(this.currentSphereId, folder.id).pipe(
      catchError(err => {
        console.error('Error loading subfolders:', err);
        return of([]);
      })
    );

    const documents$ = this.documentService.listDocuments(this.currentSphereId, folder.id).pipe(
      catchError(err => {
        console.error('Error loading folder documents:', err);
        return of([]);
      })
    );

    // Combine both observables
    forkJoin({
      subfolders: subfolders$,
      documents: documents$
    }).subscribe({
      next: ({ subfolders, documents }) => {
        console.log('Loaded contents for folder ID', folder.id, ':', subfolders.length, 'folders,', documents.length, 'files');

        const folderItems = subfolders.map((subfolder: FolderResponse) => ({
          name: subfolder.name,
          type: 'FOLDER' as const,
          id: subfolder.id,
          folderId: subfolder.parentId,
          isExpanded: false,
          children: []
        }));

        const fileItems = documents.map((doc: any) => ({
          name: doc.name || doc.fileName,
          type: 'FILE' as const,
          id: doc.id,
          folderId: folder.id,
          fileType: doc.type
        }));

        // Set the children
        folder.children = [...folderItems, ...fileItems];

        console.log('Folder now has', folder.children.length, 'children');

        // Trigger change detection
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        console.error('Error loading folder contents:', err);
      }
    });
  }

  getFileIcon(fileType?: string): string {
    if (!fileType) return '📄';

    const type = fileType.toLowerCase();

    // Images
    if (type.includes('image') || ['jpg', 'jpeg', 'png', 'gif', 'svg', 'webp'].some(ext => type.includes(ext))) {
      return '🖼️';
    }
    // Videos
    if (type.includes('video') || ['mp4', 'avi', 'mov', 'wmv', 'flv', 'mkv'].some(ext => type.includes(ext))) {
      return '🎬';
    }
    // Audio
    if (type.includes('audio') || ['mp3', 'wav', 'flac', 'aac', 'ogg'].some(ext => type.includes(ext))) {
      return '🎵';
    }
    // PDFs
    if (type.includes('pdf')) {
      return '📕';
    }
    // Documents
    if (type.includes('word') || type.includes('doc')) {
      return '📘';
    }
    if (type.includes('excel') || type.includes('sheet') || type.includes('xls')) {
      return '📗';
    }
    if (type.includes('powerpoint') || type.includes('presentation') || type.includes('ppt')) {
      return '📙';
    }
    // Archives
    if (['zip', 'rar', '7z', 'tar', 'gz'].some(ext => type.includes(ext))) {
      return '📦';
    }
    // Code files
    if (['javascript', 'typescript', 'python', 'java', 'cpp', 'c', 'html', 'css', 'json', 'xml'].some(ext => type.includes(ext))) {
      return '📜';
    }

    return '📄';
  }

  onExplorerItemClick(item: { name: string; type: 'FOLDER' | 'FILE'; id: number }): void {
    if (!this.currentSphereId) return;

    if (item.type === 'FOLDER') {
      // Navigate to sphere documents tab with folder context
      this.router.navigate(['/sphere', this.currentSphereId], {
        queryParams: { folderId: item.id }
      });
    } else {
      // For files, navigate to documents tab (the sphere-detail component will handle the download)
      this.router.navigate(['/sphere', this.currentSphereId]);
    }
  }

  loadUserData() {

    const userInfo = this.authService.getUserInfo();

    if (userInfo && userInfo.firstName && userInfo.lastName) {

      this.user.name = `${userInfo.firstName} ${userInfo.lastName}`;

      const firstInitial = userInfo.firstName.charAt(0).toUpperCase();
      const lastInitial = userInfo.lastName.charAt(0).toUpperCase();
      this.user.initials = `${firstInitial}${lastInitial}`;
    } else {
      this.user.name = 'User';
      this.user.initials = 'U';
    }
  }

  loadUserSpheres() {
    this.sphereService.getMySpheres().subscribe({
      next: (data) => {
        // Defer assignment to avoid ExpressionChangedAfterItHasBeenCheckedError in dev mode.
        queueMicrotask(() => {
          this.spheres = data;
          console.log('Spheres loaded in sidebar:', this.spheres);

          // After loading spheres, re-sync route context so selectedSphere updates.
          this.syncRouteContext();
        });
      },
      error: (err) => console.error('Error loading spheres in sidebar:', err)
    });
  }

  toggleSpheres() { this.isSpheresExpanded = !this.isSpheresExpanded; }
  toggleExplorer() { this.isExplorerExpanded = !this.isExplorerExpanded; }

  selectSphere(sphere: Sphere) {
    this.selectedSphere = sphere;
    // Clear explorer items immediately to prevent showing stale data
    this.explorerItems = [];
    this.isExplorerLoading = true;
    // Reset last loaded sphere ID to force reload
    this.lastLoadedSphereId = null;
    this.router.navigate(['/sphere', sphere.id]);
  }

  goHome() {
    this.selectedSphere = null;
    this.router.navigate(['/dashboard']);
  }

  goToProfile() {
    const currentUrl = this.router.url;
    if (currentUrl === '/profile') {
      // Force reload by navigating away and back
      this.router.navigateByUrl('/', { skipLocationChange: true }).then(() => {
        this.router.navigate(['/profile']);
      });
    } else {
      this.router.navigate(['/profile']);
    }
  }

  goToActivity(): void {
    if (!this.currentSphereId) return;
    this.router.navigate(['/sphere', this.currentSphereId, 'activity']);
  }


  logout() {
    this.authService.logout();
  }

  openHelp(): void {
    this.helpState.title = 'Help & About';
    this.helpState.content = `
      <div class="help-section">
        <h3><img src="/sphere.svg" class="img-dynamic btn-icons" alt="Sphere Icon" width="20" height="20"> Spheres</h3>
        <p>Spheres are your main workspaces. You can create different spheres for different projects or teams.</p>
      </div>
      <div class="help-section">
        <h3><img src="/folders.svg" class="img-dynamic btn-icons" alt="Folder Icon" width="20" height="20"> Explorer</h3>
        <p>Use the sidebar Explorer to navigate through folders and files quickly without leaving the current page.</p>
      </div>
      <div class="help-section">
        <h3><img src="/members.svg" class="img-dynamic btn-icons" alt="Members Icon" width="20" height="20"> Roles & Permissions</h3>
        <ul>
          <li><strong>Owner:</strong> Owns the sphere, remove people, edit and upload files.</li>
          <li><strong>Admin:</strong> Can assign roles, remove people, edit and upload files.</li>
          <li><strong>Editor:</strong> Can only upload and edit files.</li>
          <li><strong>Viewer:</strong> Can only view and download files.</li>
        </ul>
      </div>
      <div class="help-section">
        <h3><img src="/owned.svg" class="img-dynamic btn-icons" alt="Owner Icon" width="20" height="20"> About Us</h3>
        <ul>
          <li><strong>Grigoraș Robert:</strong> Team leader and fullstack (frontend oriented) developer.</li>
          <li><strong>Macovei Răzvan:</strong> Fullstack (backend oriented) developer.</li>
          <li><strong>Medina Pedro:</strong> Quality Assurance (QA) and Unit Testing engineer.</li>
          <li><strong>Panaite Alexandru:</strong> Frontend and UI/UX developer.</li>
          <li><strong>Popovici Luka:</strong> Backend and Cloud Infrastructure (AWS) developer.</li>
        </ul>
      </div>
    `;
    this.helpState.visible = true;
  }

  closeHelp(): void {
    this.helpState.visible = false;
  }

  onBackdropClick(event: MouseEvent): void {
    if ((event.target as HTMLElement).classList.contains('modal-backdrop')) {
      this.closeHelp();
    }
  }
}
