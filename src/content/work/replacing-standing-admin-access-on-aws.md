---
title: Replacing standing admin access on AWS
summary: Standing admin rights and shared VPN credentials replaced with MFA-gated, time-limited role assumption and per-user single sign-on.
role: CTO of Cliwant
stack:
  - AWS IAM
  - MFA
  - SAML SSO
  - VPN
metric: "0"
metricLabel: standing admin rights
cover: /work/replacing-standing-admin-access-on-aws/architecture.svg
coverAlt: Diagram of role assumption with MFA, SAML sign-in for VPN and scoped service credentials
order: 4
draft: false
---

## Problem

Cliwant runs its SaaS platform on AWS. Three things about access needed to change:

- Admin rights were standing: the people who had them had them all the time.
- Service credentials carried more permissions than the services used.
- VPN access to internal infrastructure relied on shared credentials.

### How it started

The work began with a low-severity finding from threat detection. Looking into it led to a read-only review of the whole account and the Kubernetes cluster: describe, list and get calls only, nothing changed. The output was one prioritized plan in three tiers (now, this week, this month). Every line of the plan had a second column: what could break if we did this, and what to check first. That column decided the order of work more than severity did, because most of the risky access was also load-bearing.

## What I built

I redesigned privileged access around three principles.

<figure class="diagram">
  <div class="diagram__scroll">
    <a href="/work/replacing-standing-admin-access-on-aws/architecture.svg"><img src="/work/replacing-standing-admin-access-on-aws/architecture.svg" alt="Three access paths after the redesign. Admin access: an engineer with no standing rights passes an MFA check and assumes one of three time-limited roles (read-only, day-to-day operations without IAM writes, IAM admin). VPN access: SAML sign-in at an identity provider, then a group check, then the private network. Service credentials: each workload has a scoped policy, and API calls are recorded in an audit trail." width="960" height="548" loading="lazy" decoding="async" /></a>
  </div>
  <figcaption>The three access paths after the change. Open the diagram for full size.</figcaption>
</figure>

### Nobody holds admin rights by default

Standing admin rights were removed. A person's own user now carries almost nothing: it can manage its own password, keys and MFA device, and it can assume roles. Privileged work goes through role assumption, and each role's trust policy refuses any session that did not authenticate with MFA.

Duties are separated between three roles:

- a **read-only** role for inspection and audits,
- a **day-to-day operations** role that can do everything except write to IAM, and
- an **IAM admin** role that can only change IAM.

The split means an ordinary working shell never holds the right to grant itself more. The operations role has one narrow addition: it may pass an existing role to a short list of compute services, because cluster and deployment tooling cannot work without that. The IAM admin role is a separate profile with a one-hour session. A role that can edit IAM can re-grant anything, so the real control there is MFA plus the short session, not the policy text. Sessions on the operations role last up to twelve hours, which is one MFA prompt per working day.

### Permissions follow actual usage

Service credentials were reduced to least privilege based on what each one actually used. For the main backend credential I collected evidence from four places: the workload configuration that names buckets and queues, the application code, the access-advisor record of which actions had been used, and nine days of object-level audit logs. The broad managed policies turned out to cover far more than the handful of actions and buckets in real use.

The switch was done without a cutover. A scoped policy was attached next to the broad ones first, which changes nothing in effect. Object-level read logging was widened for a week so that anything the evidence had missed would show up. Only after that week do the broad policies come off, storage first and queues a day later, with a watch on access-denied errors each time.

### Every person signs in as themselves

VPN access to internal infrastructure moved to per-user SAML single sign-on with group-based authorization, in place of shared credentials. A user who is not in the VPN group can authenticate but gets no network access. Removing someone from the group, or disabling the account, refuses new connections immediately. Sessions time out after twelve hours and connections are logged. The tunnel is split, so only traffic for the private network goes through it.

The old shared profile could not be revoked one holder at a time, which is the problem with shared credentials in one sentence. Retiring the old endpoint was what invalidated it.

### Retiring the shared admin key

The oldest risk was a shared admin access key. Before touching it I traced where it was used: which machines and which tools still called with it. One operations tool depended on it, so that tool got its own dedicated credential first. Then the key was set inactive, not deleted, with deletion to follow after an observation window. Roles with full admin rights that nothing used were deleted after checking that no instance, stack or cluster entry referenced them.

### Making it reversible

Before each change the previous state was saved: trust policies, policy attachments, local configuration. Each step had a written rollback. Access was checked with policy simulation before anyone relied on it: that a given person could assume a given role with MFA, and could not without it.

### Onboarding the team

The engineering team was onboarded to the new model as part of the change, with a written setup guide: store the key as a source profile, add the role profiles, enter MFA on first use, and use the read-only profile when that is all the task needs.

One practical problem came up straight away. Tools that run non-interactively, such as the Kubernetes credential plugin, scripts and scheduled jobs, cannot answer an MFA prompt. The answer is to authenticate once in a real terminal and let those tools reuse the cached session for the rest of the window. That went into the guide.

## Result

- No standing admin rights. Privileged access is MFA-gated and expires.
- Service credentials are scoped to what they use.
- No shared VPN credentials. Access to internal infrastructure is per user and decided by group.

## Notes

This write-up covers principles and process only. Details of the environment are left out on purpose.

The same three questions apply to any AWS account: who holds privilege all the time, which permissions are granted but never used, and which credentials are shared between people.
