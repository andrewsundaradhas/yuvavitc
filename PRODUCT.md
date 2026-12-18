# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
- **Primary:** VIT Chennai students — freshers and current students discovering the club, its domains and its events, mostly on their phones.
- **Also:** everyone else who lands on it — Young Indians (Yi) / CII, faculty and the college, partners, and the club's own members. The site must work for a first-time visitor with no context.

## Product Purpose
The official website of **YUVA VIT Chennai**, the student club of Young Indians (Yi), part of the Confederation of Indian Industry (CII). It presents the club's events, its domains, team, awards, photo archive and a contact path.

**Success = the visitor leaves impressed.** The site's job is credibility: it should make it obvious that this is an active, award-winning club with real work behind it.

## Positioning
What no neighbouring club can truthfully copy: **Best Club Award (2025–2026, Social & Outreach)** at VIT Chennai, the **Yuva Collaboration Catalyst Award** and **Best Upcoming Institute** (both from Yi Chennai · CII), **34 documented events** across three tenures, each with real photos, under the national Yi movement.

## Operating Context
- Visitors arrive from social posts, word of mouth and fresher events, mostly on phones (Android and iPhone), also on desktop.
- It's a single long page with anchors: intro, award, about, events, domains, team, prints, gallery, queries.
- Content lives in `src/data.js` (tenures, domains, events, team) and is updated each tenure by student members.

## Capabilities and Constraints
- **Tenures:** 2024–25, 2025–26 and 2026–27 (active). Events are filterable by tenure and domain, and open in a modal with a photo lightbox.
- **Domains (7):** Road Safety, Health, Accessibility, Innovation, Sports, Climate Change, Entrepreneurship.
- **Query form:** sends email to yuvavitc@gmail.com through Resend on a Vercel serverless function. The key lives only in the `RESEND_API_KEY` environment variable and is never committed.
- **Strict performance budget:** LCP < 2.5 s, CLS < 0.1, initial JS < 250 KB, no image > 300 KB, verified by Playwright on phones, tablet and desktop. "Visually loud but no visible delay" is an owner requirement.
- **Design scope:** polish only. Keep the current editorial and sticker look. Bigger redesign ideas are proposed in `decision.md` before anything is built.
- **Stack (existing):** React 19, Vite, Tailwind v4, framer-motion, hosted on Vercel.

## Brand Commitments
- Names: "YUVA VIT Chennai", "Young Indians (Yi)" and "Confederation of Indian Industry (CII)", written correctly.
- **Open:** whether formal Yi/CII brand or logo guidelines apply is unknown. Confirm with the club or chapter before adding Yi/CII logos or official wording.
- The tone is energetic, student-run and celebratory.

## Evidence on Hand
- Real event photos for all 34 events (`public/img/`, referenced from `src/data.js`), including award ceremony photos and trophies (`src/components/Award.jsx`).
- Real team roster in `src/data.js`.
- The owner holds publishing rights to the Roadyssey Meet screenshot (decision D-020).
- **Absent, so don't fabricate:** testimonials, member counts beyond what is shown, press coverage, sponsor logos, social handles. None are in the repo.

## Product Principles
1. **Proof over claims:** awards, real photos and real event records carry the credibility.
2. **Energy without lag:** every bold effect has to fit the performance budget, on a mid-range phone first.
3. **Student-first:** a fresher on a phone should grasp what YUVA is and what it does within one scroll.
4. **Easy to keep current:** content changes happen in `data.js` by students each tenure, without code expertise.

## Accessibility & Inclusion
Accessibility is one of the club's own domains, so the site should practise it: tap targets ≥ 44 px, `prefers-reduced-motion` respected for every animation, alt text on every photo (enforced by the Playwright smoke test). No formal WCAG level has been committed to yet.
