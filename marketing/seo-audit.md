# Tenify: SEO audit of tenify.ae (launch baseline)

Date: 2026-11-02. Type: full site audit. Pages fetched: /, /about, /help, /for-businesses, /privacy, robots.txt.

## How far to trust this
- Checked by fetching rendered page content. "Not present" for canonical, OG and JSON-LD means not visible in the fetched output. Confirm in page source (view-source) before filing fixes.
- Could not verify: sitemap.xml (fetch failed on both apex and www), HTTP headers, www redirect, page speed, Core Web Vitals. The shell is blocked from tenify.ae in this environment.
- No SEO tool connected. Keyword demand is relative (high, medium, low), not measured volume. Connect Search Console now and Ahrefs or Semrush later for real numbers.
- A `site:tenify.ae` search returned nothing for Tenify. Likely not indexed yet. Treat as unconfirmed until Search Console says so.

## Executive summary
The site has a clean base: one H1 per page, sensible heading order, mobile viewport, HTTPS, robots.txt that allows AI crawlers, and a strong 3,000-word help page. It has no structured data, no canonical or social tags, no sitemap confirmed, and no content aimed at the searches tenants actually make (move-in checklist, security deposit, condition report). Those searches are owned by agencies and law firms today.

Top three priorities:
1. Make the site indexable and understandable: confirm sitemap, add canonical, OG and schema, submit to Search Console and Bing.
2. Rewrite titles and descriptions so Google sees "property condition report", "UAE" and "tenant".
3. Launch a guides hub with four pillar guides, then one a week.

Assessment: strong foundation, thin footprint. Nothing is broken. Almost nothing is targeted yet.

## Keyword opportunities
Opportunity = demand x fit x winnability for a new domain. Difficulty is a judgement from who ranks now (agency blogs, law firms, portals).

| Keyword | Difficulty | Opportunity | Ranking now | Intent | Content type |
|---|---|---|---|---|---|
| move in inspection checklist Dubai | Moderate | High | None | Info | Pillar guide + downloadable checklist |
| property condition report UAE | Moderate | High | None | Commercial | Home page + explainer guide |
| property condition report sample / template | Easy | High | None | Info/transactional | Sample report page (gated PDF) |
| move out inspection Dubai | Hard | Medium | None | Info | Guide for tenants, link to landlord guide |
| security deposit not returned Dubai | Hard | Medium | None | Info | Guide on evidence to gather (disclaimer, no fee figures) |
| how to document apartment condition before moving in | Easy | High | None | Info | How-to guide |
| rental inspection app UAE | Moderate | High | None | Commercial | Home page, App Store listing |
| tenant inventory checklist Dubai | Easy | High | None | Info | Furnished-unit inventory guide |
| furnished apartment inventory list UAE | Easy | Medium | None | Info | Same guide, sub-section |
| normal wear and tear vs damage Dubai | Moderate | Medium | None | Info | Explainer |
| Ejari move in checklist | Moderate | Medium | None | Info | Guide (light Ejari mention rule) |
| landlord handover checklist Dubai | Moderate | Medium | None | Info | Landlord guide |
| check-in report Dubai / inventory report Dubai | Easy | Medium | None | Info | UK-term guide for expats |
| snagging vs move-in inspection rental | Easy | Medium | None | Info | Comparison guide |
| what to check before moving into a rental Dubai | Moderate | High | None | Info | Checklist guide |
| photograph apartment move in tips | Easy | Medium | None | Info | How-to |
| RDC deposit claim evidence | Hard | Low | None | Info | Defer. Legal-heavy, disclaimer risk |
| move in checklist Abu Dhabi / Sharjah | Easy | Medium | None | Info | Phase 3 variants once the Dubai guide works |
| tenant rights deposit UAE | Hard | Low | None | Info | Defer. Law firms own it |
| property inspection app for landlords | Moderate | Medium | None | Commercial | After B2B launch |
| Tenify | Easy | High | Unknown | Navigational | Own the brand SERP: home, App Store, About |

