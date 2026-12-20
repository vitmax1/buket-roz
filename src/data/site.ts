// Контакты редактируются в админке (src/data/site.json).
// Название, URL и координаты меняются здесь и в astro.config.mjs.
import editable from './site.json';

export const site = {
  name: 'Цветы Омск',
  legalName: 'ИП «Цветы Омск»',
  url: 'https://cvetyomsk.ru',
  title: 'Цветы Омск — доставка букетов по городу',
  description:
    'Магазин цветов в Омске: букеты из свежих цветов на каждый день, свадьбы и праздники. Доставка по Омску от 2 часов. Заказ через сайт, Telegram или WhatsApp.',
  latitude: 54.9924,
  longitude: 73.3686,
  ...editable,
};

export type Category = { name: string; slug: string; description: string };

export const bouquetCategories: Category[] = [
  { name: 'На каждый день', slug: 'kazhdyy-den', description: 'Букеты, которые дарят просто так — чтобы сказать «спасибо» или поднять настроение.' },
  { name: 'Розы', slug: 'rozy', description: 'Классика: от одной розы до пышных букетов из премиальных сортов.' },
  { name: 'Свадебные', slug: 'svadebnye', description: 'Свадебные букеты и композиции для торжества, подобранные под ваш образ.' },
  { name: 'Полевые', slug: 'polevye', description: 'Лёгкие букеты из полевых цветов и трав — естественно и трогательно.' },
  { name: 'Экзотика', slug: 'eksotika', description: 'Необычные цветы и композиции для тех, кто хочет удивить.' },
];

export const postCategories: Category[] = [
  { name: 'Советы', slug: 'sovety', description: 'Как выбрать букет и не ошибиться.' },
  { name: 'Уход за цветами', slug: 'ukhod', description: 'Как продлить свежесть букета дома.' },
  { name: 'Доставка', slug: 'dostavka', description: 'Всё о доставке цветов по Омску.' },
  { name: 'Новости', slug: 'novosti', description: 'Новости магазина и сезонные коллекции.' },
];

export function categoryName(list: Category[], slug: string): string {
  return list.find((c) => c.slug === slug)?.name ?? slug;
}

export function formatPrice(value: number): string {
  return new Intl.NumberFormat('ru-RU').format(value) + ' ₽';
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }).format(date);
}
