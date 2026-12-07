import type { MetadataRoute } from 'next';
import { SITE } from '@/site.config';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: `${SITE.url}/`,
      changeFrequency: 'monthly',
      priority: 1,
      images: [`${SITE.url}${SITE.ogImage.src}`],
      videos: [
        {
          title: SITE.title,
          description: SITE.description,
          thumbnail_loc: `${SITE.url}${SITE.video.poster}`,
          content_loc: `${SITE.url}${SITE.video.src}`,
          duration: SITE.video.seconds,
        },
      ],
    },
  ];
}
