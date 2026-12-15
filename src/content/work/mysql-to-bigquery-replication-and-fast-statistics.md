---
title: MySQL to BigQuery replication and sub-2-second statistics
summary: Hundreds of millions of procurement records replicated automatically from MySQL to BigQuery, and statistics over 100M+ rows computed in under 2 seconds.
role: CTO of Cliwant
stack:
  - MySQL (RDS)
  - Datastream
  - BigQuery
metric: "<2s"
metricLabel: statistics over 100M+ rows
order: 5
draft: false
---

## Problem

Cliwant sells procurement, budget and tender intelligence, so the product depends on a large body of procurement data. That data sits in large-scale MySQL on RDS and runs to hundreds of millions of records.

Users need statistics and reports across that data, and they need them quickly enough that analysis feels near-instant.

## What I built

**Replication.** I built automated replication of hundreds of millions of procurement records from MySQL to BigQuery through Datastream.

**Statistics.** On top of the replicated data I built fast statistics features.

**BI analytics platform.** I built a BI analytics platform that computes statistics over 100M+ rows of procurement data and gives users analytics and reports.

## Result

- Hundreds of millions of procurement records are replicated from MySQL to BigQuery automatically.
- The BI platform computes statistics over 100M+ rows in under 2 seconds, which gives users near-instant analytics and reports.

## Notes

The source is large-scale MySQL on RDS. BigQuery holds the replicated copy that the statistics features are built on, and Datastream carries the data from one to the other.

The 100M+ rows and under 2 seconds figures describe the BI platform's statistics queries over procurement data.
