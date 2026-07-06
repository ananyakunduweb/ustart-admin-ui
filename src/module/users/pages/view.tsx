'use client';

import { format } from 'date-fns';

import { PageCardHeader } from '@/@core/components/Table/tanstack-table/CardHeader';
import { useGetUser } from '@/api/hooks/user/hook';
import { TUserModel } from '@/api/hooks/user/schema';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { MediaImage } from '@/components/ui/media-image';
import { resolveMediaUrl } from '@/lib/media';

type UserViewPageProps = {
  userId: string;
};

const formatDate = (value?: string) => {
  if (!value) {
    return '-';
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return '-';
  }

  return format(date, 'dd MMM yyyy');
};

const getRoleLabel = (role?: TUserModel['IAdminResponseBody']['role']) => {
  if (typeof role === 'string') {
    return role;
  }

  return role?.roleDisplayName || role?.role || '-';
};

const getInitials = (fullName?: string) => {
  return (
    fullName
      ?.split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('') || 'AU'
  );
};

export default function UserViewPage({ userId }: UserViewPageProps) {
  const { data, isLoading } = useGetUser(userId);
  const user = data?.data;
  const imageUrl = resolveMediaUrl(user?.profileImage, { folder: 'users' });

  return (
    <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
      <PageCardHeader title="View User" backButton />

      <Card className="mx-auto w-full max-w-4xl">
        <CardHeader>
          <CardTitle>User Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {isLoading ? (
            <div className="text-muted-foreground">Loading user details...</div>
          ) : user ? (
            <>
              <div className="flex flex-col gap-4 rounded-xl border p-4 sm:flex-row sm:items-center">
                <Avatar className="h-16 w-16">
                  {imageUrl ? (
                    <div className="relative h-full w-full">
                      <MediaImage src={imageUrl} alt={user.fullName} />
                    </div>
                  ) : (
                    <AvatarFallback className="text-base font-semibold">
                      {getInitials(user.fullName)}
                    </AvatarFallback>
                  )}
                </Avatar>

                <div className="space-y-1">
                  <p className="text-lg font-semibold">{user.fullName}</p>
                  <p className="text-muted-foreground text-sm">{user.email}</p>
                  <Badge
                    variant={user.status?.toLowerCase() === 'active' ? 'default' : 'secondary'}
                  >
                    {user.status}
                  </Badge>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <DetailItem label="Full Name" value={user.fullName} />
                <DetailItem label="Email" value={user.email} />
                <DetailItem label="Username" value={user.userName} />
                <DetailItem label="Role" value={getRoleLabel(user.role)} />
                <DetailItem label="Status" value={user.status} />
                <DetailItem label="Created At" value={formatDate(user.createdAt)} />
              </div>
            </>
          ) : (
            <div className="text-muted-foreground">User not found.</div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function DetailItem({ label, value }: { label: string; value?: string }) {
  return (
    <div className="rounded-xl border p-4">
      <p className="text-muted-foreground text-xs">{label}</p>
      <p className="mt-2 font-medium">{value || '-'}</p>
    </div>
  );
}

