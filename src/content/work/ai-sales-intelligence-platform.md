---
title: AI sales intelligence platform for a life-sciences company
summary: A platform that collects public market signals, scores them for three sales divisions and suggests next best actions, built on the client's on-premise servers and taken through UAT and hypercare.
role: Led development as CTO of Cliwant
period: Proof of concept Jan to Mar 2026, main project May to Oct 2026
stack:
  - LLM
  - Elasticsearch
  - SQL Server
  - On-premise deployment
  - SSO
cover: /work/ai-sales-intelligence-platform/photo-session-1.webp
coverAlt: People working at laptops around a meeting table at the client's office
area: AI
order: 2.5
draft: false
---
<!-- Client anonymized pending permission to name. -->

## Problem

The Korean arm of a global life-sciences company sells to labs, hospitals and manufacturers. Their buying follows public events: a government R&D program is funded, a clinical trial changes phase, a plant is announced.

The trouble is where that information lives. It is spread over hundreds of government, agency and company websites. Sales staff tracked it by hand, each in their own way, and what they learned in customer meetings was not kept in one place.

Three sales divisions took part: one selling to cell and gene therapy developers, one selling chromatography and mass spectrometry instruments, and a key account team that works across the company's divisions. They did not want the same thing from the system.

### Constraints

- Collection had to stay inside what is legally permitted. Scraping of professional networks, job sites and news sites without a license was ruled out from the start.
- The system had to run on the client's on-premise servers, behind its firewall, under security rules the client defines.
- Recommendations work at the level of a division, not an individual. The system was not to output a numeric purchase probability.
- Anything generated for a customer needs a source and a person's approval before it leaves the system.

## What I built

I led development of a platform that collects signals from public sources, cleans and scores them per division, and links them to the client's own sales data. From there it suggests a next best action, which a salesperson can accept, change or drop.

<figure class="diagram">
  <div class="diagram__scroll">
    <a href="/work/ai-sales-intelligence-platform/architecture.svg"><img src="/work/ai-sales-intelligence-platform/architecture.svg" alt="Data flow on the client's on-premise servers: public sources are collected into a raw layer, cleaned with deduplication and LLM field extraction, then mapped to divisions and scored in a service layer that is synced to a search index. Client internal sales data enters the relational database. The web app shows signals, accounts, boxes and next best actions, and user ratings and feedback are written back to the database." width="960" height="540" loading="lazy" decoding="async" /></a>
  </div>
  <figcaption>Main components and data flow. Open the diagram for full size.</figcaption>
</figure>

**Three data layers.** Collected items land in a raw layer unchanged, with only source and collection time added. A cleaned layer removes duplicates, handles empty values and uses an LLM to extract keywords and fields from the text. A service layer holds what the application reads: each signal mapped to divisions and scored.

**Search.** The service layer is bulk-synced to Elasticsearch, which gives keyword search, vector search and aggregations from one index. Why sync at the service layer? So that division and score are searchable too.

**Signals, accounts and boxes.** Users work from a signal view and an account view. A box groups related signals, meeting notes and follow-ups, and the division decides on the box as a whole.

<figure class="diagram">
  <div class="diagram__scroll">
    <a href="/work/ai-sales-intelligence-platform/shot-1-signal-list.webp"><img src="/work/ai-sales-intelligence-platform/shot-1-signal-list.webp" alt="Design mockup of the signal list: a search box and filters for stage, funnel, source, score and region above a grid of six signal cards. Each card shows a type tag, a title, the publishing body and date, a one-line summary, a score, a funnel stage, a count of candidate accounts and a recommended action. Sample data, labels in Korean, several areas covered with gray rectangles." width="838" height="1000" loading="lazy" decoding="async" /></a>
  </div>
  <figcaption>Design mockup of the signal list from the design phase, with sample data. A logo, avatars, one card title and a design annotation are masked. Open the image for full size.</figcaption>
</figure>

**Next best action.** Generation follows a fixed order: split the signal text into keywords and context, look up related public data and internal data, assemble the evidence, then derive the action. Related data and actions are produced when a user asks, not precomputed for every signal.

