import React, { createContext, useContext, useState, ReactNode } from 'react';
import { UserRole, mockClient, mockFreelancer, User } from '@/lib/mockData';

interface UserContextType {
  currentRole: UserRole;
  currentUser: User;
  switchRole: () => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
  const [currentRole, setCurrentRole] = useState<UserRole>('client');

  const switchRole = () => {
    setCurrentRole(prev => prev === 'client' ? 'freelancer' : 'client');
  };

  const currentUser = currentRole === 'client' ? mockClient : mockFreelancer;

  return (
    <UserContext.Provider value={{ currentRole, currentUser, switchRole }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}
