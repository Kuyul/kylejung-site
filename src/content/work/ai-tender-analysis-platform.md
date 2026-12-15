---
title: AI tender analysis platform for a life-sciences company
summary: The client saw 45.5% more bid revenue and 32% higher productivity, on a platform that runs in its own corporate AWS environment.
role: Led development as CTO of Cliwant
period: Jan to Jul 2025
stack:
  - LLM
  - AWS
metric: "+45.5%"
metricLabel: client bid revenue
order: 2
draft: false
---
<!-- Client anonymized pending permission to name. -->

## Problem

The Korean arm of a global life-sciences company bids on public tenders. Each bid involves the same chain of work: find the relevant tenders, read the product specifications out of the tender documents, match those specifications to products in the company's catalog, and work out price and margin.

The platform also had to run inside the client's corporate AWS environment and meet its security standards.

## What I built

I led development of an AI tender analysis platform that covers that chain from start to finish. It:

- collects public tenders,
- extracts the product specifications from them,
- matches the specifications to the client's catalog, and
- calculates price and margin for each bid.

It runs in the client's corporate AWS environment, to the client's security standards.

## Result

Client results:

- Bid revenue up 45.5%.
- Productivity up 32%.

## Notes

A second project for the same client followed: an AI sales intelligence platform that turns market signals (government R&D projects, tenders, news and research papers) into next-best-action recommendations for three sales divisions. That one is deployed on the client's on-premise servers, with client data kept inside its network, and was taken through user acceptance testing and hypercare.
