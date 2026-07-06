'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState, type ChangeEvent, type RefObject } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import CmsRichTextEditor from '../components/CmsRichTextEditor';
import { CMS_EMPTY_MEDIA, CMS_EMPTY_SEO } from '../constants';
import { cmsFormSchema, TCmsFormValues } from '../zod/cms.zod';

import { PageCardHeader } from '@/@core/components/Table/tanstack-table/CardHeader';
import { cmsService } from '@/api/hooks/cms/hooks';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { MediaImage } from '@/components/ui/media-image';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { resolveMediaUrl } from '@/lib/media';

const defaultValues: TCmsFormValues = {
  slug: '',
  url: '',
  enableIndexing: true,
  pageKey: '',
  title: '',
  shortDescription: '',
  description: '',
  pageType: '',
  status: 'Active',
  media: {
    ...CMS_EMPTY_MEDIA,
  },
  seo: {
    ...CMS_EMPTY_SEO,
  },
};

type CmsEditPageProps = {
  slug: string;
};

type CmsMediaPreviewProps = {
  alt: string;
  label: string;
  value?: string;
};

const CmsMediaPreview = ({ alt, label, value }: CmsMediaPreviewProps) => {
  const previewUrl = resolveMediaUrl(value, { folder: 'cms' });

  if (!previewUrl) {
    return (
      <div className="bg-muted text-muted-foreground flex h-24 w-24 items-center justify-center rounded-md border text-center text-xs">
        No image
      </div>
    );
  }

  return (
    <div className="bg-muted relative h-24 w-24 overflow-hidden rounded-md border">
      <MediaImage src={previewUrl} alt={alt || label} />
    </div>
  );
};

type CmsImageUploadFieldProps = {
  accept?: string;
  alt: string;
  buttonLabel: string;
  helperText: string;
  inputRef: RefObject<HTMLInputElement | null>;
  label: string;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  previewUrl?: string;
  selectedFileName?: string | null;
};

const CmsImageUploadField = ({
  accept = 'image/png,image/jpeg,image/jpg,image/webp',
  alt,
  buttonLabel,
  helperText,
  inputRef,
  label,
  onChange,
  previewUrl,
  selectedFileName,
}: CmsImageUploadFieldProps) => {
  return (
    <div className="space-y-3">
      <p className="text-sm font-medium">{label}</p>

      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <CmsMediaPreview label={label} value={previewUrl} alt={alt} />

        <div>
          <Button type="button" variant="outline" onClick={() => inputRef.current?.click()}>
            {buttonLabel}
          </Button>
          <input ref={inputRef} type="file" hidden accept={accept} onChange={onChange} />

          <FormDescription className="mt-3">
            {selectedFileName
              ? `Selected file: ${selectedFileName}`
              : helperText}
          </FormDescription>
        </div>
      </div>
    </div>
  );
};

const toCmsFormValues = (data: NonNullable<ReturnType<typeof cmsService.useGetCmsBySlug>['data']>['data']) => {
  return {
    slug: data.slug,
    url: data.url || '',
    enableIndexing: data.enableIndexing ?? true,
    pageKey: data.pageKey,
    title: data.title,
    shortDescription: data.shortDescription,
    description: data.description,
    pageType: data.pageType,
    status: data.status === 'Inactive' ? 'Inactive' : 'Active',
    media: {
      ...CMS_EMPTY_MEDIA,
      ...data.media,
    },
    seo: {
      ...CMS_EMPTY_SEO,
      ...data.seo,
    },
  } satisfies TCmsFormValues;
};

const buildCmsImagePath = (fileName: string) => {
  const normalizedFileName = fileName.trim().replace(/\s+/g, '-');

  return `cms/${normalizedFileName}`;
};

const appendCmsFormData = (formData: FormData, prefix: string, value: Record<string, unknown>) => {
  Object.entries(value).forEach(([key, nestedValue]) => {
    const fieldName = `${prefix}[${key}]`;

    if (typeof nestedValue === 'boolean') {
      formData.append(fieldName, String(nestedValue));
      return;
    }

    if (nestedValue instanceof File) {
      formData.append(fieldName, nestedValue);
      return;
    }

    formData.append(fieldName, typeof nestedValue === 'string' ? nestedValue : String(nestedValue ?? ''));
  });
};

