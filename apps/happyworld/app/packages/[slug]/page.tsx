import { notFound } from 'next/navigation';
import { getAllPackageSlugs, getPackageBySlug, getRelatedPackages } from '@/lib/packages';
import PackageDetailView from '@/components/package/package-detail-view';

const SITE_URL = 'https://www.happyworldtt.com';

export async function generateStaticParams() {
  const slugs = await getAllPackageSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const detail = await getPackageBySlug(slug);
  if (!detail) return {};

  const title = detail.metaTitle || detail.name;
  const description = detail.metaDescription || detail.description;

  return {
    title: { absolute: title },
    description,
    keywords: detail.metaKeywords
      ? detail.metaKeywords.split(',').map((keyword) => keyword.trim()).filter(Boolean)
      : undefined,
    alternates: { canonical: `/packages/${slug}` },
    openGraph: {
      title,
      description,
      url: `/packages/${slug}`,
      type: 'website',
      images: [{ url: detail.heroImage, alt: detail.name }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [detail.heroImage],
    },
  };
}

async function PackagePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const detail = await getPackageBySlug(slug);
  if (!detail) notFound();

  const related = await getRelatedPackages(detail);

  // Real admin-entered content only (name, description, gallery images) — no price/offers,
  // matching this site's deliberate no-public-pricing pattern elsewhere.
  const tripJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'TouristTrip',
    name: detail.metaTitle || detail.name,
    description: detail.metaDescription || detail.description,
    image: detail.gallery.map((image) => image.src),
    touristType: detail.categoryLabel,
    provider: {
      '@type': 'TravelAgency',
      name: 'Happy World Travel Tours',
      url: SITE_URL,
    },
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Tour Types', item: `${SITE_URL}/tour-types` },
      { '@type': 'ListItem', position: 3, name: detail.categoryLabel, item: `${SITE_URL}/tour-types/${detail.categoryKey}` },
      { '@type': 'ListItem', position: 4, name: detail.name, item: `${SITE_URL}/packages/${slug}` },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(tripJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <PackageDetailView detail={detail} related={related} />
    </>
  );
}

export default PackagePage;
