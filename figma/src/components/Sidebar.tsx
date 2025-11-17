import { User } from 'lucide-react';
import { Group } from '../App';
import { Button } from './ui/button';
import { Plus, ChevronDown, ChevronRight } from 'lucide-react';
import { FileTree, TreeNode } from './FileTree';
import { useState } from 'react';

interface SidebarProps {
  groups: Group[];
  selectedGroup: Group | null;
  onSelectGroup: (group: Group) => void;
}

export function Sidebar({ groups, selectedGroup, onSelectGroup }: SidebarProps) {
  // Mock file tree structure
  const fileTreeData: TreeNode[] = [
    {
      id: 'root-1',
      name: 'Documents',
      type: 'folder',
      children: [
        {
          id: 'doc-1',
          name: 'Reports',
          type: 'folder',
          children: [
            { id: 'file-1', name: 'Q1-Report.pdf', type: 'file' },
            { id: 'file-2', name: 'Q2-Report.pdf', type: 'file' }
          ]
        },
        { id: 'file-3', name: 'Meeting-Notes.docx', type: 'file' }
      ]
    },
    {
      id: 'root-2',
      name: 'Photos',
      type: 'folder',
      children: [
        { id: 'file-4', name: 'vacation.jpg', type: 'file' },
        { id: 'file-5', name: 'family.jpg', type: 'file' }
      ]
    },
    {
      id: 'root-3',
      name: 'Projects',
      type: 'folder',
      children: []
    }
  ];

  const [isSpheresExpanded, setIsSpheresExpanded] = useState(true);
  const [isExplorerExpanded, setIsExplorerExpanded] = useState(true);

  return (
    <div className="w-64 bg-white border-r border-gray-200 flex flex-col">
      {/* User Profile */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex flex-col items-center gap-3">
          <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center border-2 border-blue-500">
            <User className="w-8 h-8 text-blue-600" />
          </div>
          <span className="text-sm text-gray-600">Name_Profil</span>
        </div>
      </div>

      {/* Scrollable Container for both sections */}
      <div className="flex-1 overflow-auto p-4">
        {/* Groups List */}
        <div className="mb-6">
          <button
            onClick={() => setIsSpheresExpanded(!isSpheresExpanded)}
            className="w-full flex items-center gap-2 px-4 py-2 hover:bg-gray-50 rounded"
          >
            {isSpheresExpanded ? (
              <ChevronDown className="w-4 h-4 text-gray-500" />
            ) : (
              <ChevronRight className="w-4 h-4 text-gray-500" />
            )}
            <h2 className="text-sm text-gray-500 uppercase tracking-wide">My Spheres</h2>
          </button>
          {isSpheresExpanded && (
            <>
              <ul className="space-y-1 mt-2">
                {groups.map((group) => (
                  <li key={group.id}>
                    <button
                      onClick={() => onSelectGroup(group)}
                      className={`w-full text-left px-4 py-2.5 rounded-lg transition-colors ${
                        selectedGroup?.id === group.id
                          ? 'bg-blue-50 text-blue-700'
                          : 'text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      {group.name}
                    </button>
                  </li>
                ))}
              </ul>
              <Button 
                variant="outline" 
                className="w-full mt-3 gap-2 text-gray-600 hover:text-gray-900"
              >
                <Plus className="w-4 h-4" />
                Create New Sphere
              </Button>
            </>
          )}
        </div>

        {/* File Explorer */}
        <div>
          <button
            onClick={() => setIsExplorerExpanded(!isExplorerExpanded)}
            className="w-full flex items-center gap-2 px-2 py-2 hover:bg-gray-50 rounded"
          >
            {isExplorerExpanded ? (
              <ChevronDown className="w-4 h-4 text-gray-500" />
            ) : (
              <ChevronRight className="w-4 h-4 text-gray-500" />
            )}
            <h2 className="text-sm text-gray-500 uppercase tracking-wide">Explorer</h2>
          </button>
          {isExplorerExpanded && (
            <>
              {selectedGroup ? (
                <>
                  <div className="px-2 pb-2 text-xs text-gray-600">{selectedGroup.name}</div>
                  <div className="mt-2">
                    <FileTree nodes={fileTreeData} />
                  </div>
                </>
              ) : (
                <div className="px-2 py-4 text-xs text-gray-500 italic text-center">
                  Open a sphere to access file explorer
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}