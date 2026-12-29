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
cover: /work/air-gapped-contract-review/photo-onsite-2.webp
coverAlt: Four people standing in front of a curved display wall in the client's lobby
area: AI
order: 1
draft: false
---
<!-- Client anonymized pending permission to name. -->

## Problem

A global shipbuilder reviews offshore contract packages (invitations to tender), and one package can run to thousands of pages. Someone has to check each package against the company's risk checklist and find the onerous clauses, the ones that load too much risk onto the company. A review took about 20 hours per contract.

### Constraints

The first constraint was easy to state. The contract data could not leave the client, so the system could not call any external API. That ruled out every hosted model and every hosted embedding or translation service. Whatever did the reading had to be installed and run inside the client's network.

The second constraint came from the task itself. Which is worse, showing a reviewer a passage that does not matter, or never showing them a clause that does? A reviewer who is shown an irrelevant passage loses a minute. A reviewer who is never shown an onerous clause loses the reason for doing the review. That is why the quality figure I use for this project is the share of clauses missed.

## What I built

I led development of an LLM and RAG system that reviews a full contract package and flags onerous clauses against the client's risk checklist. RAG, in plain terms, means the system first searches the document for the passages that matter and then has the model read only those.

It is deployed fully on-premise, in an air-gapped network, which is a network cut off from the outside, with no external API access. Everything runs on the client's side, so contract data never leaves the client.

<figure class="diagram">
  <div class="diagram__scroll">
    <a href="/work/air-gapped-contract-review/architecture.svg"><img src="/work/air-gapped-contract-review/architecture.svg" alt="Data flow: a contract package and a risk checklist go through text extraction, chunking, a local embedding model and vector index, retrieval per checklist item, two passes through a self-hosted LLM and a review app, all inside the client's air-gapped network, with no path to external APIs." width="960" height="520" loading="lazy" decoding="async" /></a>
  </div>
  <figcaption>The pipeline as built for the proof of concept. Every component sits inside the client network. Open the diagram for full size.</figcaption>
</figure>

### How a contract moves through it

The proof of concept gave the pipeline its shape. A contract goes through these steps:

1. **Text extraction.** The uploaded document is converted to text with its section numbers, subsection numbers and page numbers kept.
2. **Chunking.** Text is cut along section boundaries. A section that is too long is split by paragraph up to a size cap. A second mode cuts fixed-size overlapping windows instead.
3. **Indexing.** A sentence-embedding model loaded from local disk turns each chunk into a vector, and the vectors go into an in-process vector index. Nothing is sent out to be embedded.
4. **Retrieval per checklist item.** Each checklist item carries its own search query. The index returns the closest passages for that item.
5. **Two LLM passes per passage.** The first pass asks whether the passage is relevant to the item and asks for the reason. Only passages judged relevant go to the second pass, which extracts the clause text and writes an answer to the checklist question. The second pass is spent only on passages that passed the first.
6. **Translation.** Answers are translated to Korean by a service that also runs inside the network.

The LLM is an open-weight, 70B-class Llama model served over an internal HTTP endpoint. Open-weight means the model can be installed and run on machines you control, which is what the first constraint called for. Prompts are built per checklist item and include examples chosen for that item, so the model sees what a good answer to this particular question looks like.

### The review app

Reviewers should not have to read model output in a log, and here they do not. A web app lists documents, lets a reviewer start an analysis run on one, and shows the results grouped by checklist item.

Each result keeps the section, page, the passage, the extracted clause, the model's stated reason and the Korean answer, so a reviewer can go from a flag to the page it came from. Reviewers record a verdict on each result, checklist questions can be edited in the app, and a finished run exports to a spreadsheet.

### From proof of concept to main project

The proof of concept covered about 20 defined clause types. It also settled a practical question. Could we run an open-weight model on infrastructure we controlled, in place of a hosted API? We could.

The main project that followed widened the checklist to more than 200 items and delivered the system into the air-gapped environment.

## Process

### Starting point

Before the project, review meant people reading the package against a checklist of 20 items.

The main project set four goals. Grow the checklist from 20 items to 205, and bring the share of missed clauses from under 20% to under 5% on documents that had not been used during development. Suggest a revised wording for a detected clause. Give reviewers an interface they could work in.

I did not do this alone. The work was done with a delivery partner, and I led development on our side.

<figure class="photo-pair">
  <div class="photo-pair__grid">
    <a href="/work/air-gapped-contract-review/photo-onsite-1.webp"><img src="/work/air-gapped-contract-review/photo-onsite-1.webp" alt="Five people standing in the lobby of the client's office, in front of the company sign" loading="lazy" /></a>
    <a href="/work/air-gapped-contract-review/photo-onsite-2.webp"><img src="/work/air-gapped-contract-review/photo-onsite-2.webp" alt="Four people standing in front of a curved display wall in the client's lobby" loading="lazy" /></a>
  </div>
  <figcaption>On site at the client's office during the project.</figcaption>
