---
title: AI tender analysis platform for a life-sciences company
summary: The client saw 45.5% more bid revenue and 32% higher productivity, on a platform that runs in its own corporate AWS environment.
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
cover: /work/ai-tender-analysis-platform/architecture.svg
coverAlt: Component diagram of the tender analysis platform inside the client's AWS environment
order: 2
draft: false
---
<!-- Client anonymized pending permission to name. -->

## Problem

The Korean arm of a global life-sciences company bids on public tenders. Each bid involves the same chain of work: find the relevant tenders, read the product specifications out of the tender documents, match those specifications to products in the company's catalog, and work out price and margin.

### Constraints

The platform had to run inside the client's corporate AWS environment and meet its security standards. The client provided the account. Sign-in had to go through the client's single sign-on, and the environment was subject to the client's own cloud security rules, which are enforced by automation and change over time.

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

**Enrichment.** An ETL stage moves collected records into the main database and uses an LLM to fill in the structured fields that the source data leaves inside the documents.

**Specification workflows.** The matching work runs on a durable workflow engine (Temporal). Each step is an activity with its own timeout and retry policy, so a failed LLM call or a slow document retries that step without restarting the whole analysis. There are three workflows:

- *Reagents.* Extract the reagent line items from the specification, match each one to the client's own catalog, and for items that do not match, look them up in a table of competitor products with known in-house equivalents.
- *Equipment.* Split the specification by item number, extract the technical specification for each item, and compare it to the specifications of the client's own equipment. A separate workflow extracts specifications from the client's own product documents and reuses the same extraction activity, so both sides of the comparison are produced the same way.
- *Cost sheets.* Build the cost sheet for a bid from the matched products, with purchase history alongside.

**ERP sync.** Product, cost and list-price tables are refreshed from the client's ERP data by an automated job.

**Application.** An API and a web app give users tender search, specification analysis, bid scenarios, cost sheets and a dashboard. Sign-in goes through SAML single sign-on with the client's identity provider.

### The hard parts

**The dashboard was a query problem.** Dashboard requirements grew during the project. The dashboard computes statistics over a large body of tender and contract data on request, with many filters that have to behave the same way on every chart, and it needed tight query optimization to be usable. We agreed with the client to go live with the core system and ship the dashboard as patches after go-live, in two releases. On the code side, the dashboard queries share one filter function, so a filter does not mean one thing on one chart and another thing on the next.

**Security rules that move.** The client's security automation later began enforcing the newer version of the EC2 instance metadata service. Most of our services ran in containers and got their AWS credentials from the instance role, and a test showed that with the default network hop limit, a container could not complete the token request. Enforcing the rule as it stood would have broken document downloads and uploads. I raised the hop limit first, verified credentials from inside running containers, and only then enforced the new setting, with no downtime.

**Releases a client can roll back.** There are separate UAT and production environments, each with its own registry. Every build is pushed under a version tag as well as a moving tag, so rolling back is a matter of pointing the moving tag at the previous version.

### Delivery

The project ran in sprints against a 26-week plan, with weekly status reports to the client that tracked planned against actual progress for each phase. During user acceptance testing, issues and the enhancements the client rated critical or high took priority over new work, which is what moved the dashboard to the post-go-live patches.

## Result

Client results:

- Bid revenue up 45.5%.
- Productivity up 32%.

## Notes

A second project for the same client followed: an AI sales intelligence platform that turns market signals (government R&D projects, tenders, news and research papers) into next-best-action recommendations for three sales divisions. That one is deployed on the client's on-premise servers, with client data kept inside its network, and was taken through user acceptance testing and hypercare.