<figure class="diagram">
  <div class="diagram__scroll">
    <a href="/work/ai-sales-intelligence-platform/shot-2-signal-detail.webp"><img src="/work/ai-sales-intelligence-platform/shot-2-signal-detail.webp" alt="Design mockup of the signal detail page: a header with score 72 out of 100, funnel stage and confidence, then tabs. The overview shows a summary, key points, related keywords and technologies, a scorecard with five criteria scored out of 20, the funnel stage, account context counts, an evidence list with sources and dates, risks to check, and two next best action cards with action type, timing and confidence. Sample data, labels in Korean, five areas covered with gray rectangles." width="915" height="1024" loading="lazy" decoding="async" /></a>
  </div>
  <figcaption>Design mockup of the signal detail page, with sample data: scorecard, evidence and the next best actions for one signal. Account names, contact names and the action text are masked. Open the image for full size.</figcaption>
</figure>

<figure>
  <a href="/work/ai-sales-intelligence-platform/shot-3-action-dialog.webp"><img src="/work/ai-sales-intelligence-platform/shot-3-action-dialog.webp" alt="Design mockup of a dialog for creating a next best action. It asks which kind of action to create and offers sample types: visit, quote proposal, demo or seminar, other. A last option lets the user type their own idea, and the system reads external and internal data to propose an evidence-based action. Labels in Korean." width="598" height="776" loading="lazy" decoding="async" /></a>
  <figcaption>Design mockup of the dialog for requesting an action on demand. Nothing is masked.</figcaption>
</figure>

**Feedback.** Users rate signals and actions with a reason code and a comment. Prompt changes are versioned and can be rolled back.

## Process

### Proof of concept, then a reset

The proof of concept ran from January to March 2026. It collected from 97 public sources, about 1.5 million items in total. An LLM relevance filter kept 74,177 of them, about 4.9%.

Each kept item was scored out of 100 on five categories. To steady the result, three independently worded prompts scored each item and their scores were averaged.

The main project opened with up to three rounds of interviews with each division. Requirements were written as stories under about ten epics, with acceptance criteria in given-when-then form. Decisions that needed the client's management went to a steering committee every two weeks.

### Timeline

<figure class="diagram">
  <div class="diagram__scroll">
    <a href="/work/ai-sales-intelligence-platform/timeline.svg"><img src="/work/ai-sales-intelligence-platform/timeline.svg" alt="Project timeline in 2026: proof of concept from January to March, business interviews in late May and June, six sprints from mid June to early September, migration to on-premise servers in August and September, user acceptance testing from 9 to 23 September, go-live on 30 September, and hypercare until sign-off on 21 October." width="960" height="444" loading="lazy" decoding="async" /></a>
  </div>
  <figcaption>Dates from meeting notes and the project channel. Open the diagram for full size.</figcaption>
</figure>

- **January to March 2026.** Proof of concept.
- **Late May to mid-June.** Interviews with the three divisions, project plan and design.
- **Mid-June to early September.** Six sprints. Each had a definition of done agreed with the client's IT team, a review with the business users, and a small user test.
- **August to September.** Move from our cloud environment to the client's on-premise virtual machines. Single sign-on goes live on 10 September.
- **9 to 23 September.** User acceptance testing, in individual sessions per business user.
- **30 September.** Go-live.
- **October.** Hypercare with weekly meetings, and sign-off scheduled for 21 October.

## Problems and fixes

### The proof-of-concept design did not survive the interviews

The proof of concept was built around scoring and next best actions. I had assumed that was the center of the product. It did not hold. The interviews showed that the divisions' first problem was missing signals in the first place.

Before the first sprint we changed five things.

Signal collection and search became the core, and next best actions an add-on. Funnel-stage scoring gave way to mapping signals to divisions. Linking every data set to every other gave way to linking on three fields (budget, company, product). The vector database was replaced by Elasticsearch, because the divisions needed keyword search, filters and charts as well as similarity. And one shared view gave way to a per-division entry point on shared components.

The cost was that a working prototype's central feature was demoted before the main build began.

### The source list was smaller than the plan

The proof of concept had a target list of 13,067 boards. The real number turned out to be much smaller. Only 2,703 of them answered at all, and automated collection existed for 1,118.

For the main project the agreed size was 300 sources. The list we first received had more than 500, and I asked for it to be cut back. We then scoped 311 sources one by one. 267 went into automated collection. 44 were held back: 17 were duplicates, dead domains or companies that had been absorbed, 20 had no site or no board to collect, and 7 could not be reached for technical reasons such as certificate errors, member-only pages or fully dynamic pages.

From then on every uncollected source was recorded as either impossible or fixable, with a reason and a plan. After the move on-premise a further group was blocked by the client's firewall or waited for our outbound address to be registered with the data provider.

### Three divisions, three ideas of a good signal

