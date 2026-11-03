# SEO ops checklist (post-deploy)

Phase 1 decisions locked: canonical host **apex** `https://tenify.ae`; `/for-businesses` is `noindex`; analytics = Vercel Web Analytics + Speed Insights.

## After production deploy

1. Confirm Vercel primary domain is **tenify.ae** (not www). `vercel.json` 301s www → apex.
2. Open `https://tenify.ae/sitemap.xml` and `https://tenify.ae/robots.txt`.
3. Google Search Console: add **domain** property for `tenify.ae`, submit sitemap, request indexing for `/`, `/about`, `/help`, `/sample-report`, `/guides`, `/guides/move-in-inspection-checklist-uae`.
4. Bing Webmaster Tools: same sitemap submit.
5. PageSpeed Insights (mobile) on `/` and `/help`; store baseline LCP / INP / CLS.
6. Share a page URL in WhatsApp and confirm the OG preview (title, description, image).
7. Confirm a `*.vercel.app` preview responds with `X-Robots-Tag: noindex, nofollow`.

## Related docs

- [seo-audit.md](./seo-audit.md) — launch baseline audit
- [seo-plan.md](./seo-plan.md) — 12-month plan (Phase 1 = weeks 1–2 foundation)
