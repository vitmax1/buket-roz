import type { CollectionEntry } from 'astro:content';
import { absoluteUrl, site } from '../data/site';
import reviewsData from '../data/reviews.json';

export function productReviews(product: string) {
  return reviewsData.filter((review) => review.product === product);
}

export function aggregateRatingSchema(product: string) {
  const reviews = productReviews(product);
  if (!reviews.length) return undefined;
  const avg = reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;
  return {
    '@type': 'AggregateRating',
    ratingValue: Number(avg.toFixed(1)),
    reviewCount: reviews.length,
    bestRating: 5,
    worstRating: 1,
  };
}

export function reviewsSchema(product: string) {
  return productReviews(product).map((review) => ({
    '@context': 'https://schema.org',
    '@type': 'Review',
    itemReviewed: { '@id': `${site.url}/bukety-iz-roz/${product}/#product` },
    author: { '@type': 'Person', name: review.author },
    reviewRating: {
      '@type': 'Rating',
      ratingValue: review.rating,
      bestRating: 5,
      worstRating: 1,
    },
    reviewBody: review.text,
  }));
}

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

export function productSchema(rose: CollectionEntry<'roseCounts'>, image = site.ogImage) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${site.url}/bukety-iz-roz/${rose.id}/#product`,
    name: rose.data.title,
    description: rose.data.seoDescription,
    image: absoluteUrl(image),
    brand: { '@type': 'Brand', name: site.name },
    aggregateRating: aggregateRatingSchema(rose.id),
    offers: {
      '@type': 'Offer',
      price: rose.data.price,
      priceCurrency: 'RUB',
      availability: 'https://schema.org/InStock',
      itemCondition: 'https://schema.org/NewCondition',
      url: `${site.url}/bukety-iz-roz/${rose.id}/`,
      seller: { '@id': `${site.url}/#organization` },
      shippingDetails: {
        '@type': 'OfferShippingDetails',
        shippingRate: { '@type': 'MonetaryAmount', value: 500, currency: 'RUB' },
        shippingDestination: {
          '@type': 'DefinedRegion',
          addressLocality: site.city,
          addressRegion: site.region,
          addressCountry: 'RU',
        },
        deliveryTime: {
          '@type': 'ShippingDeliveryTime',
          transitTime: { '@type': 'QuantitativeValue', minValue: 0, maxValue: 1.5, unitCode: 'HUR' },
        },
      },
    },
  };
}

export function faqSchema(items: { question: string; answer: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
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
    image: absoluteUrl(site.ogImage),
    inLanguage: 'ru-RU',
    author: { '@type': 'Organization', name: site.name },
    publisher: { '@id': `${site.url}/#organization` },
    mainEntityOfPage: `${site.url}/blog/${post.data.category}/${post.id}/`,
  };
}
