import { useState } from 'react';
import { Search, Users } from 'lucide-react';
import { Button } from './ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import { Input } from './ui/input';
import { Avatar, AvatarFallback } from './ui/avatar';

interface User {
  id: string;
  name: string;
  email: string;
  initials: string;
}

const mockUsers: User[] = [
  { id: '1', name: 'John Doe', email: 'john.doe@email.com', initials: 'JD' },
  { id: '2', name: 'Maria Silva', email: 'maria.silva@email.com', initials: 'MS' },
  { id: '3', name: 'Alex Johnson', email: 'alex.j@email.com', initials: 'AJ' },
  { id: '4', name: 'Sarah Connor', email: 'sarah.c@email.com', initials: 'SC' },
  { id: '5', name: 'David Martinez', email: 'david.m@email.com', initials: 'DM' },
];

export function SearchPeopleButton() {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredUsers = mockUsers.filter(
    (user) =>
      user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAddUser = (user: User) => {
    alert(`Added ${user.name} to sphere`);
    // In a real app, this would add the user to the current sphere
  };

  return (
    <>
      <Button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-lg hover:shadow-xl transition-shadow p-0"
        size="icon"
      >
        <div className="relative">
          <Users className="w-6 h-6" />
          <Search className="w-4 h-4 absolute -bottom-1 -right-1 bg-primary rounded-full" />
        </div>
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Search People</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search by name or email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <div className="space-y-2 max-h-[400px] overflow-y-auto">
              {filteredUsers.length === 0 ? (
                <p className="text-center text-gray-500 py-8">No users found</p>
              ) : (
                filteredUsers.map((user) => (
                  <div
                    key={user.id}
                    className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 border border-gray-200"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <AvatarFallback className="bg-blue-100 text-blue-700">
                          {user.initials}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm">{user.name}</p>
                        <p className="text-xs text-gray-500">{user.email}</p>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      onClick={() => handleAddUser(user)}
                    >
                      Add
                    </Button>
                  </div>
                ))
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
