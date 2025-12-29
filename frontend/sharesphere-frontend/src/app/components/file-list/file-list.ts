import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';

export interface FileSystemItem {
  id: number;
  name: string;
  type: string;
  size?: string;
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
  @Output() itemClick = new EventEmitter<FileSystemItem>();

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
}