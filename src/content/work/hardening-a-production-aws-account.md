---
title: "Hardening a production AWS account: audit to remediation"
summary: A read-only audit of a production AWS account and its EKS cluster, then four weeks of remediation. Admin servers and worker nodes came off the internet, a shared admin key was retired for MFA-gated roles, and VPN access moved to per-user single sign-on.
role: CTO of Cliwant
period: Nov to Dec 2026
stack:
  - AWS IAM
  - EKS
  - GuardDuty
  - CloudTrail
  - Client VPN
  - Keycloak (SAML)
metric: "0"
metricLabel: IAM users with standing admin rights
cover: /work/hardening-a-production-aws-account/network-exposure-before-after.svg
coverAlt: Before and after diagram of admin servers and worker nodes moving from public subnets into private subnets behind a VPN and an internal load balancer
area: Cloud
order: 4
draft: false
---

## Problem

I think of this as platform work first. The goal was a production account the team could keep operating, and fixing access and exposure was part of that.

Cliwant runs its main SaaS product, a secondary product and nightly data pipelines in one AWS account: an EKS cluster, RDS for MySQL, an OpenSearch domain, S3 and a few EC2 servers. The account had grown for three years, and its IAM setup had never been audited.

In early November 2026 GuardDuty started reporting port probes and SSH brute-force attempts against internet-facing instances. On 6 November a security group rule that opened the cluster nodes to any address was found and removed. I ran a full audit the same afternoon. I wanted a baseline before changing anything else.

## Audit

The audit was read-only. I looked and changed nothing: `describe`, `list` and `get` calls on the account, `kubectl get`, `describe` and `logs` on the cluster, and HTTP requests from outside.

It ran as two tracks in parallel, account level and cluster level, and I merged the two reports into one prioritized plan. Every action in that plan carries a "what could break" column, filled in before any change was made.

| Area | What was inspected |
|---|---|
| Network | Every security group with an any-address ingress rule that is attached to something, public IPs, load balancer listeners. Reachability of 19 NodePorts tested from outside |
| IAM | 32 users, age and last use of every access key, every path to `AdministratorAccess`, roles, instance profiles, password policy, MFA |
| Detection | CloudTrail trail and log bucket settings, GuardDuty findings, access key use by source address and user agent |
| EKS | API endpoint access, control plane logging, `aws-auth` and access entries, cluster-admin subjects, node versions, instance metadata settings |
| Cluster config | ConfigMaps and Secrets scanned for credential-shaped keys |
| DNS and S3 | Records pointing at addresses the account does not own, public access settings per bucket |

The audit found no sign of an active compromise. It also had a limit, and the report said so. CloudTrail and GuardDuty had been enabled only days earlier, so nothing could be said about the time before that.

## Findings

The table lists the findings that were closed in the period covered here.

| Severity | Finding | Closed by |
|---|---|---|
| Critical | One long-lived admin access key, three years old and without MFA, shared by people, laptops and the cluster-management server | Usage traced, each consumer moved, key deactivated, shared user removed |
| Critical | Cluster-management server with every port open to the internet and an instance role with `AdministratorAccess` | Rebuilt in a private subnet. Instance role reduced to Systems Manager only |
| Critical | An unused role with `AdministratorAccess` that any EC2 instance could assume, still mapped to `system:masters` in the cluster | Role deleted, `aws-auth` entry removed |
| High | Build server with SSH and Jenkins ports open to any address, served over plain HTTP | Rebuilt in a private subnet behind an internal load balancer with HTTPS |
| High | Three more legacy roles with `AdministratorAccess`, two of them never used. A deleted user still mapped as cluster admin | Roles deleted, mapping removed |
| High | EKS API endpoint open to any address | Private access enabled, public access limited to an allowlist |
| High | Worker nodes on old machine images and Kubernetes 1.30 kubelets | All nodegroups replaced on Amazon Linux 2023 at the control plane version |
| Medium | Five of eight worker nodes with public IPs | All nodes in private subnets |
| Medium | A stopped jump host whose role was still cluster admin | Access entry deleted, host terminated |
| Found during the work | VPN access through one shared client certificate whose CA key was lost, so it could not be revoked | Per-user SAML sign-on. Old endpoint deleted |

## Remediation

### Admin servers off the internet

