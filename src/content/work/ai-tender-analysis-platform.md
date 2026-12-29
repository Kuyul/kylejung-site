---
title: AI tender analysis platform for a life-sciences company
summary: The client saw 45.5% more bid revenue and 32% higher productivity, on a platform that runs in its own corporate AWS environment. It won first place in the client's internal AI project competition.
role: Led development as CTO of Cliwant
period: Jan to Jul 2025
stack:
  - LLM
  - AWS
  - Temporal
  - MySQL
  - SAML SSO
metric: "+45.5%"
metricLabel: client bid revenue
cover: /work/ai-tender-analysis-platform/photo-demo-2.webp
coverAlt: A presenter pointing at the tender analysis platform on a monitor for two onlookers at a demo booth
area: AI
order: 2
draft: false
---
<!-- Client anonymized pending permission to name. -->

## Problem

The Korean arm of a global life-sciences company bids on public tenders. Every bid goes through the same chain of work. Someone has to find the relevant tenders, read the product specifications out of the tender documents, match those specifications to products in the company's catalog, and work out price and margin.

### Constraints

The platform could not live on our own infrastructure. It had to run inside the client's corporate AWS environment and meet its security standards. The client provided the account. Sign-in had to go through the client's single sign-on. The environment was also subject to the client's own cloud security rules, which are enforced by automation and change over time. That last point comes up again further down.

The inputs were awkward too. Tender specifications arrive as attached documents in several formats, and one tender can carry several specification files. The catalog and price data live in the client's ERP and change on their own schedule.

## What I built

I led development of an AI tender analysis platform that covers that chain from start to finish. It collects public tenders, extracts the product specifications from them, matches the specifications to the client's catalog, and calculates price and margin for each bid.

<figure class="diagram">
  <div class="diagram__scroll">
    <a href="/work/ai-tender-analysis-platform/architecture.svg"><img src="/work/ai-tender-analysis-platform/architecture.svg" alt="Components inside the client's corporate AWS environment: collection batch jobs, ETL with LLM enrichment, a relational database, an automated ERP sync, a workflow engine for specification extraction and catalog matching, document and vector search, single sign-on, an API and a web app. Public procurement portals, client ERP data and a hosted LLM API sit outside." width="960" height="556" loading="lazy" decoding="async" /></a>
  </div>
  <figcaption>Main components and data flow. Open the diagram for full size.</figcaption>
</figure>

### Components

**Collection.** Scheduled batch jobs pull tender notices, bid results and procurement plans from the public procurement system and store the attached documents.

**Enrichment.** An ETL stage moves collected records into the main database. Some structured fields are not in the source data and sit inside the documents, so an LLM fills those in.

**Specification workflows.** The matching work runs on a durable workflow engine (Temporal). In plain terms, the engine remembers how far a long job has come. Each step is an activity with its own timeout and retry policy, so a failed LLM call or a slow document retries that step without restarting the whole analysis. There are three workflows:

- *Reagents.* Extract the reagent line items from the specification, match each one to the client's own catalog, and for items that do not match, look them up in a table of competitor products with known in-house equivalents.
- *Equipment.* Split the specification by item number, extract the technical specification for each item, and compare it to the specifications of the client's own equipment. A separate workflow extracts specifications from the client's own product documents and reuses the same extraction activity, so both sides of the comparison are produced the same way.
- *Cost sheets.* Build the cost sheet for a bid from the matched products, with purchase history alongside.

<figure class="diagram">
  <div class="diagram__scroll">
    <a href="/work/ai-tender-analysis-platform/shot-2-spec-analysis.webp"><img src="/work/ai-tender-analysis-platform/shot-2-spec-analysis.webp" alt="Screen design of the specification analysis tab for a tender. Summary cards show the tender budget, a list-price total and a requirement match rate of 80 percent. On the left, each requirement in the specification is listed with candidate products and a match percentage per product. On the right, the individual requirements are listed with a check or a cross. Sample data, labels in Korean, three areas covered with gray rectangles." width="1560" height="880" loading="lazy" decoding="async" /></a>
  </div>
  <figcaption>Screen design for the equipment specification analysis: candidate products per requirement with a match rate. Sample data from the design file. The tender title, one product row and the product description column are masked. Open the image for full size.</figcaption>
</figure>

**ERP sync.** An automated job refreshes the product, cost and list-price tables from the client's ERP data.

**Application.** An API and a web app give users tender search, specification analysis, bid scenarios, cost sheets and a dashboard. Sign-in goes through SAML single sign-on with the client's identity provider.

