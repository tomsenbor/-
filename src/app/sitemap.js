import { getAllRoutes, SITE_URL } from '../lib/site-data.mjs';
import {
  getGuideCategoryUpdatedAt,
  guideCategories,
  guideCategoryRoutes,
  guideRoutes,
  guides
} from '../lib/guide-content.mjs';
import { toolCategoryRoutes, toolRoutes } from '../lib/tool-content.mjs';
import { modelRoutes } from '../lib/model-content.mjs';

const guideUpdatedAtByRoute = new Map(
  guides.map((guide) => [`/guides/${guide.slug}`, guide.updatedAt])
);

const categoryUpdatedAtByRoute = new Map(
  guideCategories.map((category) => [
    `/guides/category/${category.slug}`,
    getGuideCategoryUpdatedAt(category.slug)
  ])
);

// Confirmed substantive content update; omit dates for pages without reliable history.
const pageUpdatedAtByRoute = new Map([['/categories/ai-subtitle', '2026-09-22']]);

export default function sitemap() {
  const routes = [...new Set([
    ...getAllRoutes(),
    ...guideRoutes,
    ...guideCategoryRoutes,
    ...toolCategoryRoutes,
    ...toolRoutes,
    ...modelRoutes
  ])];

  return routes.map((route) => {
    const updatedAt = guideUpdatedAtByRoute.get(route)
      || categoryUpdatedAtByRoute.get(route)
      || pageUpdatedAtByRoute.get(route);

    return {
      url: `${SITE_URL}${route === '/' ? '' : route}`,
      ...(updatedAt ? { lastModified: new Date(updatedAt) } : {}),
      changeFrequency: 'weekly',
      priority: route === '/'
        ? 1
        : route.startsWith('/guides/category/') || route.startsWith('/ai-tools/category/')
          ? 0.8
          : 0.7
    };
  });
}
