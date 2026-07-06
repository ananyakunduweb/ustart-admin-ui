'use client';

import { useState } from 'react';

import ChangePassword from '../components/ChangePassword';
import MyProfile from '../components/MyProfile';

import { PageCardHeader } from '@/@core/components/Table/tanstack-table/CardHeader';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

const menuItems = [
  { id: 'profile', label: 'Profile' },
  { id: 'passwords', label: 'Passwords' },
] as const;

const componentMap = {
  profile: MyProfile,
  passwords: ChangePassword,
};

export default function ProfileSettingsPage() {
  const [activeItem, setActiveItem] = useState<(typeof menuItems)[number]['id']>('profile');
  const ActiveComponent = componentMap[activeItem];

  return (
    <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
      <PageCardHeader title="Profile" backButton />

      <div className="flex flex-col gap-6 xl:flex-row">
        <div className="order-2 xl:order-1 xl:flex-1">
          <Card>
            <CardContent className="p-6">
              <ActiveComponent />
            </CardContent>
          </Card>
        </div>

        <div className="order-1 xl:order-2 xl:w-64">
          <Card>
            <CardContent className="p-0">
              <nav className="space-y-1 p-2">
                {menuItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveItem(item.id)}
                    className={cn(
                      'hover:bg-accent hover:text-accent-foreground w-full rounded-md px-4 py-3 text-left text-sm font-medium transition-colors',
                      activeItem === item.id
                        ? 'bg-accent text-accent-foreground'
                        : 'text-muted-foreground',
                    )}
                  >
                    {item.label}
                  </button>
                ))}
              </nav>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

