---
title: Cutting AWS run-rate after a product sunset
summary: With the billing API blocked by a reseller's payer account, the monthly run-rate was rebuilt from inventory and list prices, then cut by an estimated 30% without downtime, by consolidating EKS nodegroups, leaving extended support, moving the database to Single-AZ and removing retired stacks.
role: CTO of Cliwant
period: Nov to Dec 2026
stack:
  - EKS
  - RDS for MySQL
  - OpenSearch
  - EC2
  - Savings Plans
  - Prometheus
metric: "30%"
metricLabel: estimated monthly run-rate cut
cover: /work/cutting-aws-run-rate-after-a-product-sunset/savings-waterfall.svg
coverAlt: Waterfall chart of the estimated monthly AWS run-rate falling from 8,540 to 5,986 US dollars, with planned further steps in outline
area: Cloud
order: 3
draft: false
---

## Problem

In November 2026 Cliwant retired a product line. Several secondary stacks in the same AWS account were no longer needed. My job was to reduce the platform to what the remaining workloads need: the main SaaS API, the search cluster behind it and the nightly data pipelines that feed both.

Three conditions were fixed before I started. The API could not go down. The data pipelines stay as they are. The build server and the cluster-management server stay.

## Measuring without a bill

The first question was a simple one. What does the account cost?

I could not answer it from billing data. The account is a linked account under an AWS reseller's payer account, and the payer does not allow linked accounts to use Cost Explorer. Every call failed with AccessDenied: cost and usage, reservation utilization and coverage, Savings Plans utilization, forecast. There was no Cost and Usage Report, no billing metric in CloudWatch, and Budgets belongs to the payer.

So I rebuilt the run-rate from the other side. If I could not see the bill, I could still count what was running and look up what it costs:

1. Inventory from the service APIs: EC2, RDS, OpenSearch, EKS, load balancers, network interfaces with public addresses, EBS volumes and snapshots, ECR image sizes.
2. Measured volumes from CloudWatch: S3 bytes per bucket and storage class, NAT gateway bytes, log ingestion.
3. On-demand list prices for the region from the Pricing API, at 730 hours a month.
4. Commitments read from the services themselves: `describe-reserved-db-instances`, the OpenSearch reserved instance API and `describe-savings-plans`.

This matters for how you read the rest of the page. Every figure here is an estimated list-price run-rate. It leaves out tax, reseller discounts and credits, support, marketplace charges, data transfer and request fees. The ECR figure is an upper bound, because image sizes count shared layers more than once.

The estimate can differ from the invoices by ten percent or more. It is good enough to rank and to compare before with after, and that is all I used it for.

## Where the money went

At the 18 November inventory the run-rate was about $7,060 a month. Five lines made up 87% of it.

| Service | Configuration | USD / month |
|---|---|---:|
| RDS | MySQL on db.m7g.2xlarge, 8,000 GB gp3 with about 5,000 GB used, two small instances of secondary products | 2,270 |
| OpenSearch | 6 r7g.large data nodes, 3 m7g.large dedicated masters, three zones with standby, 4,800 GB provisioned and 2,700 GB used | 1,970 |
| EC2 instances | 5 EKS nodes and 4 other servers | 1,120 |
| EKS control plane | Kubernetes 1.33, in extended support at $0.60 an hour | 440 |
| S3 | 18 TB, mostly Intelligent-Tiering | 350 |
| NAT gateway | About 100 GB a day | 230 |
| Load balancers | 8 | 145 |
| ECR | 46 repositories, 2,743 images | 125 |
| EBS and snapshots | | 115 |
| Public IPv4 | 23 addresses | 85 |
| Fargate, VPN, logs, other | | 220 |

<figure class="diagram">
  <div class="diagram__scroll">
    <a href="/work/cutting-aws-run-rate-after-a-product-sunset/run-rate-by-service.svg"><img src="/work/cutting-aws-run-rate-after-a-product-sunset/run-rate-by-service.svg" alt="Horizontal bar chart of the estimated monthly run-rate by service on 18 November, led by RDS at 2,270 and OpenSearch at 1,970 US dollars" width="960" height="654" loading="lazy" decoding="async" /></a>
  </div>
  <figcaption>Estimated run-rate by service at the 18 November inventory.</figcaption>
