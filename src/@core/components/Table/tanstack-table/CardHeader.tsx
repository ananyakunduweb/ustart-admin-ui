'use client';

import { Icon } from '@iconify-icon/react';
import { useRouter } from 'next/navigation';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface ICardHeaderProps {
  title: string;
  children?: React.ReactNode;
  addButtonLabel?: string;
  addButtonUrl?: string;
  addButtonClassName?: string;
  button?: boolean;
  backButton?: boolean;
  backHref?: string;

  icon?: string;
}

export function PageCardHeader({
  title,
  children,
  addButtonLabel = 'Add Item',
  addButtonUrl,
  addButtonClassName,
  button,
  backButton = false,
  backHref,
  icon = 'tabler:plus',
}: ICardHeaderProps) {
  const router = useRouter();

  const onBack = () => {
    if (backHref) {
      router.push(backHref);
      return;
    }

    router.back();
  };

  return (
    <div className="bg-transparent">
      <div className="flex flex-row items-center justify-between py-2">
        <div className="flex items-center gap-2">
          {backButton && (
            <Button
              variant="outline"
              className="flex items-center justify-center"
              size="icon"
              onClick={onBack}
            >
              <Icon icon="mdi:arrow-left" />
            </Button>
          )}
          <div className="text-xl font-semibold">{title}</div>
        </div>

        {(button ?? Boolean(addButtonUrl)) && addButtonUrl ? (
          <Button
            variant="default"
            size="sm"
            className={cn(
              'dark:border-green-600 dark:bg-green-600 dark:text-white dark:hover:bg-green-700 dark:hover:text-white',
              addButtonClassName,
            )}
            onClick={() => router.push(addButtonUrl)}
          >
            <Icon icon={icon} className="mr-2 h-4 w-4" />
            <span className="hidden md:inline">{addButtonLabel}</span>
          </Button>
        ) : null}
        {children}
      </div>
    </div>
  );
}
