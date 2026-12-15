---
title: Air-gapped LLM contract review for a global shipbuilder
summary: Contract review went from about 20 hours to 2 per contract, with under 5% of clauses missed, on a system with no external API access.
role: Led development as CTO of Cliwant
period: Proof of concept Jul to Sep 2024, main project Jan to Jul 2025
stack:
  - LLM
  - RAG
  - On-premise deployment
  - Air-gapped network
metric: "20h → 2h"
metricLabel: review time per contract
order: 1
draft: false
---
<!-- Client anonymized pending permission to name. -->

## Problem

A global shipbuilder reviews offshore contract packages (invitations to tender) that run to thousands of pages. Each package is checked against the company's risk checklist to find onerous clauses. A review took about 20 hours per contract.

The contract data could not leave the client, so the system could not call any external API.

## What I built

I led development of an LLM and RAG system that reviews a full contract package and flags onerous clauses against the client's risk checklist.

The system is deployed fully on-premise, in an air-gapped network with no external API access. Everything runs on the client's side, so contract data never leaves the client.

## Result

- Review time fell from about 20 hours to 2 per contract.
- Under 5% of clauses were missed.

## Notes

The work ran in two stages: a proof of concept from July to September 2024, then the main project from January to July 2025.

Output was tested against the client's own risk checklist, not against a formal evaluation framework.
