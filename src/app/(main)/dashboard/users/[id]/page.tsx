import UserViewPage from '@/module/users/pages/view';

type PageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function Page({ params }: PageProps) {
  const { id } = await params;

  return <UserViewPage userId={id} />;
}

