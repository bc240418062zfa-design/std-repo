// MIHORA VU Study blog — single source of truth for the /blog/ hub
// (React page, prerendered HTML, Blog/ItemList schema and sitemap
// entry all read from here). Posts link to their live article URLs;
// article words themselves live in each post's own data module and
// are never duplicated or altered here.

import { ASSIGNMENT_2_GUIDE } from './assignment2Guide';
import { VU_TOOLKIT_BLOG } from './vuToolkitBlog';
import { SCHOLARSHIPS_BLOG } from './scholarshipsBlog';
import { TURKIYE_BLOG } from './turkiyeBlog';
import { ERASMUS_BLOG } from './erasmusBlog';
import { ENGLISH_TESTS_BLOG } from './englishTestsBlog';
import { CSC_BLOG } from './cscBlog';

export interface BlogPost {
  slug: string;
  title: string;
  description: string;
  href: string;
  category: string;
  author: string;
  datePublished: string;
  datePublishedDisplay: string;
  readingNote: string;
  cta: string;
}

export const BLOG_SEO = {
  title: 'VU Blog — Current Assignment Guides & Virtual University Study Tips | MIHORA VU Study',
  description:
    'MIHORA VU Study blog for Virtual University students: current assignment guides, final term assignment solution approach, Assignment 2 updates and practical study guidance with direct links to live assignment studios.',
  canonicalPath: '/blog/',
  keywords:
    'vu blog, virtual university blog, vu current assignment, current assignment solution, vu assignment 2 fall 2026, final term assignment solution, assignment 2 solution, virtual university assignment guide, mihora vu study blog',
} as const;

export const BLOG_INTRO = [
  'Virtual University students ke liye clear, practical guides — current assignment season ki updates, final term assignment solution ka sahi approach, aur har subject ke live studio tak direct links, ek hi jagah.',
  'Har post ka maqsad simple hai: pehle concept aur format samjhen, phir apna kaam apne alfaaz mein tayyar karen. Nayi guides yahin publish hongi, taake aap ko har dafa poori site na dhoondni pare.',
] as const;

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: CSC_BLOG.slug,
    title: CSC_BLOG.h1,
    description: CSC_BLOG.description,
    href: CSC_BLOG.canonicalPath,
    category: CSC_BLOG.category,
    author: CSC_BLOG.author,
    datePublished: CSC_BLOG.datePublished,
    datePublishedDisplay: '2 January 2027',
    readingNote: '61 seats · 5 January 2027 deadline · dono portals, documents aur tests guide',
    cta: 'Guide parhen',
  },
  {
    slug: ENGLISH_TESTS_BLOG.slug,
    title: ENGLISH_TESTS_BLOG.h1,
    description: ENGLISH_TESTS_BLOG.description,
    href: ENGLISH_TESTS_BLOG.canonicalPath,
    category: ENGLISH_TESTS_BLOG.category,
    author: ENGLISH_TESTS_BLOG.author,
    datePublished: ENGLISH_TESTS_BLOG.datePublished,
    datePublishedDisplay: '30 December 2026',
    readingNote: 'IELTS PKR 75,600–76,240 · PTE US$240 · Australia, UK aur Canada acceptance rules',
    cta: 'Guide parhen',
  },
  {
    slug: ERASMUS_BLOG.slug,
    title: ERASMUS_BLOG.h1,
    description: ERASMUS_BLOG.description,
    href: ERASMUS_BLOG.canonicalPath,
    category: ERASMUS_BLOG.category,
    author: ERASMUS_BLOG.author,
    datePublished: ERASMUS_BLOG.datePublished,
    datePublishedDisplay: '29 December 2026',
    readingNote: '€1,400/month · January 2027 deadlines · documents aur consultant guide',
    cta: 'Guide parhen',
  },
  {
    slug: TURKIYE_BLOG.slug,
    title: TURKIYE_BLOG.h1,
    description: TURKIYE_BLOG.description,
    href: TURKIYE_BLOG.canonicalPath,
    category: TURKIYE_BLOG.category,
    author: TURKIYE_BLOG.author,
    datePublished: TURKIYE_BLOG.datePublished,
    datePublishedDisplay: '28 December 2026',
    readingNote: 'Applications 10 January – 20 February 2027 · requirements, documents aur consultant guide',
    cta: 'Guide parhen',
  },
  {
    slug: SCHOLARSHIPS_BLOG.slug,
    title: SCHOLARSHIPS_BLOG.h1,
    description: SCHOLARSHIPS_BLOG.description,
    href: SCHOLARSHIPS_BLOG.canonicalPath,
    category: SCHOLARSHIPS_BLOG.category,
    author: SCHOLARSHIPS_BLOG.author,
    datePublished: SCHOLARSHIPS_BLOG.datePublished,
    datePublishedDisplay: '27 December 2026',
    readingNote: '11 scholarships · January-February 2027 deadlines · documents aur consultant guide',
    cta: 'Calendar parhen',
  },
  {
    slug: VU_TOOLKIT_BLOG.slug,
    title: VU_TOOLKIT_BLOG.h1,
    description: VU_TOOLKIT_BLOG.description,
    href: VU_TOOLKIT_BLOG.canonicalPath,
    category: VU_TOOLKIT_BLOG.category,
    author: VU_TOOLKIT_BLOG.author,
    datePublished: VU_TOOLKIT_BLOG.datePublished,
    datePublishedDisplay: '27 December 2026',
    readingNote: 'Extension aur App 2.0 ki mukammal tehqeeq — safety, qanoon aur akhlaq',
    cta: 'Post parhen',
  },
  {
    slug: 'assignment-2-fall-2026-guide',
    title: ASSIGNMENT_2_GUIDE.h1,
    description: ASSIGNMENT_2_GUIDE.seo.description,
    href: ASSIGNMENT_2_GUIDE.seo.canonicalPath,
    category: 'Assignment Guide · Fall 2026',
    author: 'MIHORA Team',
    datePublished: '2026-12-26',
    datePublishedDisplay: '26 December 2026',
    readingNote: '24 subjects · Deadlines 28–31 December 2026',
    cta: 'Guide parhen',
  },
];

export function buildBlogJsonLd(): Record<string, unknown> {
  return {
    '@type': 'Blog',
    '@id': 'https://study.mihora.tech/blog/#blog',
    url: 'https://study.mihora.tech/blog/',
    name: 'MIHORA VU Study Blog',
    description: BLOG_SEO.description,
    inLanguage: 'en-US',
    publisher: {
      '@type': 'Organization',
      name: 'MIHORA VU Study',
      url: 'https://study.mihora.tech/',
    },
    blogPost: BLOG_POSTS.map((post) => ({
      '@type': 'BlogPosting',
      headline: post.title,
      description: post.description,
      url: `https://study.mihora.tech${post.href}`,
      datePublished: post.datePublished,
      author: { '@type': 'Organization', name: post.author },
    })),
  };
}

export function buildBlogItemListJsonLd(): Record<string, unknown> {
  return {
    '@type': 'ItemList',
    '@id': 'https://study.mihora.tech/blog/#posts',
    name: 'MIHORA VU Study Blog Posts',
    numberOfItems: BLOG_POSTS.length,
    itemListElement: BLOG_POSTS.map((post, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: post.title,
      url: `https://study.mihora.tech${post.href}`,
    })),
  };
}
