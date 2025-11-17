import { useState } from 'react';
import { Folder, File, ChevronRight, ChevronDown } from 'lucide-react';

export interface TreeNode {
  id: string;
  name: string;
  type: 'file' | 'folder';
  children?: TreeNode[];
}

interface FileTreeProps {
  nodes: TreeNode[];
  level?: number;
}

function TreeItem({ node, level = 0 }: { node: TreeNode; level?: number }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const hasChildren = node.children && node.children.length > 0;

  return (
    <div>
      <button
        onClick={() => hasChildren && setIsExpanded(!isExpanded)}
        className="w-full flex items-center gap-1 px-2 py-1 hover:bg-gray-100 rounded text-sm text-gray-700"
        style={{ paddingLeft: `${level * 12 + 8}px` }}
      >
        {node.type === 'folder' && hasChildren && (
          <span className="flex-shrink-0">
            {isExpanded ? (
              <ChevronDown className="w-3 h-3" />
            ) : (
              <ChevronRight className="w-3 h-3" />
            )}
          </span>
        )}
        {node.type === 'folder' && !hasChildren && (
          <span className="w-3" />
        )}
        {node.type === 'folder' ? (
          <Folder className="w-4 h-4 text-blue-500 flex-shrink-0" />
        ) : (
          <File className="w-4 h-4 text-gray-500 flex-shrink-0 ml-3" />
        )}
        <span className="truncate">{node.name}</span>
      </button>
      
      {isExpanded && hasChildren && (
        <div>
          {node.children!.map((child) => (
            <TreeItem key={child.id} node={child} level={level + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

export function FileTree({ nodes, level = 0 }: FileTreeProps) {
  return (
    <div className="text-sm">
      {nodes.map((node) => (
        <TreeItem key={node.id} node={node} level={level} />
      ))}
    </div>
  );
}
