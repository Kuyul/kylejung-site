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
order: 4
draft: false
---

## Problem

Cliwant runs its SaaS platform on AWS. Three things about access needed to change:

- Admin rights were standing: the people who had them had them all the time.
- Service credentials carried more permissions than the services used.
- VPN access to internal infrastructure relied on shared credentials.

## What I built

I redesigned privileged access around three principles.

**Nobody holds admin rights by default.** Standing admin rights were removed. Privileged work now goes through role assumption that is gated by MFA and limited in time, with duties separated between roles.

**Permissions follow actual usage.** Service credentials were reduced to least privilege based on what each one actually used.

**Every person signs in as themselves.** VPN access to internal infrastructure moved to per-user SAML single sign-on with group-based authorization, in place of shared credentials.

The engineering team was onboarded to the new model as part of the change.

## Result

- No standing admin rights. Privileged access is MFA-gated and expires.
- Service credentials are scoped to what they use.
- No shared VPN credentials. Access to internal infrastructure is per user and decided by group.

## Notes

This write-up covers principles and process only. Details of the environment are left out on purpose.

The same three questions apply to any AWS account: who holds privilege all the time, which permissions are granted but never used, and which credentials are shared between people.