</figure>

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

<figure class="diagram">
  <div class="diagram__scroll">
    <a href="/work/air-gapped-contract-review/shot-1-accuracy-path.webp"><img src="/work/air-gapped-contract-review/shot-1-accuracy-path.webp" alt="Chart from the completion report with four circles labeled Step 1 to Step 4: 66 percent with vector search only, 80 percent with hybrid search and chain-of-thought prompting, 93 percent after widening question scope and tuning few-shot examples, 98 percent after removing entries that were not answers from the answer set. Labels are in Korean." width="1600" height="579" loading="lazy" decoding="async" /></a>
  </div>
  <figcaption>The accuracy path on the first evaluation document, cropped from the completion report. The report groups the 76% step into the second circle. Labels are in Korean.</figcaption>
</figure>

### How each round worked

Each of the 205 checklist items got its own metadata, generated with an LLM from existing checklists: a query for similarity search, keyword dictionaries of one, two and three-word terms, an English translation of the question, context for the model, example answers for the prompt, a synonym list and an evaluation set.

How do you know whether a change helped? We built an automatic evaluation that compares pipeline output to the answer set and reports the score. After a change to retrieval or prompts, we could tell quickly whether it had helped. We also sorted the misses by cause.

Client reviewers checked results in rounds: a first review by several people, then a second review with the reviewers together in one meeting.

## Problems and fixes

### Vector search alone missed a third of the passages

The proof-of-concept pipeline found passages in one way only, by embedding similarity. Put simply, it looked for passages whose meaning sat close to the query. At the first review it found 66% of the answer set. For a tool whose whole point is not to miss clauses, that was not enough.

We replaced the single retriever with five that run side by side for every item: a keyword search over the per-item term dictionaries, BM25, TF-IDF, a combined BM25 and TF-IDF score, and the original vector search. Each returns its top 20 passages. The results are merged, ranked by score and deduplicated.

This had a cost, and the cost was volume. Far more candidate passages now reached the LLM, and that is what made the precision problem I describe below.

<figure class="photo">
  <a href="/work/air-gapped-contract-review/photo-whiteboard.webp"><img src="/work/air-gapped-contract-review/photo-whiteboard.webp" alt="One person at a whiteboard covered in keyword-frequency formulas and a numbered task list, with two others seated and listening" loading="lazy" /></a>
  <figcaption>A whiteboard session on the keyword side of retrieval: scoring terms per checklist item and cleaning the term lists.</figcaption>
</figure>

<figure class="diagram">
  <div class="diagram__scroll">
    <a href="/work/air-gapped-contract-review/shot-2-hybrid-search.webp"><img src="/work/air-gapped-contract-review/shot-2-hybrid-search.webp" alt="Flow diagram from the completion report: keyword dictionaries and a query feed four keyword retrievers (keyword search, BM25, TF-IDF, BM25 plus TF-IDF) and a vector similarity search over a vector database, each returning its top 20. The results go through fusion and deduplication, then referenced passages are added, giving the final set of chunks. Labels are partly in Korean." width="1190" height="800" loading="lazy" decoding="async" /></a>
  </div>
  <figcaption>The hybrid search stage, cropped from the completion report: five retrievers, top 20 each, fusion with deduplication, then the referenced passages are added.</figcaption>
</figure>

### Clauses that point to other clauses

A passage can be relevant only because of a section it refers to. Read on its own, it gives the search little to match on.

So during indexing, an LLM step now extracts the cross-references from each passage, and at search time the passages that a result refers to are added to the candidate set. Together with hybrid search, this took the first document from 66% to 76%.

### Answers that need domain knowledge

Some checklist answers are indirect. The passage does not state the risk. A reviewer who knows the domain simply recognizes it. The model did not have that background, so it judged these passages irrelevant.

We added background context to the item metadata and moved the prompts to chain-of-thought reasoning, where the model works through its reasoning step by step before it answers. That brought the score to 80%.

### Questions worded too narrowly

We sorted the remaining misses and found four causes.

The first was question scope: an item worded around one specific case did not match a contract that stated the general case. The second was missing domain knowledge, as above. The third was items where the risk is that a clause is absent, and a passage search cannot return something that is not there. The fourth was the answer set itself.

For the first two we widened the questions and tuned the per-item examples. That took the score from 80% to 93%.

### The answer set was wrong in both directions

We had been scoring against the answer set as if it were correct. It was not, and it was wrong in two ways.

The answer set came from earlier human reviews, and it contained entries that were not answers. Removing them moved the score from 93% to 98%. I want to be plain about that last step. It is a correction to the measurement, not a gain in the pipeline, and I count it that way.

The larger error ran the other way. The pipeline kept returning passages that were not in the answer set, and when reviewers read them, they accepted them. Over three review rounds the answer set for the first document grew from 160 passages to 205, then 222, then 282. The 122 added passages were all found by the pipeline first.

