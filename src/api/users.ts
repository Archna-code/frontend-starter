import { User, Role } from '../types';

// Mock initial users for local storage
const INITIAL_USERS: User[] = [
  { id: '83164916-68c7-466f-a775-59eaa6f7f283', email: 'admin@example.com', name: 'Admin User', role: 'Admin' },
  { id: '2', email: 'accountant@example.com', name: 'Accountant User', role: 'Accountant' },
  { id: '3', email: 'viewer@example.com', name: 'Viewer User', role: 'Viewer' }
];

const sleep = (ms: number) => new Promise(resolve => { setTimeout(resolve, ms); });

const getStoredUsers = (): User[] => {
  const stored = localStorage.getItem('mock_users');
  if (stored) {
    return JSON.parse(stored);
  }
  localStorage.setItem('mock_users', JSON.stringify(INITIAL_USERS));
  return INITIAL_USERS;
};

export const getUsers = async (): Promise<User[]> => {
  await sleep(500); // Simulate network delay
  return getStoredUsers();
};

export const updateUserRole = async (id: string, role: Role): Promise<User> => {
  await sleep(500); // Simulate network delay
  const users = getStoredUsers();
  const index = users.findIndex(u => u.id === id);
  
  if (index === -1) {
    throw new Error('User not found');
  }
  
  users[index].role = role;
  localStorage.setItem('mock_users', JSON.stringify(users));
  
  return users[index];
};
