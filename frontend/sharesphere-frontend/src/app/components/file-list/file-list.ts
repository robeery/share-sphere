import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';

export interface FileSystemItem {
  id: number;
  name: string;
  type: string;
  size?: number;  // Changed from string to number to match backend
  uploadedAt: Date | string;
  uploadedBy?: string;
}

@Component({
  selector: 'app-file-list',
  standalone: true,
  imports: [CommonModule, DatePipe],
  templateUrl: './file-list.html',
  styleUrl: './file-list.scss'
})
export class FileListComponent {
  @Input() items: FileSystemItem[] = [];
  @Input() showDeleteButton: boolean = false;
  @Output() itemClick = new EventEmitter<FileSystemItem>();
  @Output() downloadClick = new EventEmitter<FileSystemItem>();
  @Output() deleteClick = new EventEmitter<FileSystemItem>();

  getIconClass(item: FileSystemItem): string {
    if (item.type === 'FOLDER' || item.type === 'DIR') {
      return 'bi-folder-fill folder-icon';
    }

    const extension = item.name.split('.').pop()?.toLowerCase() || item.type.toLowerCase();

    switch (extension) {
      case 'pdf': return 'bi-file-earmark-pdf-fill pdf-icon';
      case 'doc':
      case 'docx': return 'bi-file-earmark-word-fill word-icon';
      case 'xls':
      case 'xlsx': return 'bi-file-earmark-excel-fill excel-icon';
      case 'png':
      case 'jpg':
      case 'jpeg': return 'bi-file-earmark-image-fill image-icon';
      case 'zip':
      case 'rar': return 'bi-file-earmark-zip-fill zip-icon';
      case 'txt': return 'bi-file-earmark-text-fill text-icon';
      default: return 'bi-file-earmark-fill default-icon';
    }
  }

  onItemClicked(item: FileSystemItem) {
    this.itemClick.emit(item);
  }

  onDownloadClick(event: Event, item: FileSystemItem) {
    event.stopPropagation();
    this.downloadClick.emit(item);
  }

  onDeleteClick(event: Event, item: FileSystemItem) {
    event.stopPropagation();
    this.deleteClick.emit(item);
  }

  formatFileSize(bytes?: number): string {
    if (!bytes || bytes === 0) return '-';

    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  }
}
