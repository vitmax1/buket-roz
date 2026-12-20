// Всё редактируется в админке: Настройки сайта + Категории.
import editable from './site.json';
import bouquetData from './bouquet-categories.json';
import postData from './post-categories.json';

export const site = {
  ...editable,
  // Алиасы для обратной совместимости с компонентами
  url: editable.siteUrl,
  title: editable.seoTitle,
  description: editable.description,
};

export type Category = {
  name: string;
  slug: string;
  description: string;
  seoTitle?: string;
  seoDescription?: string;
};

export const bouquetCategories: Category[] = bouquetData.categories;
export const postCategories: Category[] = postData.categories;

export function absoluteUrl(path: string): string {
  return /^https?:\/\//i.test(path) ? path : new URL(path, site.url).href;
}

export function categoryName(list: Category[], slug: string): string {
  return list.find((c) => c.slug === slug)?.name ?? slug;
}

export function formatPrice(value: number): string {
  return new Intl.NumberFormat('ru-RU').format(value) + ' ₽';
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }).format(date);
}
