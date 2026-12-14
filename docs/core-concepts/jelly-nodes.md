---
id: jelly-nodes
title: Jelly Nodes
sidebar_position: 3
---

# Jelly Nodes

## Overview

When you connect a Kubernetes cluster to JellyCloud, new nodes appear alongside your existing ones. These are Jelly Virtual Nodes - they are not physical machines joined to the cluster directly. Each virtual node is a logical representation of a group of remote instances that share the same hardware architecture and node selector.

From Kubernetes' perspective, a Jelly Virtual Node looks and behaves like any other node. You can inspect it with `kubectl get nodes` or `kubectl describe node <node-name>`, read metrics, and target it with `nodeSelector` or `nodeAffinity` rules in your workload manifests. No changes to your existing tooling or workflows are required.

Jelly Virtual Nodes carry the standard `type=virtual-kubelet` label used by virtual nodes in Kubernetes. Tools that skip virtual nodes by this label, such as the GKE cluster autoscaler and many DaemonSets, skip Jelly Virtual Nodes as well.

## Aggregated capacity

Each Jelly Virtual Node advertises an aggregated capacity that reflects the combined resources of all the remote instances it represents. For example, if a virtual node represents four instances each with 8 vCPUs and 32 GB of memory, the node will report 32 allocatable vCPUs and 128 GB of memory to the Kubernetes scheduler.

This means the scheduler can place workloads across the full pool of remote instances without needing to be aware of the underlying topology. GPU resources, where present, are aggregated in the same way.

**Example:** Four remote nodes, each equipped with 4 H100 GPUs, are represented by a single Jelly Virtual Node. The virtual node advertises 16 H100 GPUs of allocatable capacity to the Kubernetes scheduler. When an LLM deployment requests 4 GPUs, Kubernetes assigns the pod to the virtual node. The actual scheduling -   selecting which remote node to run the workload on and validating resource availability - happens on the JellyCloud SaaS side, transparently to the cluster.

### Resource fit

JellyCloud places a pod based on its resource requests. A pod fits a node when its requests for CPU, memory, ephemeral storage, and GPUs fit in the node's available capacity, after system reservations and the requests of pods already running there. Limits are enforced at runtime and do not affect placement.

For each resource, JellyCloud uses the pod-level request if the pod sets one. Otherwise, it uses the larger of the combined requests of the app containers and the highest request of a regular init container. The same rules apply to scheduling, autoscaling, and bin packing, on both regular and GPU Node Pools.

:::note
This aggregation model gives you significant flexibility when working with remote nodes. You can mix instances across geographies, providers, and hardware generations within a single virtual node, and the Kubernetes scheduler treats the entire pool as a single schedulable unit.
:::

## Node selectors

Each Jelly Virtual Node is labeled with the architecture and instance type it represents. You can use these standard labels alongside JellyCloud's proprietary `jellycloud.io` labels to write simple and flexible node selector rules that target exactly the cloud, location or even an instance your workload needs. See the [Workload Policies](/configuration/workload-policies) page for the full list of available labels and examples.

When JellyCloud places a pod or scales a Node Pool for it, it matches the pod's `nodeSelector` and required node affinity against each pool's [custom labels](/configuration/nodes-and-node-pools#advanced-settings), and the pod's tolerations against the pool's taints. Node affinity rules can use any operator, such as `In`, `NotIn`, or `Exists`. Labels listed in [ignored labels](/configuration/workload-policies#ignored-labels) are skipped.

Labels defined on a `Deployment` are also propagated to the pods JellyCloud runs on remote nodes, so the pods carry the same labels you see in the cluster.

## Viewing remote nodes

While Jelly Virtual Nodes are what Kubernetes sees, you can inspect the actual remote instances behind them in the Console. Navigate to the <ConsoleLink path="/nodes">Nodes</ConsoleLink> page to see detailed information about all connected remote nodes, including their locations, hardware specifications, and status. You can also perform actions on those nodes.

For nodes provisioned by a Node Pool, the node details panel also shows the **VM Type** (the provider's instance type) and the capacity type: **Spot** or **On Demand**.

GPU nodes and GPU Node Pools display a GPU chip. Hover over it, or focus it with the keyboard, to see the GPU model, the number of GPUs per node, VRAM per GPU, and total VRAM per node. VRAM shows as `N/A` when the exact GPU variant cannot be determined.

