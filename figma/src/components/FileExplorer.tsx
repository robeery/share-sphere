import { FileItem } from '../App';
import { Folder, FileText, Trash2, Share2, Download } from 'lucide-react';
import { Button } from './ui/button';

interface FileExplorerProps {
  files: FileItem[];
  userRole: 'admin' | 'utilizator' | 'viewer';
  onDelete: (id: string) => void;
}

export function FileExplorer({ files, userRole, onDelete }: FileExplorerProps) {
  const canDelete = userRole === 'admin' || userRole === 'utilizator';

  return (
    <div className="flex-1 overflow-auto p-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {files.map((file) => (
          <div
            key={file.id}
            className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow group"
          >
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0">
                {file.type === 'folder' ? (
                  <Folder className="w-10 h-10 text-blue-500" />
                ) : (
                  <FileText className="w-10 h-10 text-gray-500" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-sm text-gray-900 truncate">{file.name}</h3>
                <p className="text-xs text-gray-500 mt-1">
                  {file.size && `${file.size} • `}
                  {file.modifiedDate}
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-1 mt-4 opacity-0 group-hover:opacity-100 transition-opacity">
              <Button variant="ghost" size="sm" className="flex-1">
                <Share2 className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="sm" className="flex-1">
                <Download className="w-4 h-4" />
              </Button>
              {canDelete && (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="flex-1 text-red-600 hover:text-red-700 hover:bg-red-50"
                  onClick={() => onDelete(file.id)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>

      {files.length === 0 && (
        <div className="text-center py-12">
          <Folder className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No files or folders yet</p>
          {userRole !== 'viewer' && (
            <p className="text-sm text-gray-400 mt-2">Upload your first file to get started</p>
          )}
        </div>
      )}
    </div>
  );
}
