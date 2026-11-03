# Tenify: SEO plan, 12 months from launch

Date: 2026-11-02. Companion to `marketing/seo-audit.md`. Industry template: generic (no PropTech app template exists; treated as consumer app + content site).

## 1. Discovery
- **Business:** iPhone app that produces room-by-room property condition reports. Free until the end of 2026, then a per-report price.
- **Audience:** tenants (primary), landlords (secondary), solo agents (tertiary). UAE, Dubai first.
- **Goal for search:** make Tenify findable at the moment someone is about to move in or out, send them to the sample report, then the app.
- **Constraints:** no Arabic version; cookieless analytics; guides carry the Tenify team byline and the illustrative-guidance disclaimer; no fee figures or percentages in content; no "protection/proof/legal" claims; AI crawlers allowed; apex host tenify.ae is canonical. Guides and schema/technical fixes run as separate workstreams.
- **Starting point:** new domain, 6 public pages, no confirmed indexation, no backlinks known.

## 2. Positioning for search
One idea: **the move-in condition report for tenants.** Competitors target agents and landlords, or sell inspector visits. Tenify owns the DIY, tenant-first, per-report angle. The About story (UK inventory report norm vs UAE gap) is a differentiator for expat searchers.

## 3. Competitive landscape
| Competitor | Type | What they do in search | Gap for Tenify |
|---|---|---|---|
| Pramana (pramana.ae) | Direct. Per-inspection app, iOS and Android, RERA-aligned claim | Press-wire launch, store listing, product pages | Agent-led. No tenant guides seen |
| MeInspect | Direct. GPS-tagged reports, paid inspector service | Product site, privacy page | Not live on stores per its own policy |
| Damagix, Snagify, MyKeyz | Direct, early stage | Marketing pages, a deposit-dispute resource (MyKeyz) | Court and dispute-proof claims. Tenify avoids these claims on purpose |
| Tamaneena, VeriEstate, Prime Inspections | Adjacent. Snagging for buyers | Snagging guides | Buyer-focused. Rental angle thin |
| Binayah, Westgate, NoBrokerHood, Property Finder, Dubizzle, Bhomes, fäm | Content. Agencies and portals | Move-in and move-out checklists, handover guides | Generic checklists, no product. Beatable with a better checklist and a real report to download |
| Law firms, Gulf News, The National | Content. Deposit and RDC explainers | Rank for deposit queries | Hard to beat. Link to and cite official sources instead |

Next step with a paid tool: pull the top 10 results for each pillar keyword, record domain strength and word count, and set per-keyword targets.

## 4. Site architecture

```
/                               Home (product, FAQ, sample CTA)
/about                          Story
/sample-report                  Gated sample PDF landing page (new)
/guides                         Hub (new)
/guides/move-in-inspection-checklist-uae        Pillar 1
/guides/property-condition-report-uae           Pillar 2
/guides/document-your-apartment-before-moving-in   Pillar 3
/guides/furnished-apartment-inventory-checklist     Pillar 4
/guides/move-out-inspection-checklist-uae
/guides/normal-wear-and-tear-vs-damage
/guides/get-your-security-deposit-back-evidence
/guides/landlord-handover-checklist
/guides/ejari-move-in-checklist
/guides/uk-inventory-report-vs-uae
/guides/snagging-vs-rental-move-in-inspection
/help                           Support FAQ
/for-businesses                 Waitlist (paused)
/privacy  /terms
```

Rules:
- Flat URLs, hyphenated, no dates. Max two levels.
- Every guide links to the hub, two sibling guides, the sample report and one app CTA. The hub links to all guides.
- Home links to the four pillars from a "Guides" row in the footer and one block above the FAQ.
- Abu Dhabi and Sharjah variants only after the Dubai pillar earns impressions. No thin location pages.
- Spoke guides link up to the pillar with descriptive anchors ("move-in checklist"), not "click here".

## 5. Content plan

**Page template for guides**
- H1 with the target phrase. Answer in the first 100 words.
- Short sections, H2 per question. A checklist block users can scan.
- "What to record" table (room, item, what to look for).
- Inline CTA to the sample report, end CTA to the app (iPhone, free until the end of 2026).
- Byline: Tenify team. Date published and updated. Disclaimer line.
- Cite official sources (Dubai Land Department, RDC, Ejari pages) as external links; no fee figures.
- 1,200-2,000 words for pillars, 700-1,200 for spokes.

**Calendar (12 weeks)**
| Week | Publish | Target |
|---|---|---|
| 1 | Sample report page + technical fixes live | property condition report sample/template |
| 2 | Pillar 1: Move-in inspection checklist, UAE | move in inspection checklist Dubai |
| 3 | Pillar 2: What a property condition report contains | property condition report UAE |
| 4 | Pillar 3: Document your apartment before moving in | how to document apartment condition |
| 5 | Pillar 4: Furnished apartment inventory checklist | tenant inventory checklist Dubai |
| 6 | Move-out inspection checklist | move out inspection Dubai |
| 7 | Normal wear and tear vs damage | wear and tear Dubai |
| 8 | Security deposit: evidence to keep | security deposit not returned Dubai |
| 9 | Landlord handover checklist | landlord handover checklist Dubai |
| 10 | Ejari move-in checklist | Ejari move in checklist |
| 11 | UK inventory report vs UAE | check-in report / inventory report Dubai |
| 12 | Snagging vs rental move-in inspection; refresh pass on weeks 2-5 using Search Console queries | snagging rental |

After week 12: one guide every two weeks, plus refreshes. Drop topics that earn no impressions after 90 days.

