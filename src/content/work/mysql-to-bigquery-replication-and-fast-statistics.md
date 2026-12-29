---
title: MySQL to BigQuery replication and sub-2-second statistics
summary: Hundreds of millions of procurement records replicated automatically from MySQL to BigQuery, and statistics over 100M+ rows computed in under 2 seconds.
role: CTO of Cliwant
stack:
  - MySQL (RDS)
  - Datastream
  - BigQuery
  - OpenSearch
metric: "<2s"
metricLabel: statistics over 100M+ rows
cover: /work/mysql-to-bigquery-replication-and-fast-statistics/architecture.svg
coverAlt: Diagram of replication from MySQL to BigQuery and the three read paths behind the API
area: Cloud
order: 5
draft: false
---

## Problem

Cliwant sells procurement, budget and tender intelligence, so the product depends on a large body of procurement data. That data sits in large-scale MySQL on RDS and runs to hundreds of millions of records.

Users need statistics and reports across that data. They also need them quickly, quickly enough that analysis feels near-instant.

### Why the source database was not enough

Why not just run the statistics on MySQL? The data is already there.

The MySQL database is the system of record. Collectors and ETL jobs write to it, and the product reads individual tenders, results and contracts from it. Statistics are a different kind of read.

Take a question such as "which companies has this company bid against, and who won". It touches every bid-opening record the company appears in and joins that table to itself. Those are scans and aggregations over whole tables. They do not belong on the database that serves record lookups and takes the writes.

## What I built

**Replication.** I built automated replication of hundreds of millions of procurement records from MySQL to BigQuery through Datastream. Datastream reads changes from the source and applies them to BigQuery, so the warehouse copy follows the source and nobody has to run exports by hand.

**Statistics.** On top of the replicated data I built fast statistics features.

**BI analytics platform.** I built a BI analytics platform that computes statistics over 100M+ rows of procurement data and gives users analytics and reports.

<figure class="diagram">
  <div class="diagram__scroll">
    <a href="/work/mysql-to-bigquery-replication-and-fast-statistics/architecture.svg"><img src="/work/mysql-to-bigquery-replication-and-fast-statistics/architecture.svg" alt="Collectors and ETL write to MySQL on RDS. Datastream replicates the tables to BigQuery, which serves statistics queries. OpenSearch serves full-text search and MySQL serves record detail. The API combines the three for the product." width="960" height="460" loading="lazy" decoding="async" /></a>
  </div>
  <figcaption>Replication and the three read paths. Open the diagram for full size.</figcaption>
</figure>

### Three stores, three jobs

The API reads from three places, each for what it is good at:

- **OpenSearch** answers full-text search and returns matching record ids with facet counts.
- **MySQL** returns the full detail for those ids.
- **BigQuery** answers the analytical questions: aggregates and joins across whole tables.

Keeping the roles separate is most of the design. Search does not wait on a warehouse query, and statistics do not run on the database that takes the writes.

### What the statistics queries look like

The competitor analysis is a good example. For one company, it joins the bid-opening table to itself on the tender key to find every other company that bid on the same tenders. It then joins in the result and award tables and counts, per competitor, how often they met, who won and when they last competed. Filters for date range and tender name are passed as query parameters, not built into the SQL string.

Contract statistics need several aggregates for one screen: totals, rankings by buying agency and rankings by supplier. Those are independent queries, so the API runs them in parallel and assembles the response when all have returned. The time the user waits is the slowest query, not the sum.

One batch job sits beside the replication. Contract data is assembled from staging tables by an ETL step, and that job uploads its output to BigQuery directly once the step finishes.

I also allowed the analytics layer to be absent. If warehouse credentials are missing in an environment, the API starts without the statistics features and the other paths keep working.

<figure>
  <img src="/work/mysql-to-bigquery-replication-and-fast-statistics/statistics-view.webp" alt="A stacked bar chart from Cliwant's product showing monthly contract and award amounts over twelve months." width="1124" height="564" loading="lazy" decoding="async" />
  <figcaption>A statistics view in the Cliwant product: monthly contract and award amounts for one organization, from public procurement data. Cropped from a product walkthrough recording.</figcaption>
</figure>

## Result

- Hundreds of millions of procurement records are replicated from MySQL to BigQuery automatically.
- The BI platform computes statistics over 100M+ rows in under 2 seconds, which gives users near-instant analytics and reports.

## Notes

The source is large-scale MySQL on RDS. BigQuery holds the replicated copy that the statistics features are built on, and Datastream carries the data from one to the other.

The 100M+ rows and under 2 seconds figures describe the BI platform's statistics queries over procurement data.
