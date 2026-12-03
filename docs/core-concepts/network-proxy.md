---
id: network-proxy
title: Network Proxy
sidebar_position: 4
---

# Network Proxy

JellyCloud connects pods running on JellyCloud nodes to the rest of your cluster. Each of these pods has a pod IP in your cluster, like any other pod. Services select it by its labels, and other pods reach it at its IP, without any changes to your manifests, Services, or labels.

## How it works

The JellyCloud Network Proxy is a DaemonSet named `jelly-network-proxy` in the `jelly` namespace. It runs one pod on each of your cluster's nodes. When a pod on one of your nodes sends traffic to the IP of a pod on a JellyCloud node, directly or through a Service, the Network Proxy on that node routes the traffic to the remote pod.

The Network Proxy:

- Is installed, upgraded, and removed with the JellyCloud Operator. No user intervention is required.
- Runs on tainted nodes too, so traffic can reach remote pods from anywhere in the cluster. It tolerates all `NoSchedule` and `NoExecute` taints by default.
- Uses a dedicated PriorityClass, `jelly-network-proxy`, so it is not preempted by your workloads.
- Runs as a privileged container with the `NET_ADMIN` capability, which it needs to manage routes on the node.

To see it running:

```bash
kubectl -n jelly get daemonset jelly-network-proxy
```

## Why it matters

Kubernetes has no native awareness of pods running outside the cluster. The Network Proxy bridges that gap, so standard Kubernetes networking works across local and remote nodes without changes to your application manifests or cluster configuration.

Monitoring and observability also require no changes. Your existing dashboards, metrics scrapers, and logging pipelines observe the pods on JellyCloud nodes as they do any other pod.
