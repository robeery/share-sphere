import { Component, OnDestroy, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Subscription, distinctUntilChanged, map } from 'rxjs';
import { SphereService, SphereActivityItem, SphereActivityPage } from '../../services/sphere.service';

@Component({
  selector: 'app-sphere-activity',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './sphere-activity.component.html',
  styleUrl: './sphere-activity.component.scss'
})
export class SphereActivityComponent implements OnInit, OnDestroy {
  sphereId?: number;

  items: SphereActivityItem[] = [];
  page = 0;
  size = 20;
  hasMore = true;
  isLoading = false;
  errorMessage: string | null = null;

  private routeSub?: Subscription;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private sphereService: SphereService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.routeSub = this.route.paramMap
      .pipe(
        map(params => params.get('id')),
        distinctUntilChanged()
      )
      .subscribe(id => {
        if (!id) return;

        this.sphereId = parseInt(id, 10);
        this.resetAndLoad();
      });
  }

  ngOnDestroy(): void {
    this.routeSub?.unsubscribe();
  }

  goBackToSphere(): void {
    if (!this.sphereId) return;
    this.router.navigate(['/sphere', this.sphereId]);
  }

  onScroll(event: Event): void {
    if (!this.hasMore || this.isLoading) return;

    const target = event.target as HTMLElement;
    const thresholdPx = 300;

    const distanceFromBottom = target.scrollHeight - target.scrollTop - target.clientHeight;
    if (distanceFromBottom < thresholdPx) {
      this.loadNextPage();
    }
  }

  retry(): void {
    this.loadNextPage();
  }

  private resetAndLoad(): void {
    this.items = [];
    this.page = 0;
    this.hasMore = true;
    this.isLoading = false;
    this.errorMessage = null;

    this.loadNextPage();
  }

  private loadNextPage(): void {
    if (!this.sphereId || !this.hasMore || this.isLoading) return;

    this.isLoading = true;
    this.errorMessage = null;

    console.log('[SphereActivity] Fetching page', this.page, 'size', this.size, 'sphereId', this.sphereId);

    this.sphereService.getSphereActivity(this.sphereId, this.page, this.size).subscribe({
      next: (res: SphereActivityPage) => {
        console.log('[SphereActivity] Raw page response:', res);

        const newItems = Array.isArray(res.items) ? res.items : [];
        console.log('[SphereActivity] Items received:', newItems.length);

        // Stop the spinner first.
        this.isLoading = false;

        // Append items after disabling loading (avoids stale UI in dev mode).
        this.items = [...this.items, ...newItems];

        // Prefer backend pagination flags if present.
        if (typeof res.hasNext === 'boolean') {
          this.page += 1;
          this.hasMore = res.hasNext;
        } else if (typeof res.totalPages === 'number') {
          this.page += 1;
          this.hasMore = this.page < res.totalPages;
        } else {
          this.page += 1;
          this.hasMore = newItems.length === this.size;
        }

        // Ensure UI updates even if change detection got disrupted by other dev-mode errors.
        queueMicrotask(() => this.cdr.detectChanges());
      },
      error: (err) => {
        console.error('[SphereActivity] Error fetching activity:', err);
        this.isLoading = false;
        this.errorMessage = 'Could not load activity history. Please try again.';
        queueMicrotask(() => this.cdr.detectChanges());
      }
    });
  }

  trackById(index: number, item: SphereActivityItem): number {
    return item.id ?? index;
  }

  getActionLabel(item: SphereActivityItem): string {
    // Keep it resilient to backend enum naming.
    const action = (item.action || '').toUpperCase();

    switch (action) {
      case 'UPLOAD_DOCUMENT':
      case 'DOCUMENT_UPLOADED':
      case 'UPLOAD_FILE':
        return 'uploaded';
      case 'DELETE_DOCUMENT':
      case 'DOCUMENT_DELETED':
        return 'deleted';
      case 'CREATE_FOLDER':
      case 'FOLDER_CREATED':
        return 'created folder';
      case 'DELETE_FOLDER':
      case 'FOLDER_DELETED':
        return 'deleted folder';
      case 'INVITE_SENT':
      case 'INVITE_USER':
        return 'invited';
      case 'ADD_MEMBER':
      case 'MEMBER_ADDED':
        return 'added';
      case 'REMOVE_MEMBER':
      case 'MEMBER_REMOVED':
        return 'removed';
      case 'CHANGE_ROLE':
      case 'ROLE_CHANGED':
        return 'changed role';
      case 'UPDATE_SPHERE':
      case 'SPHERE_UPDATED':
        return 'updated sphere';
      default:
        return item.action || 'performed an action';
    }
  }

  getEntityLabel(item: SphereActivityItem): string {
    if (item.targetName) return item.targetName;
    if (item.targetType && item.targetId != null) return `${item.targetType} #${item.targetId}`;
    if (item.targetType) return item.targetType;
    return '';
  }

  formatWhen(isoOrDate: string): string {
    const date = new Date(isoOrDate);
    if (Number.isNaN(date.getTime())) return isoOrDate;

    return date.toLocaleString();
  }
}