export default function CmsEditPage({ slug }: CmsEditPageProps) {
  const router = useRouter();
  const form = useForm<TCmsFormValues>({
    resolver: zodResolver(cmsFormSchema),
    defaultValues,
  });
  const bannerInputRef = useRef<HTMLInputElement | null>(null);
  const featuredInputRef = useRef<HTMLInputElement | null>(null);
  const ogInputRef = useRef<HTMLInputElement | null>(null);
  const [bannerImageFile, setBannerImageFile] = useState<File | null>(null);
  const [featuredImageFile, setFeaturedImageFile] = useState<File | null>(null);
  const [ogImageFile, setOgImageFile] = useState<File | null>(null);
  const { data, isLoading } = cmsService.useGetCmsBySlug(slug);
  const { mutate: updateCmsBySlug, isPending } = cmsService.useUpdateCmsBySlug();
  const bannerImage = form.watch('media.bannerImage');
  const bannerImageAlt = form.watch('media.bannerImageAlt');
  const featuredImage = form.watch('media.featuredImage');
  const featuredImageAlt = form.watch('media.featuredImageAlt');
  const ogImage = form.watch('seo.ogImage');
  const ogImageAlt = form.watch('seo.ogImageAlt');

  const bannerPreview = useMemo(() => {
    if (bannerImageFile) {
      return URL.createObjectURL(bannerImageFile);
    }

    return resolveMediaUrl(bannerImage, { folder: 'cms' });
  }, [bannerImage, bannerImageFile]);

  const featuredPreview = useMemo(() => {
    if (featuredImageFile) {
      return URL.createObjectURL(featuredImageFile);
    }

    return resolveMediaUrl(featuredImage, { folder: 'cms' });
  }, [featuredImage, featuredImageFile]);

  const ogPreview = useMemo(() => {
    if (ogImageFile) {
      return URL.createObjectURL(ogImageFile);
    }

    return resolveMediaUrl(ogImage, { folder: 'cms' });
  }, [ogImage, ogImageFile]);

  useEffect(() => {
    if (!data?.data) {
      return;
    }

    form.reset(toCmsFormValues(data.data));
    setBannerImageFile(null);
    setFeaturedImageFile(null);
    setOgImageFile(null);

    if (bannerInputRef.current) {
      bannerInputRef.current.value = '';
    }

    if (featuredInputRef.current) {
      featuredInputRef.current.value = '';
    }

    if (ogInputRef.current) {
      ogInputRef.current.value = '';
    }
  }, [data?.data, form]);

  useEffect(() => {
    return () => {
      if (bannerImageFile && bannerPreview.startsWith('blob:')) {
        URL.revokeObjectURL(bannerPreview);
      }
    };
  }, [bannerImageFile, bannerPreview]);

  useEffect(() => {
    return () => {
      if (featuredImageFile && featuredPreview.startsWith('blob:')) {
        URL.revokeObjectURL(featuredPreview);
      }
    };
  }, [featuredImageFile, featuredPreview]);

  useEffect(() => {
    return () => {
      if (ogImageFile && ogPreview.startsWith('blob:')) {
        URL.revokeObjectURL(ogPreview);
      }
    };
  }, [ogImageFile, ogPreview]);

  const handleImageChange =
    (setFile: (file: File | null) => void) => (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];

      if (!file) {
        return;
      }

      const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
      const maxSize = 4 * 1024 * 1024;

      if (!allowedTypes.includes(file.type)) {
        toast.error('Only PNG, JPG, JPEG, or WEBP images are allowed.');
        event.target.value = '';
        return;
      }

      if (file.size > maxSize) {
        toast.error('Image must be 4MB or smaller.');
        event.target.value = '';
        return;
      }

      setFile(file);
    };

  const onSubmit = (values: TCmsFormValues) => {
    const formData = new FormData();

    formData.append('pageKey', values.pageKey);
    formData.append('url', values.url);
    formData.append('enableIndexing', String(values.enableIndexing));
    formData.append('title', values.title);
    formData.append('shortDescription', values.shortDescription);
    formData.append('description', values.description);
    appendCmsFormData(formData, 'media', {
      ...values.media,
      bannerImage: bannerImageFile ?? values.media.bannerImage,
      featuredImage: featuredImageFile ?? values.media.featuredImage,
    } as Record<string, unknown>);
    appendCmsFormData(formData, 'seo', {
      ...values.seo,
      ogImage: ogImageFile ?? values.seo.ogImage,
    } as Record<string, unknown>);
    formData.append('status', values.status);

    updateCmsBySlug(
      {
        slug,
        data: formData,
      },
      {
        onSuccess: (response) => {
          form.reset(toCmsFormValues(response.data));
          setBannerImageFile(null);
          setFeaturedImageFile(null);
          setOgImageFile(null);

          if (bannerInputRef.current) {
            bannerInputRef.current.value = '';
          }

          if (featuredInputRef.current) {
            featuredInputRef.current.value = '';
          }

          if (ogInputRef.current) {
            ogInputRef.current.value = '';
          }

          toast.success(response.message || 'CMS page updated successfully.');
          router.back();
        },
      },
    );
  };

  if (isLoading) {
    return (
      <div className="space-y-4 p-4">
        <Skeleton className="h-10 w-48" />
        <Card>
          <CardContent className="space-y-4 pt-6">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-[360px] w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!data?.data) {
    return (
      <div className="space-y-4 p-4">
        <PageCardHeader title="Edit CMS Page" backButton />
        <Card>
          <CardContent className="pt-6">
            <p className="text-destructive text-sm">Unable to load this CMS page.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-4 p-4">
      <PageCardHeader title="Edit CMS Page" backButton />

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Page Details</CardTitle>
              <CardDescription>
                Manage the slug, URL, indexing, page key, title, short description, and status for
                this CMS page.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
              <FormField
                control={form.control}
                name="slug"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Slug</FormLabel>
                    <FormControl>
                      <Input {...field} disabled />
                    </FormControl>
                    <FormDescription>The slug is resolved from the API route.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="url"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>URL</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="https://quick-credit.com/privacy-policy" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="pageKey"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Page Key</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="pageType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Page Type</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="enableIndexing"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                    <div className="space-y-1">
                      <FormLabel>Enable Indexing</FormLabel>
                      <FormDescription>
                        Control whether this page should be indexing-enabled in CMS data.
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Active">Active</SelectItem>
                        <SelectItem value="Inactive">Inactive</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="shortDescription"
                render={({ field }) => (
                  <FormItem className="md:col-span-2">
                    <FormLabel>Short Description</FormLabel>
                    <FormControl>
                      <Textarea {...field} rows={4} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Page Content</CardTitle>
              <CardDescription>
                Use the rich text editor to update the main page description.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <CmsRichTextEditor value={field.value} onChange={field.onChange} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Media</CardTitle>
              <CardDescription>
                Update the images and alt text used by this CMS page.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
              <div className="space-y-4">
                <CmsImageUploadField
                  label="Banner Image"
                  previewUrl={bannerPreview}
                  alt={bannerImageAlt || 'Banner image preview'}
                  buttonLabel={bannerPreview ? 'Change Banner Image' : 'Upload Banner Image'}
                  helperText="Allowed PNG, JPG, JPEG, or WEBP. Keep the image within 4MB."
                  inputRef={bannerInputRef}
                  onChange={handleImageChange(setBannerImageFile)}
                  selectedFileName={bannerImageFile?.name ?? null}
                />
              </div>

              <FormField
                control={form.control}
                name="media.bannerImageAlt"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Banner Image Alt</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="space-y-4">
                <CmsImageUploadField
                  label="Featured Image"
                  previewUrl={featuredPreview}
                  alt={featuredImageAlt || 'Featured image preview'}
                  buttonLabel={featuredPreview ? 'Change Featured Image' : 'Upload Featured Image'}
                  helperText="Allowed PNG, JPG, JPEG, or WEBP. Keep the image within 4MB."
                  inputRef={featuredInputRef}
                  onChange={handleImageChange(setFeaturedImageFile)}
                  selectedFileName={featuredImageFile?.name ?? null}
                />
              </div>

              <FormField
                control={form.control}
                name="media.featuredImageAlt"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Featured Image Alt</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>SEO</CardTitle>
              <CardDescription>Manage the SEO fields returned by the slug API.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
              <FormField
                control={form.control}
                name="seo.h1Title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>H1 Title</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="seo.metaTitle"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Meta Title</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="seo.canonicalUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Canonical URL</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="seo.ogType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>OG Type</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="seo.ogTitle"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>OG Title</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="seo.ogUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>OG URL</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="seo.ogImage"
                render={() => (
                  <FormItem>
                    <CmsImageUploadField
                      label="OG Image"
                      previewUrl={ogPreview}
                      alt={ogImageAlt || 'OG image preview'}
                      buttonLabel={ogPreview ? 'Change OG Image' : 'Upload OG Image'}
                      helperText="Allowed PNG, JPG, JPEG, or WEBP. Keep the image within 4MB."
                      inputRef={ogInputRef}
                      onChange={handleImageChange(setOgImageFile)}
                      selectedFileName={ogImageFile?.name ?? null}
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="seo.ogImageAlt"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>OG Image Alt</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="seo.metaDescription"
                render={({ field }) => (
                  <FormItem className="md:col-span-2">
                    <FormLabel>Meta Description</FormLabel>
                    <FormControl>
                      <Textarea {...field} rows={4} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="seo.ogDescription"
                render={({ field }) => (
                  <FormItem className="md:col-span-2">
                    <FormLabel>OG Description</FormLabel>
                    <FormControl>
                      <Textarea {...field} rows={4} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="seo.schemaJsonLd"
                render={({ field }) => (
                  <FormItem className="md:col-span-2">
                    <FormLabel>Schema JSON-LD</FormLabel>
                    <FormControl>
                      <Textarea {...field} rows={8} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="seo.robotsIndex"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                    <div className="space-y-1">
                      <FormLabel>Robots Index</FormLabel>
                      <FormDescription>
                        Control whether search engines can index this page.
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="seo.robotsFollow"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                    <div className="space-y-1">
                      <FormLabel>Robots Follow</FormLabel>
                      <FormDescription>
                        Control whether search engines can follow links on this page.
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button type="submit" disabled={isPending}>
              {isPending ? 'Saving...' : 'Save CMS Page'}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}