---
id: nodes-and-node-pools
title: Nodes and Node Pools
sidebar_position: 2
---

# Nodes and Node Pools

JellyCloud runs workloads on two kinds of compute:

- **Self-hosted nodes:** machines you already have, such as on-premises servers or existing cloud VMs, registered with the JellyCloud agent.
- **Node Pools:** compute that JellyCloud provisions and scales for you in a connected cloud provider.

The [Quick Start](/quick-start#2-add-instances-aka-nodes) covers the basic setup for both. This page describes the additional options.

## Self-hosted nodes

To get the installation command, click **Add** in the top-right corner of the Console and select **Add Node**. Run it on each machine with elevated privileges (as `root` or via `sudo`). Check [Supported Platforms](/supported-platforms) first to confirm your OS and hardware are supported.

```bash
curl -sSLf 'https://api.prod.jellycloud.io/agent/install.sh' | sudo env JELLY_API_KEY=<API-Key> sh
```

### Run as a startup script

To register VMs automatically when they boot, use the command as a VM startup script or a cloud-init script. Prepend `#!/bin/bash` so the shell interprets it correctly:

```bash
#!/bin/bash
<paste the installation command here>
```

### Override provider information

By default, the agent detects the instance's provider information (provider name, region, zone, and so on) automatically. To set these values yourself, add any of the following variables to the command, after `JELLY_API_KEY`:

| Variable | Description |
|---|---|
| `JELLY_PROVIDER_NAME` | Provider name |
| `JELLY_PROVIDER_REGION` | Node region |
| `JELLY_PROVIDER_ZONE` | Node zone |
| `JELLY_PROVIDER_GROUP` | Node group |
| `JELLY_PROVIDER_TAGS` | Node tags, as an object (e.g. `{team: ml, env: prod}`). Use `{}` to set an empty tag list. |

Each variable behaves as follows:

- **Not set:** the value is detected automatically.
- **Set to a value:** the detected value is overridden.
- **Set to an empty value** (e.g. `JELLY_PROVIDER_ZONE=`): the field is left empty in the provider information.

For example, to register an on-premises server with a custom provider name, region, and tags:

```bash
curl -sSLf 'https://api.prod.jellycloud.io/agent/install.sh' | sudo env \
  JELLY_API_KEY=<API-Key> \
  JELLY_PROVIDER_NAME=onprem \
  JELLY_PROVIDER_REGION=eu-west \
  JELLY_PROVIDER_TAGS='{team: ml, env: prod}' \
  sh
```

### Uninstall a self-hosted node

To remove a self-hosted node from JellyCloud, open the node's context menu in the Console and select **Uninstall**. Confirm that you understand the action cannot be undone. JellyCloud drains the node, moving its pods to other nodes, and then the agent uninstalls itself from the machine. This option is available only for nodes you installed yourself. Nodes that a Node Pool provisions are removed by the Autoscaler.

## Node Pools

Node Pools let JellyCloud provision and scale compute in your connected cloud providers. You can create as many Node Pools as you need, and each pool can use a different cloud provider, project, or subscription. To target a specific pool from your workloads, use `nodeSelector.nodePools` in a [WorkloadConfig](/configuration/workload-policies#workloadconfig).

The Node Pool form has five sections: the pool name, **Cloud setup** (provider and subscription, compartment, or project), **Resources** (regions and machine configuration), **Capacity Type**, and **Advanced settings**. Each section can be collapsed and shows a summary of its current selections. Connect the cloud provider on the **Cloud Providers** page before you create a pool in it. Credentials are not entered in the Node Pool form.

Node Pools can use ARM (`arm64`) machine types where the provider offers them. JellyCloud places pods only on nodes that match their operating system and CPU architecture.

### Location

- **Subscription, compartment, or project:** on Azure, Oracle, GCP, Nebius, and Crusoe, each Node Pool provisions into one subscription (Azure), compartment (Oracle), or project (GCP, Nebius, and Crusoe). AWS, DigitalOcean, Hetzner, and Civo do not use this setting. Pick an existing entry or add a new one inline by entering its name and ID (for example, **Project name** and **Project ID**). Entries are managed in the provider's settings, and an entry cannot be deleted while a Node Pool uses it.
- **Regions and zones:** in the **Resources** section, select one or more regions and zones. Filter the list by continent, or choose **All** to see every region. The **Regions Delivery Order** panel sets their priority: JellyCloud provisions new instances in the first region and moves to the next only when the previous one cannot fulfill the request.

### Node count

Set the pool's node count in the **Resources** section, below the machine configuration.

- **Min and Max:** the smallest number of running nodes the pool keeps, and the largest number of nodes it can have. Min defaults to 0.
- **Warm nodes:** the number of idle nodes the pool keeps stopped instead of deleting them, so they can start again quickly when demand returns. It defaults to 1 and can be 0. Min plus Warm nodes cannot be more than Max. The count applies to the whole pool, across all its regions. See [Scale-down behavior](#scale-down-behavior).

### Capacity type

**Spot** and **Spot First** are available on providers that offer Spot instances, including Oracle. **On-Demand** is selected by default.

- **On-Demand:** stable, always-available capacity. Instances are not reclaimed by the provider.
- **Spot:** significantly lower cost, with the trade-off that instances can be reclaimed by the cloud provider. JellyCloud handles revocation automatically: when a spot instance is about to be terminated, JellyCloud drains the node and reschedules affected pods before the instance is lost.
- **Spot First:** JellyCloud hunts for spot availability across all selected regions. If no spot capacity is found in any region, it falls back to On-Demand automatically. This gives you the cost savings of spot when available, without sacrificing availability.

### Advanced Settings

Open **Advanced Settings** when creating or editing a Node Pool to fine-tune its nodes. All settings apply to every node the pool provisions.

- **OS Image:** a default is pre-selected based on your workload type: Ubuntu 24.04 and up for General Compute nodes, and an Ubuntu image with CUDA drivers for GPU nodes. You can change it from the list of images supported by your chosen cloud provider. On Azure, NVIDIA drivers are provided automatically. See [Node Pools on Azure](/cloud-providers/azure#node-pools-on-azure).
- **OS Disk:** set the disk size that fits your needs, or leave it empty for JellyCloud to calculate it based on the selected image.
- **Custom labels:** key and value pairs added to each node, so your existing `nodeSelector` and `nodeAffinity` rules match the pool's nodes without changes (e.g. `gpu: true` or `nvidia.com/product: L40S`). You can add multiple labels.
- **Taints:** standard Kubernetes [taints](https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/) added to each node, so only workloads with a matching toleration are scheduled there. Each taint has a key, an optional value, and an effect: `NoSchedule`, `PreferNoSchedule`, or `NoExecute`. You can add multiple taints, and the same key can appear more than once with different effects (e.g. `dedicated=gpu:NoSchedule` and `dedicated=gpu:NoExecute`). This is useful for keeping workloads apart across node types, such as A10 and H100 nodes.

Label and taint keys and values follow the standard Kubernetes format.

### Manage a Node Pool

After creation, you can enable, disable, rename, or delete a Node Pool from its card menu in the Console. Disabling or deleting a Node Pool stops autoscaling for that pool and cleans up its nodes:

- **Stopped nodes** are deleted, together with their disks and IP addresses.
- **Running nodes** are cordoned: they keep running their current workloads but accept no new ones. Once a node is idle, it is deleted.

A disabled pool provisions no new nodes until it is re-enabled.

Changing a Node Pool's machine type, boot disk, OS image, or capacity type affects the pool's existing nodes, because they no longer match the pool's configuration. Removing a region or zone from the pool affects the existing nodes there in the same way:

- **Stopped nodes** are deleted.
- **Running nodes** are cordoned: they keep running their current workloads but accept no new ones. Once a node is idle, it is deleted.

New nodes are provisioned with the updated settings. A project, subscription, or compartment cannot be removed from the provider while any node still uses it.

### Scale-down behavior

The Autoscaler removes nodes that are no longer needed. General Compute nodes are consolidated when their CPU and memory utilization drops below 30%. GPU nodes are removed once they have no running workloads. A node that runs only DaemonSet pods, such as monitoring or logging agents, counts as having no workloads.

Idle nodes are stopped rather than deleted, up to the pool's [Warm nodes](#node-count) count, so they can start again quickly when demand returns. A node is deleted instead when:

- It never reached the `Ready` state.
- The pool already has its number of warm nodes stopped.
- It is an Oracle Spot instance. Oracle does not support stopping Spot instances.
- It fails to start again, or does not reach the `Ready` state after starting.

### When a pod can't be placed

If the Autoscaler cannot provide a node for a pod, the pod gets an event that starts with `Failed to schedule pod` and explains why. View it with `kubectl describe pod <pod-name>`. The event covers three cases:

- **No Node Pool can take the pod:** the event lists the pools and the reason each one does not match, such as a missing GPU, a `nodeSelector` or node affinity rule that does not match, an untolerated taint, or insufficient CPU, memory, disk, or GPU.

  ```
  Failed to schedule pod, no eligible nodepool (0/3): incompatible with nodepool "gcp-compute": GPU-only, pod requests no GPU; incompatible with nodepool "nebius": node affinity not matched (team)
  ```

- **No VM could be launched:** the pool could not create a VM in any of its zones. The event shows the provider, the machine type, and the error, such as a quota limit or invalid credentials.

  ```
  Failed to schedule pod, could not launch a VM in any zone: nodepool "gcp-gpu-h100" (GCP, a3-highgpu-8g): QUOTA_EXCEEDED
  ```

- **The VM did not become ready:** a VM was created, but its agent did not connect or report ready in time.

  ```
  Failed to schedule pod, VM in nodepool "gpu-a" (GCP, a3-highgpu-8g) did not become ready: its agent did not connect within 10 min
  ```

When no Node Pool is enabled, the event reads `Failed to schedule pod, no enabled nodepool`.
