import type { Metadata } from "next";
import Link from "next/link";
import { GuideSampleCta } from "@/components/guides/guide-cta";
import { GuideLayout } from "@/components/guides/guide-layout";
import { JsonLd } from "@/components/JsonLd";
import { getGuideBySlug } from "@/content/guides";
import { article, breadcrumbList, graph } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";

const SLUG = "move-in-inspection-checklist-uae";
const guide = getGuideBySlug(SLUG)!;

export const metadata: Metadata = pageMetadata({
  title: guide.title,
  description: guide.description,
  path: `/guides/${SLUG}`,
  ogType: "article",
});

export default function MoveInChecklistGuidePage() {
  const schema = graph(
    article({
      headline: guide.title,
      path: `/guides/${SLUG}`,
      datePublished: guide.datePublished,
      dateModified: guide.dateModified,
      description: guide.description,
    }),
    breadcrumbList([
      { name: "Home", path: "/" },
      { name: "Guides", path: "/guides" },
      { name: guide.title, path: `/guides/${SLUG}` },
    ]),
  );

  return (
    <main className="flex-1 bg-true-white">
      <JsonLd data={schema} />
      <GuideLayout guide={guide}>
        <p>
          A move-in inspection checklist is a room-by-room record of how a rental
          looked on the day you received the keys. In Dubai and across the UAE,
          tenants who photograph faults, note missing items and keep a dated
          report make later conversations with the landlord or agency clearer.
          This guide covers what to inspect, what to photograph and how to turn
          the walkthrough into a shareable property condition report.
        </p>

        <h2>Why a move-in inspection matters</h2>
        <p>
          Most UAE tenancies start with a handover. The agent or landlord walks
          you through the home, you sign for the keys, and life begins. Months
          later, when the lease ends, both sides look back at the same rooms.
          Without a dated record from day one, it is hard to separate what was
          already worn from what changed during your stay.
        </p>
        <p>
          A move-in checklist is not a court filing and it does not replace
          official processes such as{" "}
          <a
            href="https://dubailand.gov.ae/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Dubai Land Department
          </a>{" "}
          tenancy registration or guidance published for the{" "}
          <a
            href="https://www.rdc.gov.ae/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Rental Disputes Centre
          </a>
          . It is a practical record you control: rooms, items, ratings and
          photos, collected before you unpack.
        </p>

        <h2>When to run the inspection</h2>
        <ul>
          <li>On handover day, before you move furniture in.</li>
          <li>While the lights work and every room is empty enough to see walls and floors.</li>
          <li>With enough battery and storage on your phone for dozens of photos.</li>
          <li>Before you report any urgent faults verbally only — put them in the written record too.</li>
        </ul>
        <p>
          If the agent is present, ask them to wait while you finish each room.
          A calm, complete walkthrough beats a rushed set of phone snaps taken
          after the sofa is already against the wall.
        </p>

        <h2>Move-in inspection checklist (room by room)</h2>
        <p>Work through the home in a fixed order so you never skip a space.</p>
        <ol>
          <li>
            <strong>Entry and hallway</strong> — doors, locks, keys, flooring,
            light fittings, intercom, shoe cupboard.
          </li>
          <li>
            <strong>Living room</strong> — walls, ceilings, windows, AC, curtains,
            flooring, TV points, furniture if furnished.
          </li>
          <li>
            <strong>Kitchen</strong> — cabinets, worktops, sink, taps, appliances,
            extractor, tiles, under-sink plumbing, fire extinguisher if present.
          </li>
          <li>
            <strong>Bedrooms</strong> — walls, wardrobes, windows, AC, flooring,
            sockets, built-in storage.
          </li>
          <li>
            <strong>Bathrooms</strong> — taps, shower, WC, tiles, mirrors,
            extractor fan, silicone seals, water pressure.
          </li>
          <li>
            <strong>Balcony, maid&apos;s room, storage, parking</strong> — anything
            listed on the tenancy contract that forms part of the home.
          </li>
        </ol>

        <h2>What to record in each room</h2>
        <div className="overflow-x-auto">
          <table>
            <thead>
              <tr>
                <th>Room</th>
                <th>Item</th>
                <th>What to look for</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Living areas</td>
                <td>Walls and paint</td>
                <td>Scuffs, holes, patches, damp marks, uneven paint</td>
              </tr>
              <tr>
                <td>Living areas</td>
                <td>Flooring</td>
                <td>Scratches, stains, lifted tiles, gaps at skirting</td>
              </tr>
              <tr>
                <td>Kitchen</td>
                <td>Appliances</td>
                <td>Power on, seals, filters, missing racks, burnt elements</td>
              </tr>
              <tr>
                <td>Kitchen</td>
                <td>Plumbing</td>
                <td>Leaks, slow drains, stains under the sink</td>
              </tr>
              <tr>
                <td>Bathrooms</td>
                <td>Fixtures</td>
                <td>Cracks, mould on silicone, loose taps, weak pressure</td>
              </tr>
              <tr>
                <td>All rooms</td>
                <td>Windows and AC</td>
                <td>Seals, condensation, remote control, unusual noise</td>
              </tr>
              <tr>
                <td>Furnished units</td>
                <td>Soft furnishings</td>
                <td>Stains, tears, missing cushions, worn seats</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Rate each item in plain language (for example good, fair, poor) and
          add a short note when something is worn or damaged. Photos should show
          the fault clearly and, where useful, a wider shot of the room for
          context.
        </p>

        <GuideSampleCta />

        <h2>Photos that help later</h2>
        <ul>
          <li>Take wide shots of every wall and floor before close-ups of faults.</li>
          <li>Include a date stamp only if your phone adds one reliably; the report date matters more.</li>
          <li>Photograph meter readings (electricity and water) on day one.</li>
          <li>Capture serial numbers on major appliances when they are visible.</li>
          <li>Keep originals; do not rely on compressed chat-app copies alone.</li>
        </ul>

        <h2>Furnished apartments: inventory as well as condition</h2>
        <p>
          If the unit is furnished, treat the inventory as a second checklist.
          Confirm every listed item is present, then record its condition. Sofas,
          mattresses, dining chairs and soft furnishings wear quickly; note
          stains and tears on day one so they are not debated at move-out.
        </p>
        <p>
          For a deeper inventory walkthrough, see our forthcoming furnished
          apartment inventory guide. Until then, use the same room order above
          and add a line for each piece of furniture in the room.
        </p>

        <h2>How this ties to Ejari and official paperwork</h2>
        <p>
          In Dubai, tenancy contracts are typically registered through the{" "}
          <a
            href="https://www.dubailand.gov.ae/en/eservices/ejari/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Ejari
          </a>{" "}
          system. Your move-in checklist does not replace registration, deposit
          terms in the contract, or advice from official sources. Keep the
          checklist alongside your signed contract, Ejari certificate and any
          handover form the agency provides. If the agency asks you to sign a
          handover sheet, make sure your photos and notes match what you sign.
        </p>

        <h2>Turning the checklist into a property condition report</h2>
        <p>
          A checklist on paper or in Notes works. A structured property condition
          report goes further: every room in order, every item rated, every fault
          photographed, and one PDF both sides can open. That is what Tenify
          builds on iPhone — free until the end of 2026.
        </p>
        <p>
          After the walkthrough, share the PDF with your landlord or agency and
          keep your own copy. At move-out, run the same rooms again so you can
          compare like with like. For the format itself, open a{" "}
          <Link href="/sample-report">sample property condition report</Link>.
        </p>

        <h2>Quick day-one packing list</h2>
        <ul>
          <li>Charged phone with free storage</li>
          <li>Torch or phone light for cupboards and under sinks</li>
          <li>Step stool if needed for high cupboards (safely)</li>
          <li>Printed or digital copy of the tenancy inventory if one exists</li>
          <li>Time blocked before furniture arrives</li>
        </ul>

        <h2>Related reading</h2>
        <ul>
          <li>
            <Link href="/sample-report">Sample property condition report</Link>
          </li>
          <li>
            <Link href="/guides">All Tenify guides</Link>
          </li>
          <li>
            <Link href="/about">Why Tenify exists</Link>
          </li>
          <li>
            <Link href="/help">Help and support</Link>
          </li>
        </ul>
      </GuideLayout>
    </main>
  );
}
