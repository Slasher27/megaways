// Affiliate redirect: /go/[slug]/ → the casino's `affiliateLink` (302).
// On-demand so the tracked URL never ships in page HTML. Closed casinos or
// missing links fall back to our review (law 6: dead brand = no outbound CTA).
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

export const prerender = false;

export const GET: APIRoute = async ({ params }) => {
	const [casino] = await getCollection('casinos', (c) => c.data.slug === params.casino);
	if (!casino) return new Response(null, { status: 404 });

	const { slug, status, affiliateLink } = casino.data;
	return new Response(null, {
		// 302, not 301: browsers cache 301s, so a changed link would never reach them.
		status: 302,
		headers: {
			Location: status !== 'closed' && affiliateLink ? affiliateLink : `/online-casinos/${slug}-casino-review/`,
			// Browsers always re-ask; Vercel's CDN serves it until the next deploy purges it.
			'Cache-Control': 'public, max-age=0, s-maxage=31536000',
			'Referrer-Policy': 'no-referrer',
			'X-Robots-Tag': 'noindex, nofollow',
		},
	});
};