**Lead magnet:** the sample report PDF (already decided: behind the form). Optional second asset, a printable checklist per guide, only if it lifts sample conversion. New decision for you, not assumed.

## 6. Technical foundation
- Next.js `sitemap.ts` and `robots.ts`. Sitemap lists only canonical, indexable URLs. Add `lastmod`.
- Canonical on every page. `noindex` on vercel.app previews and on the gated PDF URL.
- Metadata per page: title (50-60 chars), description (140-155), OG image per guide.
- **Schema by page type**
  - Home: Organization, WebSite, MobileApplication, FAQPage.
  - Help: FAQPage, BreadcrumbList.
  - Guides: Article (author = Organization "Tenify team"), BreadcrumbList. Skip HowTo; Google no longer shows it.
  - Sample report page: WebPage with a DownloadAction only if the file is publicly reachable (it is not), so skip.
- Core Web Vitals targets (mobile): LCP under 2.5s, INP under 200ms, CLS under 0.1. Serve hero and screenshots as WebP/AVIF with explicit dimensions; lazy-load below the fold; check the 4-step "How it works" media does not shift layout.
- Analytics: cookieless (Vercel Web Analytics or Plausible). Events: sample_form_submit, app_store_click (campaign link per guide), guide_cta_click. Search Console and Bing for query data.
- AI search readiness: allow GPTBot, ClaudeBot, PerplexityBot, Google-Extended (done). Write answer-first sections, plain headings and short factual paragraphs so they quote cleanly. Add `llms.txt` only if cheap; it has no confirmed ranking effect.
- App Store: align App Store title, subtitle and keywords with the site's pillar phrases. Add the Smart App Banner on the home page.

## 7. Authority and links
Start after the first four pillars are live.
- App Store page, LinkedIn company page, Crunchbase, Product Hunt-style launch directories.
- Relocation and expat blogs, mover companies, co-living and serviced-apartment operators: offer the checklist for their tenants.
- Journalist and columnist outreach (tenant Q&A columns at Gulf News, Khaleej Times, The National): offer the checklist as a resource when readers ask deposit questions. No claims about outcomes.
- Press release at launch via a wire service, as Pramana did.
- Community answers (Reddit r/dubai, expat forums, Facebook groups): answer questions helpfully, link only when it fits, follow each group's rules.
- Do not buy links.

## 8. Roadmap
**Phase 1, weeks 1-4: Foundation**
- All quick wins from the audit.
- Search Console and Bing live. Sitemap submitted. Baseline PageSpeed recorded.
- Sample report page. Pillars 1-2.
- Exit: all 6 pages indexed, schema validates, OG previews work in WhatsApp.

**Phase 2, weeks 5-12: Expansion**
- Pillars 3-4 and spokes per the calendar. Hub live. Internal links added.
- First outreach round. Press release.
- Exit: 12+ indexed pages, first impressions for pillar queries, sample downloads tracked.

**Phase 3, weeks 13-24: Scale**
- Fortnightly guides. Refresh the top five by impressions.
- Abu Dhabi and Sharjah variants if Dubai guides rank.
- Cloud-save or other product changes: update FAQ, schema and guides together.
- Exit: top-20 for at least three pillar phrases; 10+ referring domains.

**Phase 4, months 7-12: Authority**
- Original, careful data (for example, a survey of sample-report subscribers on what tenants miss at move-in; publish only real figures).
- Landlord and B2B pages once /for-businesses launches, with their own keyword set.
- Review the Arabic decision with real query data. Current decision stays: none.

## 9. KPIs
Planning targets, not forecasts. Baseline is zero. Replace with Search Console numbers after week 4.

| Metric | Baseline | 3 month | 6 month | 12 month |
|---|---|---|---|---|
| Indexed pages | 0 to 6 (unconfirmed) | 15 | 25 | 40 |
| Organic clicks / month | 0 | 150 | 800 | 3,000 |
| Pillar phrases in top 20 | 0 | 1 | 4 | 8 |
| Branded "Tenify" query: App Store or site in top 3 | Unknown | Yes | Yes | Yes |
| Sample report downloads / month | 0 | 40 | 200 | 700 |
| Referring domains | 0 | 5 | 12 | 30 |
| Core Web Vitals (mobile) | Not measured | All pass | All pass | All pass |

## 10. Risks
| Risk | Mitigation |
|---|---|
| Legal drift in deposit content | Disclaimer line, floors not figures, link to official sources, no outcome promises |
| New domain, slow trust | Earn links early, ship the sample page, keep the site fast |
| Agency and law-firm incumbents on deposit queries | Target checklist and document queries first; treat deposit guide as support content |
| Brand name collisions in search (similar names in results) | Keep "Tenify" with "property condition report" in titles; claim App Store, LinkedIn and social handles |
| Product copy and SEO copy diverge (cloud vs local reports) | Update guides and schema in the same release as product copy |
| Competitors make dispute-proof claims | Do not follow. Keep the guardrails |

## 11. Open decisions
1. Is /for-businesses indexable now or noindex until launch? **Decided (Phase 1): noindex until launch.**
2. B2B price shown on the page (1,500 for 5 users) vs the pricing review. Which is current? **Deferred; left as-is.**
3. Second lead magnet (printable checklist): yes or no? **Deferred: no.**
4. Who owns publishing: weekly cadence needs a named owner. **Still open.**
5. Analytics tool: Vercel Web Analytics or Plausible. **Decided: Vercel Web Analytics + Speed Insights.**
6. Canonical host. **Decided: apex `https://tenify.ae` (www 301s to apex).**