</figure>

A first round of changes on 12 November was already in that number. Before it, the same method gives about $8,540.

## Plan and sequencing

The second question was how much of the run-rate could move at all.

The service APIs showed three commitments, all without upfront payment. In plain terms, they bill every hour until they end, whether the capacity is used or not.

| Commitment | Covers | USD / month | Ends |
|---|---|---:|---|
| RDS reserved instance | db.m7g.2xlarge MySQL, Multi-AZ | 1,054 | Oct 2027 |
| OpenSearch reserved instances | 6 data nodes, 3 masters, and 2 nodes nothing was using | 1,116 | Dec 2026 |
| Compute Savings Plan | $0.50 an hour across EC2, Fargate and Lambda | 365 | Apr 2028 |

With the reserved rates applied, about $2,535 of a $6,370 run-rate was fixed. I could not change that part, whatever I did. That split set the order of work.

- **No commitment, no dependency: do first.** EKS extended support, retired stacks, idle load balancers and addresses.
- **Database: change storage, not the instance.** The instance charge is fixed until October 2027. Multi-AZ bills storage in two zones, so storage is where the saving was.
- **Search: wait for the expiry.** Shrinking the cluster in November would have saved nothing, and each configuration change is a blue/green deployment that runs double the nodes for hours. So I planned the right-size for the December expiry, not before it.
- **Compute: mind the floor.** The Savings Plan covers roughly the first $550 of on-demand EC2 a month. Running the batch node only at night looked like $205 at list price, but about $98 on the bill.

<figure class="diagram">
  <div class="diagram__scroll">
    <a href="/work/cutting-aws-run-rate-after-a-product-sunset/commitments-and-sequencing.svg"><img src="/work/cutting-aws-run-rate-after-a-product-sunset/commitments-and-sequencing.svg" alt="Timeline from November 2026 to April 2028 with the three commitments as bars and the actions ordered against their end dates" width="960" height="486" loading="lazy" decoding="async" /></a>
  </div>
  <figcaption>Commitments and the order of work.</figcaption>
</figure>

## Execution

### Nodegroups, sized from measured usage

The cluster started with four nodegroups and eight nodes: three m5.large, two m5.xlarge, two m5.2xlarge and one m7i.large.

On 12 November I replaced them with three managed nodegroups on m8i instances with five nodes. I sized the batch group from 30 days of CloudWatch CPU. One of its two m5.2xlarge nodes averaged 5.8% with a median of 1.2%, and sat idle twelve hours a day.

CPU was not the limit, though. Memory was. One nightly job requests 24 Gi, with a measured peak of 22.6 GiB. Two 16 GiB nodes could not run it, so the group became a single m8i.2xlarge. That took the batch tier from $689 to $380 a month.

On 18 November, after the retired workloads were gone, I merged the two service nodegroups into one group of two m8i.xlarge across two zones. I removed Karpenter in the same step. It had been unable to launch nodes for two months while reserving 2 CPU and 2 GiB. The cluster went from five nodes to three, and 76 probe samples taken during the move returned no errors.

### Leaving EKS extended support

Extended support is what AWS charges to keep running an old Kubernetes version. I upgraded the control plane from 1.33 to 1.37 on 18 November in four hops of five to seven minutes each. The add-ons and a rolling replacement of two nodegroups followed. That moved the cluster from $0.60 to $0.10 an hour.

Did the API stay up? I probed it throughout: 524 samples, none failed.

### Database: Single-AZ now, storage shrink planned

I converted the main database from Multi-AZ to Single-AZ on 12 November with `modify-db-instance --no-multi-az --apply-immediately`. It took four minutes. I probed the API every 30 seconds and checked its logs for database errors. There were none.