<figure class="diagram">
  <div class="diagram__scroll">
    <a href="/work/ai-tender-analysis-platform/shot-3-bid-scenarios.webp"><img src="/work/ai-tender-analysis-platform/shot-3-bid-scenarios.webp" alt="Screen design of the bid scenario tab: four scenario cards, each a table with list price, discount rate, supply price, cost, margin and margin rate per row and a total, with a bid rate below. The third scenario is active and shows an approval step with buttons. Sample data, labels in Korean, the first column of each table and the tender title covered with gray rectangles." width="1560" height="1000" loading="lazy" decoding="async" /></a>
  </div>
  <figcaption>Screen design for bid scenarios with an approval step. Sample data from the design file. The tender title and the row labels are masked. Open the image for full size.</figcaption>
</figure>

**Releases.** There are separate UAT and production environments, each with its own registry. Every build is pushed under a version tag as well as a moving tag. Why two tags? Because rolling back is then only a matter of pointing the moving tag at the previous version.

## Process

The project ran in sprints against a 26-week plan. Each sprint opened with a requirements meeting with the client for one group of screens, and screen design and review followed. A weekly status report tracked planned against actual progress for each phase. It also listed the open issues, each with a due date and a status.

### Timeline

<figure class="diagram">
  <div class="diagram__scroll">
    <a href="/work/ai-tender-analysis-platform/timeline.svg"><img src="/work/ai-tender-analysis-platform/timeline.svg" alt="Delivery timeline in 2025: sprints 3 to 6 from January to April covering search filters, specification comparison, cost sheets, project management and the dashboard; migration into the client environment in late April and May; user acceptance testing in mid to late May; go-live on 2 June; hypercare in June; dashboard releases on 30 June and 7 July." width="960" height="444" loading="lazy" decoding="async" /></a>
  </div>
  <figcaption>Dates from the weekly status reports. Open the diagram for full size.</figcaption>
</figure>

- **January 2025.** Sprint 3: tender search filters and the comparison of the client's own items against a tender specification. Work on the reagent matching algorithm starts, and we watch a change to the public procurement API.
- **February.** Sprints 4 and 5: cost sheets, project management, keyword groups, member management. The reagent and equipment analysis algorithms are built, then name-based reagent matching and the mapping of substitute and competitor products.
- **March to mid-April.** Sprint 6: dashboard requirements, bid scenario design, and analysis of the ERP data set. The specification analysis, cost sheet and scenario features are built on top of the matching work, and the ERP refresh is automated.
- **Late April to mid-May.** Migration: the database and services move into the infrastructure the client had provisioned. The UAT environment and a logging server are set up, the collection and processing batch jobs are deployed, and infrastructure permissions are configured.
- **Mid to late May.** User acceptance testing.
- **2 June.** Go-live, followed by a hypercare period with a daily check of open issues.
- **30 June and 7 July.** The dashboard ships in two patch releases.
- **June to early July.** Deliverable documents are written, reviewed and handed over.

## Problems and fixes

### Catalog matching was several problems

I started out thinking of catalog matching as one algorithm. It did not come out that way.

Reagents ended up with their own analysis and with matching on product name. Equipment ended up with specification extraction and an LLM comparison of specifications. And what about a tender that names another vendor's product? Neither approach covers that. So we also built a mapping from competitor products to in-house equivalents and a separate mapping of substitutes, each with its own data set to analyze first.

This took most of the build phase. The weekly reports show the matching algorithms as open work items from January through April, sprint after sprint, while the screens that depend on them were designed in parallel.

### The dashboard grew past the plan

Dashboard requirements came in during the last sprint, and they were larger than planned. In April we agreed with the client that the core system did not depend on the dashboard, and that it would ship as a patch within three weeks of go-live.

That date did not hold. Two things moved it.

First, issues from acceptance testing took priority, and the date moved to 30 June. Second, the dashboard was more work than estimated. It computes statistics over a large body of tender and contract data on request, with many filters, and it needed tight query optimization to be usable. We split it into two releases: the tender tab on 30 June and the project tab on 7 July.

On the code side, the dashboard queries share one filter function, so a filter does not mean one thing on one chart and another thing on the next.

