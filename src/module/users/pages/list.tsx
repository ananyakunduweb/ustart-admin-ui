'use client';

import { Icon } from '@iconify-icon/react';
import { CellContext, ColumnDef } from '@tanstack/react-table';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';

import { PageCardHeader } from '@/@core/components/Table/tanstack-table/CardHeader';
import { TableHeader } from '@/@core/components/Table/tanstack-table/TableHeader';
import { TanstackTable } from '@/@core/components/Table/tanstack-table/TanstackTable';
import { userService } from '@/api/hooks/user/hook';
import { TUserModel } from '@/api/hooks/user/schema';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import useTableFilters from '@/hooks/useTableFilter';
import { ROUTES } from '@/navigation/sidebar/routes';

const UserList = () => {
  const router = useRouter();

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [currentStatus, setCurrentStatus] = useState<string | null>(null);

  const {
    handleChangePage,
    handleChangeRowsPerPage,
    handleSearch,
    handleFilterChange,
    payload,
    search,
    status,
  } = useTableFilters({ extraPayload: {} });

  const { data, isLoading } = userService.useFontEndGetAllusers(payload);

  const { mutateAsync: changeStatus, isPending: isStatusChanging } =
    userService.useFrontEndUserStatusChange();
  const { mutateAsync: deleteUser, isPending: isDeleting } = userService.useFrontEndUserDelete();

  const users = data?.data.docs ?? [];

  const handleView = (id: string) => {
    router.push(ROUTES.users.view(id));
  };

  const handleEdit = (id: string) => {
    router.push(ROUTES.users.edit(id));
  };

  const handleDelete = (id: string) => {
    setSelectedId(id);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!selectedId) return;

    const response = await deleteUser(selectedId);
    toast.success(response.message);
    setDeleteDialogOpen(false);
    setSelectedId(null);
  };

  const handleStatusToggle = (id: string, statusValue: string) => {
    setSelectedId(id);
    setCurrentStatus(statusValue === 'Active' ? 'Inactive' : 'Active');
    setStatusDialogOpen(true);
  };

  const handleConfirmStatusChange = async () => {
    if (!selectedId || !currentStatus) return;

    const response = await changeStatus({ id: selectedId, status: currentStatus });
    toast.success(response.message);
    setStatusDialogOpen(false);
    setSelectedId(null);
    setCurrentStatus(null);
  };

  const columns: ColumnDef<TUserModel['IDoc']>[] = [
    {
      header: 'Name',
      accessorKey: 'fullName',
      meta: {
        headerClassName: 'min-w-[260px]',
        cellClassName: 'min-w-[260px]',
      },
      cell: ({ row }) => {
        const fullName = row.original.fullName ?? '';

        return (
          <span title={fullName.length > 50 ? fullName : ''}>
            {fullName.length > 50 ? `${fullName.slice(0, 50)}...` : fullName}
          </span>
        );
      },
    },
    {
      header: 'Email',
      accessorKey: 'email',
      meta: {
        headerClassName: 'min-w-[260px]',
        cellClassName: 'min-w-[260px]',
      },
      cell: ({ row }) => {
        const email = row.original.email ?? '';

        return (
          <span title={email.length > 40 ? email : ''}>
            {email.length > 40 ? `${email.slice(0, 40)}...` : email}
          </span>
        );
      },
    },
    {
      header: 'Status',
      cell: ({ row }: CellContext<TUserModel['IDoc'], unknown>) => {
        const isActive = row.original.status?.toLowerCase() === 'active';

        return (
          <Switch
            checked={isActive}
            disabled={isStatusChanging}
            onCheckedChange={() => handleStatusToggle(row.original._id, row.original.status)}
          />
        );
      },
    },
    {
      header: 'Actions',
      cell: ({ row }) => {
        const id = row.original._id;

        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon">
                <Icon icon="tabler:dots-vertical" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => handleView(id)}>
                <Icon icon="tabler:eye" className="mr-2" />
                View
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleEdit(id)}>
                <Icon icon="tabler:edit" className="mr-2" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleDelete(id)} className="text-red-600">
                <Icon icon="tabler:trash" className="mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];

  return (
    <div className="space-y-4 p-4">
      <PageCardHeader title="Users" />

      <Card>
        <TableHeader
          searchValue={search}
          onSearchChange={handleSearch}
          status={status}
          placeholder="Search users..."
          onStatusChange={(val) => handleFilterChange('status', val)}
        />

        <Separator />

        <TanstackTable
          data={users}
          columns={columns}
          page={payload.page}
          pageSize={payload.limit}
          total={data?.data.meta?.totalDocs ?? 0}
          onPageChange={handleChangePage}
          onPageSizeChange={handleChangeRowsPerPage}
          isLoading={isLoading}
        />
      </Card>

      <AlertDialog
        open={statusDialogOpen}
        onOpenChange={(open) => {
          setStatusDialogOpen(open);

          if (!open) {
            setSelectedId(null);
            setCurrentStatus(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogTitle>Change user status</AlertDialogTitle>
          <p>
            Are you sure you want to change the status to <strong>{currentStatus}</strong>?
          </p>
          <AlertDialogFooter>
            <Button variant="ghost" onClick={() => setStatusDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleConfirmStatusChange}
              className="dark:border-green-600 dark:bg-green-600 dark:text-white dark:hover:bg-green-700 dark:hover:text-white"
              disabled={isStatusChanging}
            >
              {isStatusChanging ? 'Updating...' : 'Confirm'}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={deleteDialogOpen}
        onOpenChange={(open) => {
          setDeleteDialogOpen(open);

          if (!open) {
            setSelectedId(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogTitle>Confirm delete</AlertDialogTitle>
          <p className="text-muted-foreground mt-2 text-sm">Are you sure to delete this user?</p>
          <AlertDialogFooter>
            <Button
              variant="ghost"
              onClick={() => setDeleteDialogOpen(false)}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleConfirmDelete} disabled={isDeleting}>
              {isDeleting ? 'Deleting...' : 'Delete'}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default UserList;

