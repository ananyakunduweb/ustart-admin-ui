import CmsEditPage from '@/module/cms/pages/edit';

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default async function Page({ params }: PageProps) {
  const { slug } = await params;

  return <CmsEditPage slug={slug} />;
}

