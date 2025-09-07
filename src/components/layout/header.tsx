'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Search,
  Bell,
  User,
  Settings,
  LogOut,
} from 'lucide-react';
import {
  Menu,
  MenuButton,
  MenuItem,
  MenuItems,
  Transition,
} from '@headlessui/react';

interface HeaderProps {
  onMenuClick?: () => void;
}

interface UserData {
  id: string;
  email: string;
  name: string;
  role: string;
}

interface OrganizationData {
  id: string;
  name: string;
  slug: string;
}

const Header: React.FC<HeaderProps> = ({ onMenuClick }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [user, setUser] = useState<UserData | null>(null);
  const [organization, setOrganization] = useState<OrganizationData | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Handle search logic here
    console.log('Search query:', searchQuery);
  };

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await fetch('/api/auth/me', {
          credentials: 'include',
        });

        if (response.ok) {
          const data = await response.json();
          if (data.success) {
            setUser(data.user);
            setOrganization(data.organization);
          }
        }
      } catch (error) {
        console.error('Error fetching user data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, []);

  const handleLogout = async () => {
    try {
      // Clear auth cookie by setting it to expire
      document.cookie = 'auth-token=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT;';
      
      // Redirect to login
      router.push('/auth/login');
    } catch (error) {
      console.error('Error during logout:', error);
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center px-4">
        {/* Mobile menu button */}
        <button
          onClick={onMenuClick}
          className="inline-flex items-center justify-center rounded-md p-2 text-muted-foreground hover:bg-accent hover:text-accent-foreground focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary md:hidden"
          aria-label="Open main menu"
        >
          <svg
            className="h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth="1.5"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
            />
          </svg>
        </button>

        {/* Logo */}
        <div className="flex items-center space-x-4">
          <div className="flex-shrink-0">
            <h1 className="text-xl font-bold text-foreground">DataQuality BI</h1>
          </div>
        </div>

        {/* Search Bar */}
        <div className="flex flex-1 items-center justify-center px-2 lg:ml-6 lg:justify-end">
          <div className="w-full max-w-lg lg:max-w-xs">
            <form onSubmit={handleSearchSubmit} className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                <Search
                  className="h-5 w-5 text-muted-foreground"
                  aria-hidden="true"
                />
              </div>
              <input
                className="block w-full rounded-md border border-input bg-background py-2 pl-10 pr-3 text-sm placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
                placeholder="Search..."
                type="search"
                name="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </form>
          </div>
        </div>

        <div className="ml-4 flex items-center space-x-4 md:ml-6">
          {/* Notifications */}
          <Menu as="div" className="relative">
            <MenuButton className="relative rounded-full bg-background p-1 text-muted-foreground hover:text-accent-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2">
              <span className="sr-only">View notifications</span>
              <Bell className="h-6 w-6" aria-hidden="true" />
              <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-destructive text-xs text-destructive-foreground flex items-center justify-center">
                3
              </span>
            </MenuButton>

            <Transition
              enter="transition ease-out duration-200"
              enterFrom="transform opacity-0 scale-95"
              enterTo="transform opacity-100 scale-100"
              leave="transition ease-in duration-75"
              leaveFrom="transform opacity-100 scale-100"
              leaveTo="transform opacity-0 scale-95"
            >
              <MenuItems className="absolute right-0 z-10 mt-2 w-80 origin-top-right rounded-md bg-popover py-1 shadow-lg ring-1 ring-border focus:outline-none">
                <div className="px-4 py-2 text-sm font-medium text-popover-foreground border-b border-border">
                  Notifications
                </div>
                <MenuItem>
                  {({ focus }) => (
                    <div
                      className={`${
                        focus ? 'bg-accent text-accent-foreground' : 'text-popover-foreground'
                      } block px-4 py-3 text-sm cursor-pointer`}
                    >
                      <div className="font-medium">New data quality alert</div>
                      <div className="text-muted-foreground text-xs">5 minutes ago</div>
                    </div>
                  )}
                </MenuItem>
                <MenuItem>
                  {({ focus }) => (
                    <div
                      className={`${
                        focus ? 'bg-accent text-accent-foreground' : 'text-popover-foreground'
                      } block px-4 py-3 text-sm cursor-pointer`}
                    >
                      <div className="font-medium">Pipeline completed</div>
                      <div className="text-muted-foreground text-xs">2 hours ago</div>
                    </div>
                  )}
                </MenuItem>
                <MenuItem>
                  {({ focus }) => (
                    <div
                      className={`${
                        focus ? 'bg-accent text-accent-foreground' : 'text-popover-foreground'
                      } block px-4 py-3 text-sm cursor-pointer`}
                    >
                      <div className="font-medium">System maintenance scheduled</div>
                      <div className="text-muted-foreground text-xs">1 day ago</div>
                    </div>
                  )}
                </MenuItem>
              </MenuItems>
            </Transition>
          </Menu>


          {/* User Menu */}
          <Menu as="div" className="relative">
            <MenuButton className="flex max-w-xs items-center rounded-full bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2">
              <span className="sr-only">Open user menu</span>
              <User className="h-8 w-8 text-muted-foreground hover:text-accent-foreground" />
            </MenuButton>

            <Transition
              enter="transition ease-out duration-200"
              enterFrom="transform opacity-0 scale-95"
              enterTo="transform opacity-100 scale-100"
              leave="transition ease-in duration-75"
              leaveFrom="transform opacity-100 scale-100"
              leaveTo="transform opacity-0 scale-95"
            >
              <MenuItems className="absolute right-0 z-10 mt-2 w-48 origin-top-right rounded-md bg-popover py-1 shadow-lg ring-1 ring-border focus:outline-none">
                <div className="px-4 py-2 text-sm border-b border-border">
                  <div className="font-medium text-popover-foreground">
                    {loading ? 'Cargando...' : user?.name || 'Usuario'}
                  </div>
                  <div className="text-muted-foreground text-xs">
                    {loading ? '' : user?.email || ''}
                  </div>
                  {organization && (
                    <div className="text-muted-foreground text-xs mt-1">
                      {organization.name}
                    </div>
                  )}
                </div>
                
                <MenuItem>
                  {({ focus }) => (
                    <a
                      href="#"
                      className={`${
                        focus ? 'bg-accent text-accent-foreground' : 'text-popover-foreground'
                      } group flex items-center px-4 py-2 text-sm`}
                    >
                      <User className="mr-3 h-5 w-5" aria-hidden="true" />
                      Your Profile
                    </a>
                  )}
                </MenuItem>

                <MenuItem>
                  {({ focus }) => (
                    <a
                      href="#"
                      className={`${
                        focus ? 'bg-accent text-accent-foreground' : 'text-popover-foreground'
                      } group flex items-center px-4 py-2 text-sm`}
                    >
                      <Settings className="mr-3 h-5 w-5" aria-hidden="true" />
                      Settings
                    </a>
                  )}
                </MenuItem>

                <MenuItem>
                  {({ focus }) => (
                    <button
                      onClick={handleLogout}
                      className={`${
                        focus ? 'bg-accent text-accent-foreground' : 'text-popover-foreground'
                      } group flex items-center px-4 py-2 text-sm w-full text-left`}
                    >
                      <LogOut className="mr-3 h-5 w-5" aria-hidden="true" />
                      Cerrar sesión
                    </button>
                  )}
                </MenuItem>
              </MenuItems>
            </Transition>
          </Menu>
        </div>
      </div>
    </header>
  );
};

export { Header };