## On-page issues
| Page | Issue | Severity | Fix |
|---|---|---|---|
| All | No canonical tag seen | High | Add self-referencing canonical to the apex host (tenify.ae) |
| All | No Open Graph or Twitter tags | High | Add og:title, description, image (1200x630), url, type. Needed for WhatsApp and LinkedIn previews, which is how Tenify spreads |
| All | No JSON-LD seen | High | Add Organization, WebSite, MobileApplication (home), FAQPage (home, help), BreadcrumbList (guides) |
| / | Title "Tenify \| Professional property condition reports" has no UAE or tenant signal | Medium | "Tenify \| Property Condition Report App for UAE Rentals" (54 chars) |
| / | Meta description is short and hook-led | Medium | "Record your rental's condition at move-in. Room-by-room checklist, photos and a shareable PDF report. Free on iPhone until the end of 2026." (139 chars) |
| / | App screenshots and outlet photo have empty alt | Medium | Describe each, e.g. "Tenify app screen rating a sofa from 1 to 5" |
| / | H1 "Move in with confidence." carries no keyword | Low | Keep the H1. Keep "property condition report" in the eyebrow, H2s and first 100 words |
| / | No apple-itunes-app meta | Low | Add Smart App Banner once the App Store ID is live |
| /about | Title "About \| Tenify" is generic | Low | "About Tenify \| The move-in report UAE tenants were missing" |
| /about | Meta text matches the first line of the page | Low | Write a separate description |
| /help | Title 23 chars, description 78 chars, one H2, ~90 questions as H4 | Medium | "Tenify Help: Inspections, Reports, Account and Payments". Add FAQPage schema. Add anchor links from the home FAQ |
| /help | ~3,000 words on one URL | Medium | Keep one page for now. Split by section (/help/payments, /help/reports) only if Search Console shows long-tail queries landing here |
| /for-businesses | Title "coming soon", waitlist, no canonical | Low | Keep as is. Add canonical. Consider noindex until launch to avoid a thin result |
| /for-businesses | Page shows "from AED 1,500 per month for up to 5 users" | Medium | Pricing review lists 800 / 2,500 / 5,000. Confirm which is current |
| /privacy, /terms | Fine on title and H1 | Low | Add canonical. Show last-updated date in markup |
| Site | No guides, blog or sample-report page | High | See SEO plan |

## Technical checklist
| Check | Status | Details |
|---|---|---|
| HTTPS | Pass | All fetches succeeded over HTTPS |
| Mobile viewport | Pass | `width=device-width, initial-scale=1, viewport-fit=cover` on every page |
| One H1 per page | Pass | Home, About, Help, Privacy |
| robots.txt | Pass | All crawlers allowed except `/api/`. GPTBot, ClaudeBot, PerplexityBot, Google-Extended allowed. Matches the decision on AI crawlers |
| Sitemap | Warning | robots.txt points to /sitemap.xml. The fetch failed. Open it in a browser. If it 404s, generate one (Next.js `sitemap.ts`) |
| Canonical host | Warning | Apex is the decided host. www redirect and Vercel primary setting not verified from here |
| Canonical tags | Fail | Not seen on any page |
| Structured data | Fail | None seen |
| Open Graph / Twitter | Fail | None seen |
| Image alt text | Warning | Logo and hero have alt. Screenshots and outlet photo do not |
| Noindex | Pass | No robots meta on public pages |
| Internal linking | Warning | Nav and footer are consistent. Sample report is not in the nav. No hub to pass links to deeper pages yet |
| Broken links | Not checked | Run Screaming Frog free tier or Search Console after crawl |
| Page speed / Core Web Vitals | Not checked | Run PageSpeed Insights on / and /help (mobile). Targets: LCP under 2.5s, INP under 200ms, CLS under 0.1 |
| Indexation | Not confirmed | Add the property in Search Console, request indexing for /, /about, /help, /for-businesses |
| Vercel preview domains | Not checked | Ensure `*.vercel.app` previews send `X-Robots-Tag: noindex` so they never compete with the apex |
| Language | Not checked | Set `<html lang="en">`. No hreflang needed (no Arabic version planned) |

## Content gaps
Searchers in this space meet three kinds of page: agency checklists (Binayah, Westgate, NoBrokerHood), portal guides (Property Finder, Dubizzle, Bhomes) and law-firm deposit explainers. Tenify has none of them.

| Topic | Why | Format | Priority | Effort |
|---|---|---|---|---|
| Move-in inspection checklist, UAE | Highest-fit query, tenant primary audience | Pillar guide | High | Substantial |
| What a property condition report contains | Defines the category Tenify sells | Explainer + sample link | High | Moderate |
| Document your apartment before moving in (photos) | Easy keyword, direct product use | How-to | High | Moderate |
| Furnished apartment inventory checklist | Matches the item catalogue (fixtures vs furnishings) | Guide + printable | High | Substantial |
| Getting your security deposit back: evidence to keep | High demand, hard to rank. Use floors, not fees | Guide with disclaimer | Medium | Substantial |
| Normal wear and tear vs damage | Common dispute point | Explainer | Medium | Moderate |
| Move-out inspection checklist | Pairs with move-in. Two reports per tenancy | Guide | Medium | Moderate |
| Landlord handover checklist | Secondary audience | Guide | Medium | Moderate |
| UK inventory report vs UAE practice | Fits the About story, expat searchers | Article | Medium | Moderate |
| Snagging vs rental move-in inspection | Clears up a common mix-up | Comparison | Low | Quick |
| Sample report page (gated PDF) | Lead gen and a search target | Landing page | High | Moderate |

