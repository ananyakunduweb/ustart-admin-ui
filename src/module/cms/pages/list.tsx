'use client';

import { Icon } from '@iconify-icon/react';
import { ColumnDef } from '@tanstack/react-table';
import { useRouter } from 'next/navigation';

import { PageCardHeader } from '@/@core/components/Table/tanstack-table/CardHeader';
import { TableHeader } from '@/@core/components/Table/tanstack-table/TableHeader';
import { TanstackTable } from '@/@core/components/Table/tanstack-table/TanstackTable';
import { cmsService } from '@/api/hooks/cms/hooks';
import { TCmsModel } from '@/api/hooks/cms/schema';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Separator } from '@/components/ui/separator';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import useTableFilters from '@/hooks/useTableFilter';
import { ROUTES } from '@/navigation/sidebar/routes';

const truncate = (value: string, maxLength: number) => {
  if (value.length <= maxLength) {
    return value;
  }

  return `${value.slice(0, maxLength)}...`;
};

export default function CmsListPage() {
  const router = useRouter();
  const {
    handleChangePage,
    handleChangeRowsPerPage,
    handleSearch,
    handleFilterChange,
    payload,
    search,
    status,
  } = useTableFilters({ extraPayload: {} });
  const { data, isLoading } = cmsService.useGetCmsList(payload);

  const cmsPages = data?.data.docs ?? [];

  const columns: ColumnDef<TCmsModel['IListItem']>[] = [
    {
      header: 'Page Key',
      accessorKey: 'pageKey',
      meta: {
        headerClassName: 'w-[220px]',
        cellClassName: 'w-[220px] align-middle',
      },
      cell: ({ row }) => (
        <span className="block truncate font-medium" title={row.original.pageKey}>
          {row.original.pageKey}
        </span>
      ),
    },
    {
      header: 'Slug',
      accessorKey: 'slug',
      meta: {
        headerClassName: 'w-[240px]',
        cellClassName: 'w-[240px] align-middle',
      },
      cell: ({ row }) => (
        <span className="text-muted-foreground block truncate" title={row.original.slug}>
          {row.original.slug}
        </span>
      ),
    },
    {
      header: 'Title',
      accessorKey: 'title',
      meta: {
        headerClassName: 'w-[240px]',
        cellClassName: 'w-[240px] align-middle',
      },
      cell: ({ row }) => {
        const title = row.original.title ?? '';

        return (
          <span className="block truncate font-medium" title={title}>
            {truncate(title, 28)}
          </span>
        );
      },
    },
    {
      header: 'Description',
      accessorKey: 'shortDescription',
      meta: {
        headerClassName: 'min-w-[220px] w-full',
        cellClassName: 'min-w-[220px] w-full align-middle',
      },
      cell: ({ row }) => {
        const shortDescription = row.original.shortDescription ?? '';
        const preview = truncate(shortDescription, 48);

        if (!shortDescription) {
          return <span className="text-muted-foreground">-</span>;
        }

        return (
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="block cursor-default truncate">{preview}</span>
            </TooltipTrigger>
            <TooltipContent side="top" className="max-w-sm text-left leading-5">
              {shortDescription}
            </TooltipContent>
          </Tooltip>
        );
      },
    },
    {
      header: 'Status',
      meta: {
        headerClassName: 'w-[120px]',
        cellClassName: 'w-[120px] align-middle',
      },
      cell: ({ row }) => {
        const isActive = row.original.status?.toLowerCase() === 'active';

        return <Badge variant={isActive ? 'default' : 'secondary'}>{row.original.status}</Badge>;
      },
    },
    {
      header: 'Actions',
      meta: {
        headerClassName: 'w-[88px] text-right',
        cellClassName: 'w-[88px] text-right align-middle',
      },
      cell: ({ row }) => {
        const { slug } = row.original;

        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="ml-auto">
                <Icon icon="tabler:dots-vertical" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => router.push(ROUTES.adminCms.edit(slug))}>
                <Icon icon="tabler:edit" className="mr-2" />
                Edit
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];

  return (
    <div className="space-y-4 p-4">
      <PageCardHeader title="CMS Pages" />

      <Card>
        <TableHeader
          searchValue={search}
          onSearchChange={handleSearch}
          status={status}
          placeholder="Search by title or page key..."
          onStatusChange={(value) => handleFilterChange('status', value)}
        />

        <Separator />

        <TanstackTable
          data={cmsPages}
          columns={columns}
          page={payload.page}
          pageSize={payload.limit}
          total={data?.data.meta?.totalDocs ?? 0}
          onPageChange={handleChangePage}
          onPageSizeChange={handleChangeRowsPerPage}
          isLoading={isLoading}
        />
      </Card>
    </div>
  );
}

