import { Search, Upload, History, Settings, Info, Users } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "./ui/popover";

interface HeaderProps {
  groupName: string;
  userRole: 'admin' | 'utilizator' | 'viewer';
  onUpload: () => void;
}

export function Header({ groupName, userRole, onUpload }: HeaderProps) {
  return (
    <div className="bg-white border-b border-gray-200">
      <div className="px-6 py-4">
        {/* Top Row - Group Name and Icons */}
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-gray-900">{groupName} Sphere</h1>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="rounded-full">
              <Upload className="w-5 h-5" />
            </Button>
            <Button variant="ghost" size="icon" className="rounded-full">
              <Users className="w-5 h-5" />
            </Button>
            <Button variant="ghost" size="icon" className="rounded-full">
              <Settings className="w-5 h-5" />
            </Button>
            <Button variant="ghost" size="icon" className="rounded-full">
              <History className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* Bottom Row - Search and Upload */}
        <div className="flex items-center gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input 
              placeholder="Search files and folders..."
              className="pl-10"
            />
          </div>
          <Button 
            onClick={onUpload}
            disabled={userRole === 'viewer'}
            className="gap-2"
          >
            <Upload className="w-4 h-4" />
            Upload
          </Button>
        </div>
      </div>
    </div>
  );
}