---
id: index
title: Integrations
sidebar_position: 1
---

# Integrations

JellyCloud runs the third-party agents you already use, such as observability and security tools, on JellyCloud nodes alongside your workloads. Most of these tools deploy a DaemonSet, which runs one agent pod on every node, including JellyCloud nodes. See [Supported workloads](/configuration/workload-policies#supported-workloads).

Some tools need specific settings to report correctly from JellyCloud nodes. For supported tools, JellyCloud applies these settings automatically, and you opt the tool's DaemonSet in to run on JellyCloud nodes. The pages below describe what JellyCloud configures, how to opt in, and what to do if your installation differs from the defaults.

| Tool | Category | Status |
|---|---|---|
| [Datadog](/integrations/datadog) | Observability | Supported |
| [groundcover](/integrations/groundcover) | Observability | Supported |
| Sweet Security | Runtime security | Coming soon |

