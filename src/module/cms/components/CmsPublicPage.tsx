'use client';

import axios from 'axios';
import { useEffect, useMemo, useState } from 'react';

import { baseUrlApi, endpoints } from '@/api/endpoints/endpoints';
import { TCmsModel } from '@/api/hooks/cms/schema';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

interface CmsPublicPageProps {
  fallbackTitle: string;
  slug: string;
}

const publicCmsClient = axios.create({
  baseURL: baseUrlApi,
});

const CmsPublicPage = ({ fallbackTitle, slug }: CmsPublicPageProps) => {
  const [resolvedCms, setResolvedCms] = useState<TCmsModel['IDetail'] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const fetchCms = async () => {
      try {
        setHasError(false);
        const response = await publicCmsClient.get<TCmsModel['IGetBySlugResponse']>(
          endpoints.cms.bySlug(slug),
        );

        if (isMounted) {
          setResolvedCms(response.data?.data ?? null);
        }
      } catch {
        if (isMounted) {
          setResolvedCms(null);
          setHasError(true);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchCms();

    return () => {
      isMounted = false;
    };
  }, [slug]);

  const content = useMemo(() => {
    return resolvedCms?.description ?? '';
  }, [resolvedCms?.description]);

  const pageTitle = resolvedCms?.title || fallbackTitle;

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-4xl p-6">
        <Card>
          <CardContent className="space-y-4 pt-6">
            <Skeleton className="h-8 w-56" />
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-5 w-5/6" />
            <Skeleton className="h-5 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (hasError || !resolvedCms) {
    return (
      <main className="mx-auto w-full max-w-4xl p-6">
        <Card>
          <CardContent className="space-y-4 pt-6">
            <h1 className="text-3xl font-semibold tracking-tight">{fallbackTitle}</h1>
            <p className="text-destructive text-sm">Unable to load CMS content.</p>
          </CardContent>
        </Card>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-4xl p-6">
      <Card>
        <CardContent className="pt-6">
          <div className="mb-6">
            <h1 className="text-3xl font-semibold tracking-tight">{pageTitle}</h1>
            {resolvedCms.shortDescription ? (
              <p className="text-muted-foreground mt-2 text-sm">{resolvedCms.shortDescription}</p>
            ) : null}
          </div>

          <article
            className="text-foreground space-y-4 overflow-x-auto text-sm leading-7 [&_.tableWrapper]:my-4 [&_.tableWrapper]:overflow-x-auto [&_a]:text-green-600 [&_a]:underline [&_a]:underline-offset-4 [&_h1]:mb-4 [&_h1]:text-3xl [&_h1]:font-semibold [&_h2]:mb-4 [&_h2]:text-2xl [&_h2]:font-semibold [&_h3]:mb-3 [&_h3]:text-xl [&_h3]:font-semibold [&_h4]:mb-3 [&_h4]:text-lg [&_h4]:font-semibold [&_h5]:mb-2 [&_h5]:text-base [&_h5]:font-semibold [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:mb-4 [&_table]:w-full [&_table]:border-collapse [&_td]:border [&_td]:border-border [&_td]:px-3 [&_td]:py-2 [&_th]:border [&_th]:border-border [&_th]:bg-muted/60 [&_th]:px-3 [&_th]:py-2 [&_ul]:list-disc [&_ul]:pl-6"
            dangerouslySetInnerHTML={{ __html: content }}
          />
        </CardContent>
      </Card>
    </main>
  );
};

export default CmsPublicPage;