**Problem.** The build server (Jenkins) and the cluster-management server (Rancher) sat in public subnets with public addresses. GuardDuty reported SSH brute-force attempts against both. Who was actually visiting them? In seven days the build server's load balancer answered 22,700 requests with a 4xx and 249 with a 2xx. Almost all of its traffic was scanners.

**Constraint.** Both servers had to keep working, so I checked the inbound dependencies first.

- Build server: do webhooks come in from the source host? The job configuration said no. 20 of 21 multibranch projects used periodic scans, and of 1,946 recorded builds 1,878 came from branch indexing, 68 were manual and none came from a webhook. Only outbound access was needed, which a NAT gateway provides.
- Management server: its cluster agents dial out from EKS over a WebSocket. Nothing dials in. Two things had to reach it afterwards: the agents and the engineers.
- TLS: the management server renewed its own certificate on the host. Behind a load balancer it would use a managed certificate, and its `--no-cacerts` flag had to stay so the agents would not pin a private CA.

**Change.** I imaged each server and relaunched it in a private subnet of the cluster VPC with no public IP and no SSH. Shell access is Systems Manager Session Manager only, and IMDSv2 is required. One internal load balancer serves both by host name with HTTPS, and redirects HTTP. It accepts connections only from the VPC and the VPN client range. The instances accept connections only from the load balancer. I then pointed DNS at the internal load balancer. I stopped the old instances, kept them for a seven-day rollback window, then terminated them.

**Verified.** Before the DNS change, a temporary pod inside the cluster requested both sites through each load balancer node with `curl --resolve` and checked status and certificate. After it, the agent logs showed a reconnect, the targets were healthy and the old host saw no further connections. The management server cutover took four minutes from DNS change to stopping the old host. I kept the new build server stopped until its own cutover, because two live copies would have built the same commits twice.

<figure class="diagram">
  <div class="diagram__scroll">
    <a href="/work/hardening-a-production-aws-account/network-exposure-before-after.svg"><img src="/work/hardening-a-production-aws-account/network-exposure-before-after.svg" alt="Before and after: admin servers and worker nodes move from public subnets into private subnets, reached through a VPN and an internal load balancer" width="960" height="760" loading="lazy" decoding="async" /></a>
  </div>
  <figcaption>Network exposure before and after. Only the customer-facing load balancer stays public.</figcaption>
</figure>

### Worker nodes and the cluster endpoint

**Problem.** Five of eight nodes had public IPs, and the Kubernetes API endpoint answered any address.

**Constraint.** This could not be a simple move. Pods with zonal EBS volumes had to land in the same zone. The API has a PodDisruptionBudget. Two S3 bucket policies allowed the old node addresses.

**Change.** I created new managed nodegroups in private subnets only, cordoned and drained the old nodes zone by zone, and deleted the old groups. I reduced the bucket policies to the NAT gateway address. On 18 November I turned on private endpoint access and cut public access to a short allowlist. The cluster security group accepts the VPN client range on 443.

**Verified.** No node has an external IP. API probes during the drains returned no errors. `kubectl` works over the VPN through the private endpoint.

### Privileged access

**Problem.** I could not retire the shared admin key until I knew every place that used it. Turn it off too early, and something I had not found would stop working.

**The hunt.** I scanned the cluster first: 127 ConfigMaps, 51 Secrets, 863 pods and 2,060 workload objects, plus workflow templates. No hits. Then I grouped seven days of CloudTrail by source address and user agent. That left three consumers: the management server, one Mac's default CLI profile and one Windows workstation, plus the `kubectl` tokens minted from them.

**Change.** The management server got its own narrowly scoped key, and CloudTrail confirmed the switch. Its instance role went from `AdministratorAccess` to Systems Manager only. The Mac moved to a personal IAM user. Then I set the shared keys inactive, with a 24-hour rollback window, and removed the shared user. I deleted four legacy roles with `AdministratorAccess` after checking for attached instance profiles in 17 regions, CloudFormation ownership and EKS access entries.

The idea behind the replacement is simple. Nobody holds admin rights all the time. People pick them up for a limited time, and only with MFA. The model, as implemented:

