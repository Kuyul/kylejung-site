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
cover: /work/air-gapped-contract-review/architecture.svg
coverAlt: Data flow diagram of the contract review pipeline inside an air-gapped network
order: 1
draft: false
---
<!-- Client anonymized pending permission to name. -->

## Problem

A global shipbuilder reviews offshore contract packages (invitations to tender) that run to thousands of pages. Each package is checked against the company's risk checklist to find onerous clauses. A review took about 20 hours per contract.

### Constraints

The contract data could not leave the client, so the system could not call any external API. That ruled out every hosted model and every hosted embedding or translation service. Whatever did the reading had to be installed and run inside the client's network.

The second constraint came from the task itself. A reviewer who is shown an irrelevant passage loses a minute. A reviewer who is never shown an onerous clause loses the reason for doing the review. That is why the quality figure for this project is the share of clauses missed.

## What I built

I led development of an LLM and RAG system that reviews a full contract package and flags onerous clauses against the client's risk checklist. It is deployed fully on-premise, in an air-gapped network with no external API access. Everything runs on the client's side, so contract data never leaves the client.

<figure class="diagram">
  <div class="diagram__scroll">
    <a href="/work/air-gapped-contract-review/architecture.svg"><img src="/work/air-gapped-contract-review/architecture.svg" alt="Data flow: a contract package and a risk checklist go through text extraction, chunking, a local embedding model and vector index, retrieval per checklist item, two passes through a self-hosted LLM and a review app, all inside the client's air-gapped network, with no path to external APIs." width="960" height="520" loading="lazy" decoding="async" /></a>
  </div>
  <figcaption>The pipeline as built for the proof of concept. Every component sits inside the client network. Open the diagram for full size.</figcaption>
</figure>

### How a contract moves through it

The proof of concept established the shape of the pipeline:

1. **Text extraction.** The uploaded document is converted to text with its section numbers, subsection numbers and page numbers kept.
2. **Chunking.** Text is cut along section boundaries. A section that is too long is split by paragraph up to a size cap. A second mode cuts fixed-size overlapping windows instead.
3. **Indexing.** A sentence-embedding model loaded from local disk turns each chunk into a vector, and the vectors go into an in-process vector index. Nothing is sent out to be embedded.
4. **Retrieval per checklist item.** Each checklist item carries its own search query. The index returns the closest passages for that item.
5. **Two LLM passes per passage.** The first pass asks whether the passage is relevant to the item and asks for the reason. Only passages judged relevant go to the second pass, which extracts the clause text and writes an answer to the checklist question. The second pass is spent only on passages that passed the first.
6. **Translation.** Answers are translated to Korean by a service that also runs inside the network.

The LLM is an open-weight, 70B-class Llama model served over an internal HTTP endpoint. Prompts are built per checklist item and include examples chosen for that item, so the model sees what a good answer to this particular question looks like.

### The review app

Reviewers do not read model output in a log. A web app lists documents, lets a reviewer start an analysis run on one, and shows the results grouped by checklist item. Each result keeps the section, page, the passage, the extracted clause, the model's stated reason and the Korean answer, so a reviewer can go from a flag to the page it came from. Reviewers record a verdict on each result, checklist questions can be edited in the app, and a finished run exports to a spreadsheet.

### From proof of concept to main project

The proof of concept covered about 20 defined clause types. It also showed that we could run an open-weight model on infrastructure we controlled, in place of a hosted API. The main project that followed widened the checklist to more than 200 items and delivered the system into the air-gapped environment.

## Result

- Review time fell from about 20 hours to 2 per contract.
- Under 5% of clauses were missed.

## Notes

The work ran in two stages: a proof of concept from July to September 2024, then the main project from January to July 2025.

Output was tested against the client's own risk checklist, not against a formal evaluation framework. Reviewer verdicts recorded in the app gave a second record of which results people accepted.

The pipeline description above is of the proof of concept. Retrieval and evaluation details of the main project are left out of this write-up.
