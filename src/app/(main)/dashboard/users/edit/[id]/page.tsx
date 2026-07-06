import UserAddEditForm from '@/module/users/components/user-add-edit-form';

type PageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function Page({ params }: PageProps) {
  const { id } = await params;

  return <UserAddEditForm mode="edit" userId={id} />;
}

