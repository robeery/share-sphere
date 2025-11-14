import { Button } from './ui/button';
import { Plus, FolderOpen } from 'lucide-react';

interface WelcomePageProps {
  onCreateSphere: () => void;
  onOpenSphere: () => void;
}

export function WelcomePage({ onCreateSphere, onOpenSphere }: WelcomePageProps) {
  return (
    <div className="flex-1 flex items-center justify-center bg-gray-50">
      <div className="flex flex-col items-center gap-6">
        <h2 className="text-2xl text-gray-700 mb-4">Welcome to SharedSphere</h2>
        <div className="flex gap-6">
          <Button
            onClick={onCreateSphere}
            className="h-32 w-48 flex flex-col gap-3 text-lg"
            size="lg"
          >
            <Plus className="w-10 h-10" />
            Create Sphere
          </Button>
          <Button
            onClick={onOpenSphere}
            className="h-32 w-48 flex flex-col gap-3 text-lg"
            size="lg"
            variant="outline"
          >
            <FolderOpen className="w-10 h-10" />
            Open Sphere
          </Button>
        </div>
      </div>
    </div>
  );
}