Stale or thin content: none (site is new). The help page is long, not thin.

## Competitor comparison (qualitative)
No keyword or backlink tool was available. Cells marked "not measured" need an SEO tool.

| Dimension | Tenify | Pramana | MeInspect | Agency / portal guides | Winner |
|---|---|---|---|---|---|
| Positioning | Tenant-first, per report | Agent and landlord, per inspection, iOS and Android | GPS-tagged reports, paid inspector service | Checklists and advice | Tenify is clearest for tenants |
| Indexed content | 5 pages, 1 long FAQ | Web app + press release (Zawya) + store listing | Marketing site | Many guides each | Guides |
| Publishing cadence | None | Not measured | Not measured | Regular | Guides |
| Backlinks | None | At least one press-wire release | Not measured | Strong (portals, news, law firms) | Guides |
| Structured data | None | Not measured | Not measured | Not measured | Not measured |
| SERP features | None | Not measured | Not measured | Guides appear for checklist queries | Guides |
| Site speed | Not measured | Not measured | Not measured | Not measured | Not measured |

Do not name competitors in consumer copy (guardrail). This table is internal.

## Prioritised action plan

**Quick wins (this week)**
| Action | Impact | Effort | Dependency |
|---|---|---|---|
| Verify sitemap.xml; generate if missing; confirm it lists /, /about, /help, /for-businesses, /privacy, /terms | High | 1h | None |
| Add Search Console (domain property) and Bing Webmaster Tools; submit sitemap; request indexing | High | 1h | DNS access |
| Add self-referencing canonicals on all pages | High | 1h | None |
| Rewrite title and description on /, /about, /help (copy above) | High | 1h | None |
| Add OG and Twitter tags with one branded 1200x630 image | Medium | 2h | Image |
| Alt text on all screenshots and photos | Medium | 30m | None |
| Add Organization, WebSite, FAQPage (home, help) JSON-LD | Medium | 2h | None |
| Confirm www to apex 301 and noindex on vercel.app previews | Medium | 30m | Vercel access |
| Run PageSpeed Insights on / and /help (mobile) and record the baseline | Medium | 30m | None |
| Confirm /for-businesses pricing | Low | 15m | Decision |

**Strategic investments (this quarter)**
| Action | Impact | Effort | Dependency |
|---|---|---|---|
| Build /guides hub and four pillar guides | High | 3-4 weeks | Template, disclaimer line, byline "Tenify team" |
| Sample report landing page with email gate | High | 3 days | Sample PDF, form, cookieless event |
| MobileApplication schema and Smart App Banner | Medium | 2h | App Store ID live |
| Earn 10-15 relevant links: App Store page, Product Hunt-style directories, relocation blogs, a tenant Q&A column pitch | High | Ongoing | Guides live |
| Track guides to sample-download to install | High | 1 week | Cookieless analytics, campaign link |

## Copy rules for new SEO text
- No "protect", "proof", "legally binding", "court-ready", "AI-powered", "Android".
- No fee figures or percentages. Use floors ("500+").
- Guides carry: "Guidance is illustrative, please refer to official sources for the latest rules."
- Say "evidence" or "record". "Free" always carries "until the end of 2026".
- British spelling. Active verbs. No "we".

## Sources
- [Binayah, Move-Out Inspection Dubai](https://www.binayah.com/?p=433106)
- [NoBrokerHood, Unit inspections and tenant documentation](https://www.nobrokerhood.com/ae/blog/unit-inspections-and-tenant-documentation-in-dubai/)
- [Westgate, Move-in and move-out inspections](https://westgatedubai.com/how-to-conduct-move-in-and-move-out-inspections-a-comprehensive-guide/)
- [Property Finder, Move-in checklist](https://www.propertyfinder.ae/blog/?p=60763)
- [Gulf News, Landlord refusing to return deposit](https://gulfnews.com/living-in-uae/housing/dubai-landlord-refusing-to-return-your-security-deposit-heres-what-tenants-can-do-1.500694281)
- [Zawya, Pramana launch](https://www.zawya.com/en/press-release/companies-news/pramana-launches-in-uae-to-close-the-rental-handover-documentation-gap-as-market-prepares-for-post-conflict-recovery-dymc3hw1)
- [Prime Project Partners, Rental snagging Dubai](https://prime-project-partners.vercel.app/articles/rental-property-snagging-dubai-landlords-tenants)