That was not free. The cost was reviewer time: three rounds of people reading candidate passages.

<figure class="diagram">
  <div class="diagram__scroll">
    <a href="/work/air-gapped-contract-review/shot-4-answer-set.webp"><img src="/work/air-gapped-contract-review/shot-4-answer-set.webp" alt="Four arrows from the completion report showing the answer set for the first document: 160 answers in the original checklist, 205 after the first review, 222 after the second, 282 after the third. Labels are in Korean." width="1520" height="540" loading="lazy" decoding="async" /></a>
  </div>
  <figcaption>Growth of the answer set over three review rounds, cropped from the completion report.</figcaption>
</figure>

### Too many candidates for a person to read

Five retrievers produce a lot of candidates. In the report's filter table, hybrid search returned 14,313 passages with every answer among them, at a precision of 0.021. Precision is the share of returned passages that are real answers. No reviewer reads that.

<figure class="diagram">
  <div class="diagram__scroll">
    <a href="/work/air-gapped-contract-review/shot-5-filter-table.webp"><img src="/work/air-gapped-contract-review/shot-5-filter-table.webp" alt="Table from the completion report with four retrieval configurations and their sample count, recall, precision and F1: hybrid 14313, 1.000, 0.021, 0.041; hybrid plus first filter 733, 0.980, 0.495, 0.660; plus rerank 312, 0.823, 0.645, 0.690; plus rerank and second filter 729, 0.976, 0.498, 0.610." width="1425" height="372" loading="lazy" decoding="async" /></a>
  </div>
  <figcaption>The filter table from the completion report, cropped to the columns discussed here. The last row is the configuration we kept.</figcaption>
</figure>

The first LLM pass, a yes or no on relevance, cut the set to 733 passages at 0.980 recall and 0.495 precision. Recall is the share of the real answers that are still in the set.

Could we cut further? We tried a stricter filter that also required a top-two rerank position. It reached 0.645 precision with 312 passages, but recall fell to 0.823, so we did not use it.

The configuration we kept returns 729 passages at 0.976 recall and 0.498 precision. The price of making the output readable was a little over two points of recall.

<figure class="diagram">
  <div class="diagram__scroll">
    <a href="/work/air-gapped-contract-review/shot-3-llm-stages.webp"><img src="/work/air-gapped-contract-review/shot-3-llm-stages.webp" alt="Flow diagram from the completion report: the final chunks go to a first LLM step that decides whether a chunk is relevant. Relevant chunks continue to answer extraction, Korean translation, relevance scoring and reranking, then a filter, and a last LLM step writes a one-line answer per question. Chunks judged not relevant are dropped. Labels are partly in Korean." width="1110" height="810" loading="lazy" decoding="async" /></a>
  </div>
  <figcaption>The LLM stages after retrieval in the main project, cropped from the completion report. The first step is the yes or no relevance filter.</figcaption>
</figure>

### Reviewers did not agree on what counts

One reviewer accepted a passage that only gave background. Another accepted only a direct answer. Which of them was right?

We did not pick a side. The rule became that a passage useful to any reviewer is shown. The model grades each passage on a six-level relevance scale, and the review app lets each reviewer choose how far down the scale to look.

## Quality checks and acceptance

The acceptance figure was the share of answer-set passages found, per document, with a target of at least 95%. Five documents were scored: 98%, 97%, 95%, 97% and 96.5%. The answer sets were the client's own, corrected through the review rounds I described above.

<figure class="photo">
  <a href="/work/air-gapped-contract-review/photo-review-session.webp"><img src="/work/air-gapped-contract-review/photo-review-session.webp" alt="Six people around a meeting table with a monitor at one end, talking and laughing" loading="lazy" /></a>
  <figcaption>A working session with the client's team.</figcaption>
</figure>

The review app was built around how the client reviews, not the other way around. The left pane shows the detail of the item under review in place of the PDF. A filter shows only items not yet reviewed. Results can be narrowed by the model's relevance grade, and a finished review exports to a spreadsheet.

## Result

- Review time fell from about 20 hours to 2 per contract.
- Under 5% of clauses were missed.
- The checklist grew from 20 items to 205.

One goal was not met in full. The third goal, suggesting revised wording for a detected clause, reached a proof of concept only. On 32 test cases it judged 29 correctly. The report marks it as needing more research, and it was not part of the accepted system.

## Notes

The work ran in two stages: a proof of concept from July to September 2024, then the main project in the first half of 2025.

We evaluated against answer sets built from the client's own checklist reviews, not against a public benchmark or an off-the-shelf evaluation framework. Reviewer verdicts recorded in the app gave a second record of which results people accepted.

The data flow diagram and the step list under it describe the proof of concept. The main project kept that shape and changed retrieval and the LLM stages as described under Problems and fixes.