- IAM users for people carry no admin or PowerUser policy. One group lets its members call `sts:AssumeRole` on the roles and manage only their own password, keys and MFA device.
- The working role has `PowerUserAccess` plus one custom policy: `iam:PassRole` only when `iam:PassedToService` is EC2, EKS, Lambda or CloudFormation, and IAM read and simulate. Its trust policy names the individual users and requires `aws:MultiFactorAuthPresent = true`. Sessions last up to 12 hours. An EKS access entry maps the role to cluster admin, so `kubectl` follows the same path.
- IAM changes go through a separate IAM-admin role with `IAMFullAccess` only, MFA required, one-hour sessions and its own CLI profile. It cannot touch EKS, EC2 or S3. The control is the MFA prompt and the hour, not the policy.
- A read-only role exists for audits.

On a laptop the default CLI profile assumes the working role from the personal key with `mfa_serial` set. The first call prompts for a code and the session is cached.

**Verified.** From the working role `iam create-user` returns AccessDenied and `kubectl get nodes` works. The raw personal key alone gets AccessDenied on `s3 ls`. When another engineer was added on 2 December, `simulate-principal-policy` confirmed the role is granted with MFA context and denied without.

<figure class="diagram">
  <div class="diagram__scroll">
    <a href="/work/hardening-a-production-aws-account/privileged-access-flow.svg"><img src="/work/hardening-a-production-aws-account/privileged-access-flow.svg" alt="Flow: an engineer with no standing rights presents MFA, assumes a role through STS and receives a time-limited working role; IAM changes use a separate role; the shared admin key is retired" width="960" height="616" loading="lazy" decoding="async" /></a>
  </div>
  <figcaption>Privileged access after the redesign.</figcaption>
</figure>

### Service credential least privilege

**Problem.** One service key carried full S3 and SQS access and was referenced by 28 workload configurations.

**Method.** What did the key really need? I established its usage from three sources: code per service, IAM Access Advisor, and nine days of CloudTrail S3 data events. The key had used four S3 actions on three buckets, and the queues had carried no messages in 14 days.

I wrote a scoped policy for 21 buckets and 4 queues with no wildcard resources, and checked it with Access Analyzer `validate-policy` and with allow and deny cases in the policy simulator.

I did not swap the policies in one step. I attached the scoped policy beside the broad policies, which changes nothing in effect, and widened the trail to log reads on every bucket for a week. An aggregation script lists any call outside the scoped set. The broad policies are detached only after that list comes back empty, S3 first and SQS a day later. Rollback is re-attaching.

Completed in this period: the usage inventory, the validated policy, the side-by-side attachment and the observation logging.

<figure class="diagram">
  <div class="diagram__scroll">
    <a href="/work/hardening-a-production-aws-account/service-credential-scoping.svg"><img src="/work/hardening-a-production-aws-account/service-credential-scoping.svg" alt="Loop of four steps: observe usage, write and test a scoped policy, attach it beside the broad policy and log for a week, then detach the broad policy" width="960" height="470" loading="lazy" decoding="async" /></a>
  </div>
  <figcaption>The scoping loop. The broad policy stays until the logs show it is not needed.</figcaption>
</figure>

### VPN: from a shared certificate to per-user sign-on

**Problem.** Everyone connected with the same client certificate, so the VPN could not tell people apart or remove one person.

**Decision path.** AWS Client VPN accepts certificates, Active Directory or SAML. I ruled out two SAML options first.

The company's existing workspace identity provider rejects the non-HTTPS loopback callback that the AWS VPN client requires, and the check is enforced on the server side. IAM Identity Center was not usable either. The account belongs to a billing partner's AWS organization, where only an account-level instance is available, and that type cannot host a custom SAML application. Managed Active Directory would have added a fixed monthly cost for seven users.

I chose a self-hosted Keycloak on the existing cluster.

**Change.** Keycloak runs as a Deployment with PostgreSQL on an encrypted volume, behind the existing public load balancer. Its admin console is limited by source address. Self-registration is off and brute-force protection is on. A new Client VPN endpoint uses it through an IAM SAML provider. The authorization rule admits one group, the tunnel is split so only the VPC range is routed, sessions end after 12 hours and connections are logged.

Seven personal accounts replaced the shared profile. I deleted the old endpoint, which is what invalidated the shared certificate. I created a new CA and stored its key in Secrets Manager.

**Verified.** I tested the sign-on end to end with a headless harness that drives the OpenVPN management interface through the SAML exchange, then with real logins.

