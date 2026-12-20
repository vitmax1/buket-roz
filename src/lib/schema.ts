import type { CollectionEntry } from 'astro:content';
import { site } from '../data/site';

type Crumb = { name: string; url: string };

export function breadcrumbs(items: Crumb[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: new URL(item.url, site.url).href,
    })),
  };
}

export function productSchema(bouquet: CollectionEntry<'bouquets'>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: bouquet.data.title,
    description: bouquet.data.description,
    image: `${site.url}/images/bouquet.svg`,
    brand: { '@type': 'Brand', name: site.name },
    offers: {
      '@type': 'Offer',
      price: bouquet.data.price,
      priceCurrency: 'RUB',
      availability: 'https://schema.org/InStock',
      url: `${site.url}/catalog/${bouquet.data.category}/${bouquet.id}/`,
      seller: { '@id': `${site.url}/#organization` },
    },
  };
}

export function articleSchema(post: CollectionEntry<'posts'>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.data.title,
    description: post.data.description,
    datePublished: post.data.pubDate.toISOString(),
    dateModified: (post.data.updatedDate ?? post.data.pubDate).toISOString(),
    image: `${site.url}/images/bouquet.svg`,
    inLanguage: 'ru-RU',
    author: { '@type': 'Organization', name: site.name },
    publisher: { '@id': `${site.url}/#organization` },
    mainEntityOfPage: `${site.url}/blog/${post.data.category}/${post.id}/`,
  };
}