What is a good signal? At the first scoring review each division weighted the criteria differently. One set of criteria also did not fit academic information, earnings announcements and news alike.

We split the review into separate pages for signals judged fit and unfit, collected feedback per division, and moved to criteria that differ by category.

We also needed a way to check scoring changes. We agreed to hold out 100 to 200 signals that had not been used for tuning, graded by the business teams of each division. An LLM-based checker was limited to verifying scoring changes against that set, not to reviewing signal generation as a whole. Checks with a definite answer, such as duplicates and whether a source was collected, were done in code.

### Requests outside the agreed scope

Requests kept arriving that were wider than what had been agreed, and the schedule had no slack. I said no to some of them, and I gave the reason each time.

In July a keyword analysis feature was much wider than the scope discussed, and I kept it out of the first phase.

In September the request was to treat tender notices from institutions' own sites as a separate kind of signal. Before answering, I measured it. Notices were 1.4% of collected signals, and only 14% of those could be confirmed as run through the central procurement system. The work was moved to a later phase.

### Internal data arrived after the screens that needed it

The client's internal sales data was due at the end of July, after three sprints. The screens could not wait for it. We built against sample data and moved the real integration to sprint 4.

### Moving to servers we could not reach from outside

The first problem was disk. The virtual machines were created with about 100 GB of disk each, and the database could not be migrated until capacity was added. I asked for the date and held the migration until then. A validation instance was up on the new servers on 31 August.

The second problem was the TLS certificate. The servers accept no inbound traffic from the internet, so the usual way of proving domain ownership for a certificate does not work. The certificate in use had to be re-exported by hand about every six months. I asked the client's infrastructure team for a credential limited to one record type in one DNS zone. That allows validation and renewal without manual steps.

### Acceptance for a system that gives opinions

How do you accept a system whose output is a recommendation? The client's first evaluation sheet asked whether the platform delivers business value, which is a matter of each user's impression.

I raised this the day before testing began. Features can pass or fail. Satisfaction cannot. We kept measurable criteria as the acceptance basis and treated satisfaction as something to raise.

The criteria were five test cases with thresholds: at most 5% of signals graded unfit are in fact highly relevant; at least 97% of valid posts from ten randomly chosen sources appear as signals; at most 20% of signals graded highly relevant are in fact unfit; at least 90% of end-to-end workflow steps pass; and under 10% of generated actions miss the context of their signal.

Not everything passed. One usefulness target, for the account analysis page, was missed in UAT. That page was re-evaluated with users before sign-off, on 15 items in place of the original 3, and recorded separately from the first results.

### Actions that said more than the source did

In hypercare, users found generated actions that stated a customer need the source text did not contain. The model was inferring. We changed the prompt to remove inference while keeping facts from the client's own data. We also defined, for each activity type, which data must be referenced and what the output looks like.

## Quality checks and acceptance

System integration testing was planned for early September. UAT came next, in sessions per user, with pass, fail and comment recorded in the application. An admin page showed UAT results per division.

During hypercare, action items from each weekly meeting were tracked to completion. They included personal data masking, a documented recovery plan, and narrower access so that some users see only their own accounts.

## Result

The platform went live on 30 September 2026 for the three divisions, with 65 business users counted in October. I do not have a measured business outcome to report for it.

The first plan gave hypercare one week. The client asked for four, on the grounds that the feedback loop could only be judged once people were using it. That is what we ran.

After handover: source code in the client's repository, operator and user documentation, a monthly meeting with business users, and a maintenance arrangement in which defects are fixed directly and new requests are agreed separately.

<figure class="photo-pair">
  <div class="photo-pair__grid">
    <a href="/work/ai-sales-intelligence-platform/photo-session-1.webp"><img src="/work/ai-sales-intelligence-platform/photo-session-1.webp" alt="People working at laptops around a meeting table, two of them pointing at the same screen" loading="lazy" /></a>
    <a href="/work/ai-sales-intelligence-platform/photo-session-2.webp"><img src="/work/ai-sales-intelligence-platform/photo-session-2.webp" alt="Four people at a meeting table with laptops, posing for the camera" loading="lazy" /></a>
  </div>
  <figcaption>With the client's team at their office during the project.</figcaption>
</figure>

## Notes

This followed [the tender analysis platform](/work/ai-tender-analysis-platform/) for the same client.

Storage was the open operational question at handover. Attachments collected from source boards were growing by about 1.3 GB a day, and roughly 40% of it was the same file stored more than once.