<figure class="diagram">
  <div class="diagram__scroll">
    <a href="/work/hardening-a-production-aws-account/vpn-sign-in-flow.svg"><img src="/work/hardening-a-production-aws-account/vpn-sign-in-flow.svg" alt="Sequence: VPN client opens a browser, the engineer signs in to the identity provider, the signed SAML assertion returns through the loopback address to the client, the VPN endpoint validates it, applies the group rule and opens the tunnel" width="960" height="640" loading="lazy" decoding="async" /></a>
  </div>
  <figcaption>VPN sign-in through the identity provider.</figcaption>
</figure>

### Third-party access review

On 3 December a supplier with access to the account reported a breach on its side. I reviewed that supplier's path into the account the same day, and again after a second notice.

The path is one cross-account role: read-only, with explicit denies on S3 object reads, DynamoDB data and ECR pulls, and one-hour sessions. No access key had ever been issued to the supplier.

I checked about 400,000 CloudTrail events across 17 regions for the incident window. The supplier role had not been assumed inside it, and every key creation, function change and secret read in the window belonged to a known engineer on an MFA session.

### Logging and retention

The account has one multi-region CloudTrail trail with log file validation. Its bucket is private, versioned and TLS-only, moves logs to infrequent access after 30 days and keeps them 400 days. I removed two extra trails that belonged to a retired stack. I reviewed retention on 27 November and kept it at 400 days.

## Problems and fixes

Not all of this went smoothly. These are the things that broke, and what I changed afterwards.

- **A dead node address in application config.** After one nodegroup was replaced, API p90 latency rose to about 12 seconds for 15 hours. Seventeen ConfigMaps pointed the log forwarder at the private IP of a node that no longer existed, and the logger blocked on every request. The fix was a ClusterIP Service with a stable DNS name and a restart. My rule since then: search cluster config for node addresses before replacing nodes.
- **A shared node role stripped by tooling.** Deleting an old nodegroup with `eksctl` made CloudFormation detach the managed policies of a role two other nodegroups shared. Image pulls failed for about five minutes until the policies were re-attached. I now remove stacks that own a shared role only with the role retained.
- **SAML response rejected.** The first VPN login failed with "credentials received were incorrect". Keycloak's default `role_list` client scope added several role attributes that AWS does not accept. Removing that scope fixed it. AWS had also refused the identity provider metadata until `WantAuthnRequestsSigned` was set to false.
- **A permission change that surprised its owner.** Removing the admin policy from a user left that user's console almost empty, and the policy was put back by hand. I redid the rollout in two phases: first add the roles, trust and group, then remove user policies only after each person had confirmed the role path.
- **Locked out by an allowlist.** The cluster endpoint allowlist held one laptop address. The address changed and `kubectl` stopped. The default path became VPN plus the private endpoint.
- **Identity provider blip during a drain.** Evicting the Keycloak pod gave about 30 seconds of errors on the sign-in page. It is now moved with a cordon and a surge rollout, and has a `preStop` delay.

## Result

| | Before | After |
|---|---|---|
| Admin servers reachable from the internet | 2 | 0 |
| Worker nodes with a public IP | 5 of 8 | 0 |
| Kubernetes API endpoint | Any address | Private, plus a short allowlist |
| IAM users with standing admin rights | 5 | 0 |
| Legacy roles with `AdministratorAccess` | 4 | Deleted |
| Admin rights | Long-lived key, no MFA | MFA-gated role, 12-hour limit. IAM changes on a separate one-hour role |
| VPN identity | One shared certificate | 7 personal accounts, one group, connection log |
| Shell access to admin servers | SSH from any address | Session Manager only |

## What stays open by design

Not everything was closed, and that is on purpose. Each of these stays open for a reason.

- The customer-facing load balancer, which also serves the identity provider's sign-in page. VPN sign-in has to be reachable before the VPN is up.
- Outbound traffic through one NAT gateway.
- The supplier's read-only role, which the billing and support arrangement needs.
- A restricted public endpoint for the cluster, as a fallback to the VPN path.
- The build and management servers themselves. They are still needed, and are now private.

## Timeline

<figure class="diagram">
  <div class="diagram__scroll">
    <a href="/work/hardening-a-production-aws-account/timeline.svg"><img src="/work/hardening-a-production-aws-account/timeline.svg" alt="Timeline from 6 November to 4 December 2026: audit, key tracing, private moves and VPN sign-on, MFA roles, cluster endpoint restriction, onboarding, third-party access review" width="960" height="628" loading="lazy" decoding="async" /></a>
  </div>
  <figcaption>The work between 6 November and 4 December 2026.</figcaption>
</figure>