Storage of 8,000 GB and provisioned throughput had been billed in two zones, so this change took $2,187 down to $1,094.

It was not free, and I accepted the trade-off knowingly. There is no automatic failover, and recovery is point-in-time restore from seven days of backups.

The next step is planned, not done. I want to shrink the volume from 8,000 to 6,000 GB and throughput from 1,000 to 500 MB/s with an RDS blue/green deployment, for about $310 a month.

The plan pins the engine version and instance class on the green side. It creates green ahead of a weekend, because the copy takes hours to a day. It switches over on a weekend afternoon, outside the 00:00 to 10:00 pipeline window. The switchover pauses writes for about a minute. The unused half of the Multi-AZ reservation covers the green instance while both run.

### Workload inventory: what was removed and what stayed

Before removing anything, I needed to know what each workload was for and what it cost.

I listed every Deployment, StatefulSet and CronJob with its requests, five days of measured CPU and memory from Prometheus, 14 days of load balancer request counts, and a share of node cost: the larger of CPU request times the price per vCPU and memory request times the price per GiB. I then classed each one as needed to serve, data pipeline, operations tool, separate product or dead.

Removed on 18 November:

- Three separate stacks: a Fargate service with its PostgreSQL database, load balancer, CDN distribution and VPC, a host with a small MySQL database, and a demo stack with an in-cluster SQL Server. Each database and volume got a final snapshot first.
- Collection jobs for two overseas markets, the development API, and 164 suspended CronJobs.
- Six of eight load balancers. Two had no traffic. Two were merged into the main load balancer's ingress group after a check that every host returned the same response before DNS moved.
- Public IPv4 addresses went from 23 to 4. Two unattached Elastic IPs were released after all hosted zones were searched for references.
- 1.3 TB of S3 from the retired product went to a Deep Archive lifecycle rule.

Kept: the remaining 33 CronJobs, most of them data pipelines, the build and management servers, and the VPN.

I did not delete anything I could not bring back. Every deleted object has a restore manifest and a before-state export on file.

### Registry, snapshots, NAT and a second cloud

- **ECR.** Only 6 of 46 repositories had a lifecycle policy. I first tagged images used by running workloads or named in a restore manifest with `keep-`. The policy keeps those, expires untagged images after a day and keeps the last ten per repository, or the last one for retired products. Each of 36 repositories went through a lifecycle preview. I applied the policy only where the preview contained no protected image.
- **Snapshots.** I deleted superseded snapshots, a stopped host and its image.
- **NAT.** This one went the wrong way. Moving the nodes into private subnets raised NAT traffic from about 16 to about 100 GB a day, which costs about $159 a month. The account had no VPC endpoints. An S3 gateway endpoint, which is free, is the planned fix.
- **GCP.** On 15 December I cleaned up a leftover project: one VM that had run for over a year with no known owner, and a stopped VM whose 200 GB disk was still billed. I deleted both with their disks. A 48% rise in that bill looked like growing usage. It turned out to be credits shrinking.

<figure class="diagram">
  <div class="diagram__scroll">
    <a href="/work/cutting-aws-run-rate-after-a-product-sunset/footprint-before-after.svg"><img src="/work/cutting-aws-run-rate-after-a-product-sunset/footprint-before-after.svg" alt="Before and after of the platform footprint: nodegroups, control plane support tier, database, search cluster, load balancers and separate stacks" width="960" height="676" loading="lazy" decoding="async" /></a>
  </div>
  <figcaption>Footprint in early November and on 18 November.</figcaption>
</figure>

## Problems and fixes