<figure class="diagram">
  <div class="diagram__scroll">
    <a href="/work/ai-tender-analysis-platform/shot-1-dashboard.webp"><img src="/work/ai-tender-analysis-platform/shot-1-dashboard.webp" alt="Screen design of the tender tab of the dashboard: five summary cards for tender count, own bids, own contracts and contract amounts, a stacked bar chart of tenders per month, a donut chart of reagent versus equipment share, a top 10 list of equipment items by contract quantity, a monthly bar chart of own contract amount, a line chart of own-product share per month, and a top 10 vendor list that is covered with a gray rectangle. Sample data, labels in Korean." width="1552" height="905" loading="lazy" decoding="async" /></a>
  </div>
  <figcaption>Screen design for the tender tab of the dashboard. Sample data from the design file. The vendor ranking is masked. Open the image for full size.</figcaption>
</figure>

The cost was a dashboard that arrived five weeks after go-live. Go-live itself did not move.

### More acceptance requests than time before go-live

User acceptance testing produced 22 requests. There was not enough time before go-live to do them all, so we sorted them with the client. 12 could be fixed before go-live and were, and 10 were scheduled as patches. After go-live the patch list stood at 14 items. Requests that were enhancements were rated by priority, and the ones rated high were scheduled first after go-live.

A vulnerability scan of the new infrastructure ran in the same weeks. Its findings were patched alongside the acceptance fixes.

### A collection outage left duplicates behind

More than a year into operation, a failure on the public procurement API side stopped the scheduled collection for two days. We parked the regular jobs and backfilled the missing days with a separate one-off service.

The backfill itself worked. The damage came from run order.

The load step ran twice, once by hand and once on schedule, and the enrichment step did not run between the two. One day's attachment records were loaded twice: 5,923 duplicate rows, and 1,895 documents whose text was duplicated in the search index. The parked jobs were also not released on time, which left a second gap of two days to recollect.

The fix was a second backfill, this time in the right order, and a delete script for the duplicates. The script was prepared together with its rollback and held for approval before running. What did it cost? Several days in which recent tenders were incomplete.

### Security rules that move

This is the constraint I mentioned at the top. The client's security automation later began enforcing the newer version of the EC2 instance metadata service, the service a server asks for its own credentials. There was a deadline, and after it the automation would change resources on its own.

Most of our services ran in containers and got their AWS credentials from the instance role. A test showed that with the default network hop limit, a container could not complete the token request. Enforcing the rule as it stood would have broken document downloads and uploads.

So the order mattered. I raised the hop limit first, verified credentials from inside running containers, and only then enforced the new setting, with no downtime.

### An endpoint without an authentication check

A client security review reported an API endpoint that answered without a signed-in session. We fixed it in a day. But the report pointed at a larger cause. Authentication was checked in each endpoint, and nothing rejected a request by default. A check that someone forgot was an open endpoint.

We audited the rest of the API ourselves, found six more issues of the same family, and fixed five of them that day across a series of small releases.

The fix had a side effect. Password sign-in was the one call that has to work without a session, and it stopped working until we gave it a dedicated endpoint.

A later review of the single sign-on endpoint raised two findings. One was a false positive. Signatures were being validated, but a failed validation redirected to the same page as an unknown user, so the two looked alike from outside. We gave validation failures their own response, turned on strict validation of the sign-on message, and stopped returning stack traces in error responses.

## Quality checks and acceptance

Unit and integration test scenarios and their results were part of the deliverable set. Acceptance was the client's UAT in a dedicated environment. Each request was recorded, classified as a fix or an enhancement, and given a priority. During hypercare, open issues were checked daily.

## Result

<p class="award-callout"><strong>First place.</strong> The project won first place in the client's internal AI project competition.</p>

Client results:

- Bid revenue up 45.5%.
- Productivity up 32%.

<figure class="photo-pair">
  <div class="photo-pair__grid">
    <a href="/work/ai-tender-analysis-platform/photo-demo-1.webp"><img src="/work/ai-tender-analysis-platform/photo-demo-1.webp" alt="A presenter seated at a monitor explaining the platform to three people gathered around" loading="lazy" /></a>
    <a href="/work/ai-tender-analysis-platform/photo-demo-2.webp"><img src="/work/ai-tender-analysis-platform/photo-demo-2.webp" alt="A presenter pointing at the platform on a monitor for two onlookers, with other demo booths in the background" loading="lazy" /></a>
  </div>
  <figcaption>The platform being demonstrated to the client's staff.</figcaption>
</figure>

The platform went live on 2 June 2025 and has stayed in operation since, with the operations work I described above. Handover included the requirements, interface, table and program design documents, test scenarios and results, an implementation plan, and operator and user manuals.

## Notes

This was not the last project for this client. A second one followed: [an AI sales intelligence platform](/work/ai-sales-intelligence-platform/) for three of its sales divisions.
