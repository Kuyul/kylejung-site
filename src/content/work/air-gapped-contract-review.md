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

## Process

### Starting point

Before the project, review meant people reading the package against a checklist of 20 items. The main project set four goals: grow the checklist from 20 items to 205, bring the share of missed clauses from under 20% to under 5% on documents that had not been used during development, suggest a revised wording for a detected clause, and give reviewers a usable interface.

The work was done with a delivery partner. I led development on our side.

### Timeline

<figure class="diagram">
  <div class="diagram__scroll">
    <a href="/work/air-gapped-contract-review/timeline.svg"><img src="/work/air-gapped-contract-review/timeline.svg" alt="Timeline of the main project in 2025: start on 1 February, first review on 27 March at 66 percent, hybrid search on 11 April at 76 percent, 80 then 93 percent on 21 April, 98 percent on 23 April, two more documents on 10 May, service development complete on 30 May, and a fifth document checked on 18 June." width="960" height="444" loading="lazy" decoding="async" /></a>
  </div>
  <figcaption>Dates and figures from the project's completion report. Open the diagram for full size.</figcaption>
</figure>

- **1 February 2025.** Work starts.
- **27 March.** First review. Vector search alone finds 66% of the answer-set passages in the first evaluation document.
- **11 April.** Hybrid search and cross-reference handling bring that to 76%.
- **21 April.** Chain-of-thought prompting brings it to 80%. Widening the scope of the questions and tuning the examples brings it to 93%.
- **23 April.** After the answer set is cleaned, the first two documents score 98% and 97%.
- **10 May.** Two more documents score 95% and 97%.
- **30 May.** Development of the review service is complete.
- **18 June.** A fifth document scores 96.5%, and the target is recorded as met.

### How each round worked

Each of the 205 checklist items got its own metadata, generated with an LLM from existing checklists: a query for similarity search, keyword dictionaries of one, two and three-word terms, an English translation of the question, context for the model, example answers for the prompt, a synonym list and an evaluation set.

We built an automatic evaluation that compares pipeline output to the answer set and reports the score, so that after a change to retrieval or prompts we could tell quickly whether it had helped. Misses were sorted by cause.

Client reviewers checked results in rounds: a first review by several people, then a second review with the reviewers together in one meeting.

## Problems and fixes

### Vector search alone missed a third of the passages

The proof-of-concept pipeline retrieved passages by embedding similarity only, and at the first review it found 66% of the answer set.

We replaced the single retriever with five that run side by side for every item: a keyword search over the per-item term dictionaries, BM25, TF-IDF, a combined BM25 and TF-IDF score, and the original vector search. Each returns its top 20 passages. The results are merged, ranked by score and deduplicated. The cost is volume: far more candidate passages reach the LLM, which is what made the precision problem below.

### Clauses that point to other clauses

A passage can be relevant only because of a section it refers to. During indexing, an LLM step now extracts the cross-references from each passage, and at search time the passages that a result refers to are added to the candidate set. Together with hybrid search, this took the first document from 66% to 76%.

### Answers that need domain knowledge

Some checklist answers are indirect. The passage does not state the risk; a reviewer who knows the domain recognizes it. Without that background the model judged these passages irrelevant. We added background context to the item metadata and moved the prompts to chain-of-thought reasoning, which brought the score to 80%.

### Questions worded too narrowly

Sorting the remaining misses showed four causes. The first was question scope: an item worded around one specific case did not match a contract that stated the general case. The second was missing domain knowledge, as above. The third was items where the risk is that a clause is absent, which a passage search cannot return. The fourth was the answer set itself.

For the first two we widened the questions and tuned the per-item examples. That took the score from 80% to 93%.

### The answer set was wrong in both directions

The answer set came from earlier human reviews, and it contained entries that were not answers. Removing them moved the score from 93% to 98%. That last step is a correction to the measurement, not a gain in the pipeline, and I count it that way.

The larger error ran the other way. The pipeline kept returning passages that were not in the answer set and that reviewers, on reading them, accepted. Over three review rounds the answer set for the first document grew from 160 passages to 205, then 222, then 282. The 122 added passages were all found by the pipeline first. The cost was reviewer time: three rounds of people reading candidate passages.

### Too many candidates for a person to read

Five retrievers produce a lot of candidates. In the report's filter table, hybrid search returned 14,313 passages with every answer among them, at a precision of 0.021. No reviewer reads that.

The first LLM pass, a yes or no on relevance, cut the set to 733 passages at 0.980 recall and 0.495 precision. We then tried a stricter filter that also required a top-two rerank position. It reached 0.645 precision with 312 passages, but recall fell to 0.823, so we did not use it. The configuration we kept returns 729 passages at 0.976 recall and 0.498 precision. The price of making the output readable was a little over two points of recall.

### Reviewers did not agree on what counts

One reviewer accepted a passage that only gave background. Another accepted only a direct answer. We did not pick a side. The rule became that a passage useful to any reviewer is shown. The model grades each passage on a six-level relevance scale, and the review app lets each reviewer choose how far down the scale to look.

## Quality checks and acceptance

The acceptance figure was the share of answer-set passages found, per document, with a target of at least 95%. Five documents were scored: 98%, 97%, 95%, 97% and 96.5%. The answer sets were the client's own, corrected through the review rounds described above.

The review app was built around how the client reviews. The left pane shows the detail of the item under review in place of the PDF, a filter shows only items not yet reviewed, results can be narrowed by the model's relevance grade, and a finished review exports to a spreadsheet.

## Result

- Review time fell from about 20 hours to 2 per contract.
- Under 5% of clauses were missed.
- The checklist grew from 20 items to 205.

The third goal, suggesting revised wording for a detected clause, reached a proof of concept only. On 32 test cases it judged 29 correctly. The report marks it as needing more research, and it was not part of the accepted system.

## Notes

The work ran in two stages: a proof of concept from July to September 2024, then the main project in the first half of 2025.

Evaluation was against answer sets built from the client's own checklist reviews, not against a public benchmark or an off-the-shelf evaluation framework. Reviewer verdicts recorded in the app gave a second record of which results people accepted.

The data flow diagram and the step list under it describe the proof of concept. The main project kept that shape and changed retrieval and the LLM stages as described under Problems and fixes.