- **Add-ons three minor versions behind.** kube-proxy, the VPC CNI and CoreDNS were still at their 1.30-era versions and blocked the upgrade. I brought them up to date first, the CNI one minor version at a time.
- **A missing policy on the node role.** Newer VPC CNI versions call an EC2 API the shared node role did not allow, and the plugin crash-looped on the first upgraded node. I cordoned the node, attached the managed CNI policy and resumed the rollout. No traffic was affected.
- **A single-replica database on the batch node.** Draining it restarted the identity provider's database for 61 seconds. I deliberately left the batch nodegroup one minor version behind, to be upgraded in a quiet window with the image pulled in advance.
- **Metrics lost on every drain.** Prometheus stored data on an emptyDir, so each node replacement erased the history my sizing depended on. It now has a 20 GiB volume and 14 days of retention.
- **A reservation that hides a saving.** After Single-AZ, half of the Multi-AZ reservation is unused. The instance line on the bill does not move. Only the storage line does.
- **Deletes blocked by their own safeguards.** A backup vault lock, deletion protection on log groups and termination protection each had to be lifted first, in order.

## Result

| Change | Before | After | Saving, USD / month |
|---|---|---|---:|
| First round, 12 Nov: database storage Single-AZ (−1,094), nodes 8 → 5 on m8i (−342), idle host stopped (−190), NAT increase (+159) | 8,540 | 7,060 | −1,480 |
| EKS extended → standard support | 438 | 73 | −365 |
| Nodegroups merged, 5 → 3 nodes | 950 | 760 | −190 |
| Fargate stack removed | 220 | 4 | −216 |
| Agent host and database removed | 125 | 7 | −118 |
| Demo stack load balancer, addresses, volume | | | −36 |
| Two idle load balancers | 50 | 0 | −50 |
| Two load balancers merged into one | 55 | 0 | −55 |
| Retired product leftovers | 40 | 3 | −37 |
| Unattached Elastic IPs | 7 | 0 | −7 |
| **Total** | **8,540** | **5,986** | **−2,554 (−30%)** |

The components of the first round are rounded and sum to within $15 of its total. What remains after a removal is the cost of the snapshots I kept.

<figure class="diagram">
  <div class="diagram__scroll">
    <a href="/work/cutting-aws-run-rate-after-a-product-sunset/savings-waterfall.svg"><img src="/work/cutting-aws-run-rate-after-a-product-sunset/savings-waterfall.svg" alt="Waterfall chart from 8,540 US dollars a month before 12 November to 5,986 on 18 November, with planned further steps for the search cluster, database storage and node size in outline" width="960" height="600" loading="lazy" decoding="async" /></a>
  </div>
  <figcaption>Savings from the starting run-rate to 18 November, with planned steps in outline.</figcaption>
</figure>

Not counted in the total: the ECR policy, whose effect arrives as images expire, about $21 of snapshot cleanup, and the GCP project.

**Done**

- Run-rate model and commitment inventory
- Nodegroups 8 → 5 → 3 nodes, on current instance types
- EKS on standard support
- Database Single-AZ
- Three separate stacks removed, with final snapshots
- Load balancers 8 → 2, public IPv4 23 → 4
- ECR lifecycle on 36 repositories
- GCP leftovers deleted

**Remaining, planned**

- Search cluster from 9 to 3 nodes at the reservation expiry: about −$815 against the reserved rate, about −$1,000 against on-demand
- Database storage shrink by blue/green: about −$310
- Service nodes from xlarge to large after a week of usage data: about −$190
- Batch node on a schedule or scale-to-zero: about −$98 on the bill
- S3 gateway endpoint for NAT traffic
- Log retention and dev bucket cleanup: about −$50

**Fixed until they end:** the RDS reservation to October 2027 and the Savings Plan to April 2028, together $1,419 a month.

## Timeline

| Date | Work |
|---|---|
| 12 Nov 2026 | Nodegroups replaced, 8 → 5 nodes. Database to Single-AZ. Idle host stopped |
| 18 Nov 2026 | Run-rate rebuilt from inventory. Commitments read from service APIs. EKS 1.33 → 1.37. Workload inventory. Retired stacks removed. Nodegroups 5 → 3. Load balancers 8 → 2. ECR lifecycle |
| 18 Nov 2026 | Plans set: database storage shrink on a weekend, search right-size at the December expiry |
| 15 Dec 2026 | GCP leftovers deleted |
