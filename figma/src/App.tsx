import { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { FileExplorer } from './components/FileExplorer';
import { Header } from './components/Header';
import { SearchPeopleButton } from './components/SearchPeopleButton';
import { WelcomePage } from './components/WelcomePage';

export interface FileItem {
  id: string;
  name: string;
  type: 'file' | 'folder';
  size?: string;
  modifiedDate: string;
  sharedWith?: string[];
}

export interface Group {
  id: string;
  name: string;
  role: 'admin' | 'utilizator' | 'viewer';
}

function App() {
  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null);

  const [files, setFiles] = useState<FileItem[]>([
    {
      id: '1',
      name: 'Documents',
      type: 'folder',
      modifiedDate: '2025-11-10'
    },
    {
      id: '2',
      name: 'Photos',
      type: 'folder',
      modifiedDate: '2025-11-09'
    },
    {
      id: '3',
      name: 'Project_Plan.pdf',
      type: 'file',
      size: '2.4 MB',
      modifiedDate: '2025-11-12'
    }
  ]);

  const groups: Group[] = [
    { id: '1', name: 'Firma X', role: 'admin' },
    { id: '2', name: 'Familie', role: 'utilizator' },
    { id: '3', name: 'Proiect Scoala', role: 'viewer' }
  ];

  const handleUpload = () => {
    // Mock upload functionality
    const newFile: FileItem = {
      id: String(files.length + 1),
      name: `New_File_${files.length + 1}.pdf`,
      type: 'file',
      size: '1.2 MB',
      modifiedDate: new Date().toISOString().split('T')[0]
    };
    setFiles([...files, newFile]);
  };

  const handleDelete = (id: string) => {
    if (selectedGroup?.role === 'viewer') {
      alert('You only have read-only access');
      return;
    }
    setFiles(files.filter(f => f.id !== id));
  };

  const handleCreateSphere = () => {
    // Mock create sphere functionality
    alert('Create Sphere functionality');
  };

  const handleOpenSphere = () => {
    // Mock open sphere - just select the first available group
    if (groups.length > 0) {
      setSelectedGroup(groups[0]);
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar 
        groups={groups} 
        selectedGroup={selectedGroup}
        onSelectGroup={setSelectedGroup}
      />
      <div className="flex-1 flex flex-col">
        {selectedGroup ? (
          <>
            <Header 
              groupName={selectedGroup.name}
              userRole={selectedGroup.role}
              onUpload={handleUpload}
            />
            <FileExplorer 
              files={files}
              userRole={selectedGroup.role}
              onDelete={handleDelete}
            />
            <SearchPeopleButton />
          </>
        ) : (
          <WelcomePage 
            onCreateSphere={handleCreateSphere}
            onOpenSphere={handleOpenSphere}
          />
        )}
      </div>
    </div>
  );
}

export default App;