---
id: workload-policies
title: Workload Policies
sidebar_position: 4
---

# Workload Policies

JellyCloud orchestrates workload placement automatically, using built-in algorithms and best practices to select the most suitable remote nodes for each workload. In most cases, no configuration is needed.

For teams that need more control, Workload Policies let you fine-tune how JellyCloud selects and places workloads. Policies are defined with two JellyCloud custom resources:

- **`ClusterConfig`:** cluster-wide defaults, one per cluster. See [Cluster-wide defaults](/configuration/cluster-setup#cluster-wide-defaults-clusterconfig) in Cluster Setup.
- **`WorkloadConfig`:** overrides for a namespace or for specific workloads in it, described on this page.

Because policies live in their own resources, you can manage them centrally, for example in Git with Argo CD, without changing your workload manifests.

:::note Annotations are also supported
The same settings can also be set as annotations on a namespace or directly on a workload. This works, but is not recommended, because it spreads placement rules across many manifests. See [Annotations](#annotations).
:::

## Supported workloads

JellyCloud schedules pods created by `Deployment`, `StatefulSet`, `DaemonSet`, `ReplicaSet`, `Job`, and `CronJob` resources, as well as standalone pods. Any DaemonSet, such as a monitoring or logging agent, runs one pod on each JellyCloud node when its mode is `allowed`, for example through a `WorkloadConfig` that targets it, and appears on the Console's **Controllers** page.

Other DaemonSets keep their own node affinity, the same as on any other node. If that affinity allows JellyCloud nodes, Kubernetes places a replica on each JellyCloud node too. That replica is a placeholder pod: it shows as `Running` but does not run anything, so the DaemonSet still reports all its replicas as ready. To keep a DaemonSet's replicas off JellyCloud nodes, add a required node affinity rule that excludes them by the `type=virtual-kubelet` or `node.jellycloud.io/managed=true` label:

```yaml
apiVersion: apps/v1
kind: DaemonSet
metadata:
  name: log-agent
spec:
  template:
    spec:
      affinity:
        nodeAffinity:
          requiredDuringSchedulingIgnoredDuringExecution:
            nodeSelectorTerms:
              - matchExpressions:
                  - key: node.jellycloud.io/managed
                    operator: NotIn
                    values: [ "true" ]
```

:::note
A pod that sets `spec.nodeName` to a JellyCloud node is rejected, because setting `nodeName` bypasses the Kubernetes scheduler. To pin a workload to specific nodes, use `nodeSelector.nodes` in a `WorkloadConfig` instead.
:::

Changes to a `WorkloadConfig` that matches a DaemonSet apply to its running pods. You do not need to redeploy the DaemonSet.

## How policies are applied

Settings are resolved field by field. Each level overrides only the fields it sets, and every unset field is inherited from the level before it. From lowest to highest precedence:

1. [`ClusterConfig`](/configuration/cluster-setup#cluster-wide-defaults-clusterconfig)
2. A `WorkloadConfig` without a `target` in the workload's namespace
3. Policy annotations on the namespace
4. A `WorkloadConfig` that targets the workload (for example, its `Deployment`), then policy annotations on that workload
5. A `WorkloadConfig` that targets the pod, then policy annotations on the pod

### When several WorkloadConfigs match

All `WorkloadConfig` resources that match a workload at the same level are merged, not just one. They are applied in order, and each one overrides the fields it sets:

1. Configs that match by `selector` are applied before configs that match by `name`, so a match by name always wins.
2. Within each group, configs are applied in ascending `spec.priority` (default `0`), so the highest priority wins.
3. Configs with the same priority are applied in alphabetical order of their names, so the name that sorts last wins.

For example, to make sure a config overrides others that also match the same workload, give it a higher priority:

```yaml
apiVersion: controller.jellycloud.io/v1alpha1
kind: WorkloadConfig
metadata:
  name: gpu-override
  namespace: data
spec:
  priority: 10
  target:
    kind: Deployment
    selector:
      matchLabels:
        tier: inference
  nodeSelector:
    nodePools: [ "h100-pool" ]
```

### Built-in WorkloadConfigs

JellyCloud installs a few `WorkloadConfig` resources for common third-party tools. They are labeled `jellycloud.io/managed: "true"` and have `priority: -1`, so any `WorkloadConfig` you create for the same workload overrides them.

For the tools covered and the settings applied, see [Integrations](/integrations).

## Mode of operation

The mode of operation controls whether JellyCloud schedules workloads by default or only when explicitly instructed:

- **`forbidden` (default):** JellyCloud does not schedule any workload by default. Only namespaces or workloads with `mode: allowed` or `mode: required` in a `WorkloadConfig` are scheduled on JellyCloud nodes.
- **`allowed`:** JellyCloud attempts to schedule any workload in the cluster. To exclude a namespace or workload, set `mode: forbidden` in a `WorkloadConfig` for it.

Set the cluster-wide mode in the [`ClusterConfig`](/configuration/cluster-setup#change-the-defaults), and override it per namespace or workload with a `WorkloadConfig`. For example, to opt in every workload in the `data` namespace while the cluster stays `forbidden`:

```yaml
apiVersion: controller.jellycloud.io/v1alpha1
kind: WorkloadConfig
metadata:
  name: data-opt-in
  namespace: data
spec:
  scheduling:
    mode: allowed
```

## WorkloadConfig

A `WorkloadConfig` is a namespaced resource. It applies to workloads in its own namespace only.

### Apply to a whole namespace

Leave out `target` to set defaults for every workload in the namespace. This example runs all workloads in the `data` namespace only on JellyCloud nodes in GCP:

```yaml
apiVersion: controller.jellycloud.io/v1alpha1
kind: WorkloadConfig
metadata:
  name: data-defaults
  namespace: data
spec:
  scheduling:
    mode: required
  nodeSelector:
    providers: [ "GCP" ]
```

### Apply to specific workloads

Add a `target` with the workload `kind` and exactly one of `name` or `selector`. Supported kinds are `Deployment`, `StatefulSet`, `DaemonSet`, `ReplicaSet`, `Job`, `CronJob`, and `Pod`.

By name, this example places the `data-aws` Deployment in the `aws-compute` Node Pool:

```yaml
apiVersion: controller.jellycloud.io/v1alpha1
kind: WorkloadConfig
metadata:
  name: data-aws
  namespace: data
spec:
  target:
    kind: Deployment
    name: data-aws
  scheduling:
    mode: required
    autoscaler: allowed
  nodeSelector:
    nodePools: [ "aws-compute" ]
```

By label selector, this example keeps every Deployment labeled `tier: batch` off JellyCloud nodes:

```yaml
apiVersion: controller.jellycloud.io/v1alpha1
kind: WorkloadConfig
metadata:
  name: batch-local-only
  namespace: data
spec:
  target:
    kind: Deployment
    selector:
      matchLabels:
        tier: batch
  scheduling:
    mode: forbidden
```

## Settings reference

The following fields are available under `spec.scheduling`, `spec.nodeSelector`, `spec.network`, and `spec.environment` in both `ClusterConfig` and `WorkloadConfig`. A `WorkloadConfig` also has `spec.priority` and `spec.target`, described [above](#workloadconfig).

| Field | Values | Description |
|---|---|---|
| `scheduling.mode` | `forbidden` (default) \| `allowed` \| `required` | **`allowed`:** pods run on JellyCloud or regular nodes, depending on `priority`. **`required`:** pods run only on JellyCloud nodes. **`forbidden`:** pods never run on JellyCloud nodes. |
| `scheduling.priority` | `first` (default) \| `last` | Applies when `mode` is `allowed`. **`first`:** JellyCloud nodes are preferred. **`last`:** JellyCloud nodes are used only if no regular node can take the pod. |
| `scheduling.autoscaler` | `allowed` (default) \| `undesirable` \| `forbidden` | **`allowed`:** pods may run on nodes the Autoscaler provisions. **`undesirable`:** autoscaled nodes are used only if no existing node is available. **`forbidden`:** pods never trigger or use autoscaled nodes. |
| `scheduling.volumeSharedStorage` | `preferred` (default) \| `required` | Placement of pods that share a PVC. See [Shared PVC across pods and replicas](/configuration/volumes#shared-pvc-across-pods-and-replicas). |
| `scheduling.allowGPUNodes` | `true` \| `false` (default) | Allows pods that do not request a GPU to run on JellyCloud GPU nodes. See [GPU nodes](#gpu-nodes). |
| `nodeSelector.providers` | List of provider names | Run only on JellyCloud nodes from these cloud providers. |
| `nodeSelector.regions` | List of region names | Run only on JellyCloud nodes in these regions. |
| `nodeSelector.nodePools` | List of Node Pool names | Run only on JellyCloud nodes from these Node Pools. |
| `nodeSelector.nodePoolIDs` | List of Node Pool IDs | Same as `nodePools`, but by Node Pool ID. |
| `nodeSelector.nodes` | List of node names | Run only on these JellyCloud nodes. |
| `nodeSelector.ignoredLabels` | List of label patterns | Labels in the pod's `nodeSelector` and required node affinity that JellyCloud ignores when placing it on JellyCloud nodes. See [Ignored labels](#ignored-labels). |
| `network.privateHostDetection` | `true` (default) \| `false` | Detects private hosts in the pod's environment variables, ConfigMaps, and Secrets. See [Private hosts](#private-hosts). |
| `network.customPrivateHosts` | List of host names | Private hosts that detection cannot find, such as hosts loaded at runtime. Added to the detected ones. See [Private hosts](#private-hosts). |
| `environment.fieldSources` | Map of downward API field path to `local` (default) \| `remote` | Where the value of a downward API field in the pod's environment comes from. See [Environment variables](#environment-variables). |
| `environment.additionalEnvs` | List of environment variables | Variables added to every container of the pod. A variable the container already defines is not overwritten. |

:::note
The `nodeSelector` fields accept several values, both in a `ClusterConfig` or `WorkloadConfig` and in the equivalent [annotations](#annotations). Each value must be a valid Kubernetes label value: up to 63 letters, digits, `-`, `_`, or `.`, starting and ending with a letter or digit. A `WorkloadConfig` with an invalid value is rejected. `ignoredLabels` values are patterns instead, described below.
:::

### GPU nodes

JellyCloud GPU nodes are reserved for pods that request a GPU (`nvidia.com/gpu`) in any container. Other pods are not placed on them, so they do not take capacity that GPU workloads need.

Set `scheduling.allowGPUNodes` to `true` to let pods that request no GPU run on GPU nodes too, for example a data preparation step that should run alongside your GPU jobs. Set it in the `ClusterConfig` for every workload, or in a `WorkloadConfig` for a namespace or specific workloads:

```yaml
apiVersion: controller.jellycloud.io/v1alpha1
kind: WorkloadConfig
metadata:
  name: preprocessing-on-gpu-nodes
  namespace: ml
spec:
  scheduling:
    allowGPUNodes: true
```

You can also set the `scheduling.jellycloud.io/allow-gpu-nodes` [annotation](#scheduling-annotations) on a workload. DaemonSets that run on JellyCloud nodes are always allowed on GPU nodes.

### Ignored labels

Workloads often select nodes by labels that JellyCloud nodes do not have, such as an instance type, a zone, or a Karpenter label. `nodeSelector.ignoredLabels` lists the label keys JellyCloud ignores in a pod's `nodeSelector` and in the `matchExpressions` of its required node affinity when it places the pod on JellyCloud nodes, so the pod can still run there.

Each value is a label key or a pattern, where `*` matches any characters except `/`. For example, `node.kubernetes.io/instance-type` matches one label, and `karpenter.sh/**` matches every label with the `karpenter.sh/` prefix. Invalid patterns are skipped.

The `ClusterConfig` ignores these labels by default:

- `node.kubernetes.io/instance-type`
- `topology.kubernetes.io/zone`
- `karpenter.sh/**`

Lists from the `ClusterConfig` and from matching `WorkloadConfig` resources are combined. A `WorkloadConfig` adds labels to the list:

```yaml
apiVersion: controller.jellycloud.io/v1alpha1
kind: WorkloadConfig
metadata:
  name: ignore-pool-label
  namespace: analytics
spec:
  nodeSelector:
    ignoredLabels: [ "cloud.google.com/gke-nodepool" ]
```

### Private hosts

Workloads often connect to hosts that are reachable only from your cluster's network, such as a database behind a private endpoint or an internal API. JellyCloud nodes run outside that network, so JellyCloud routes a pod's traffic to these private hosts through your cluster. To do that, it needs to know which hosts are private.

**Automatic detection.** With `network.privateHostDetection` set to `true` (the default), JellyCloud finds host names in the pod's Kubernetes configuration:

- Environment variable values set in the pod spec, in every container, including init containers.
- ConfigMaps and Secrets the pod uses, whether through `env`, `envFrom`, or mounted volumes.

A host name counts as private when it resolves to a private IP address from your cluster. This includes in-cluster Service names, such as `my-service.my-namespace.svc.cluster.local`. No configuration is needed for these hosts.

**Hosts you list yourself.** Detection only sees values stored as plain text in the pod spec, ConfigMaps, and Secrets. List a private host in `network.customPrivateHosts` when the application gets it any other way, for example:

- The value is encrypted in a ConfigMap or Secret, and the application decrypts it at startup.
- The value is loaded at runtime, such as fetched from a secrets manager or pushed to the pod when it starts.
- The host is in the container image, in the container's command or arguments, or in a file that is not a ConfigMap or Secret.

To list hosts for every workload in the cluster, set them in the `ClusterConfig`:

```bash
kubectl patch clusterconfig.controller.jellycloud.io cluster-config --type merge \
  --patch '{"spec": {"network": {"customPrivateHosts": ["db.internal.example.com"]}}}'
```

To list hosts for a namespace or specific workloads, set them in a `WorkloadConfig`:

```yaml
apiVersion: controller.jellycloud.io/v1alpha1
kind: WorkloadConfig
metadata:
  name: payments-private-hosts
  namespace: payments
spec:
  network:
    customPrivateHosts: [ "vault.internal.example.com", "ledger-db.internal.example.com" ]
```

Lists from the `ClusterConfig` and from matching `WorkloadConfig` resources are combined. You can also set the `network.jellycloud.io/custom-private-hosts` [annotation](#other-annotations) on a workload. Hosts you list are used even when `privateHostDetection` is `false`.

### Environment variables

Pods running on JellyCloud nodes can read [downward API](https://kubernetes.io/docs/concepts/workloads/pods/downward-api/) fields, such as `status.hostIP`, in their environment. By default, each field resolves to its value in your cluster (`local`). Set a field to `remote` to resolve it from the JellyCloud node the pod actually runs on instead. Use `additionalEnvs` to inject variables into every container without changing the workload manifest.

```yaml
apiVersion: controller.jellycloud.io/v1alpha1
kind: WorkloadConfig
metadata:
  name: agent-env
  namespace: monitoring
spec:
  environment:
    fieldSources:
      status.hostIP: remote
    additionalEnvs:
      - name: CLUSTER_ROLE
        value: jellycloud
```

When several configs set `environment`, `fieldSources` entries are merged by field path and `additionalEnvs` entries are merged by variable name, with later configs overriding earlier ones.

## Annotations

Every setting can also be set with an annotation, on a namespace or on a workload. JellyCloud reads annotations from the workload object (for example, the `Deployment` under `metadata.annotations`) and from its pods (`spec.template.metadata.annotations`). Annotations override any `WorkloadConfig` at the same level, as described in [How policies are applied](#how-policies-are-applied).

:::caution Not recommended
Annotations are supported for compatibility and quick tests. For anything long-lived, prefer a `WorkloadConfig`, so placement rules stay in one place and do not require changes to workload manifests.
:::

### Scheduling annotations

Set these on a namespace, a workload, or a pod template.

| Annotation | Equivalent field | Values |
|---|---|---|
| `scheduling.jellycloud.io/mode` | `scheduling.mode` | `forbidden` \| `allowed` \| `required` |
| `scheduling.jellycloud.io/priority` | `scheduling.priority` | `first` \| `last` |
| `scheduling.jellycloud.io/autoscaler` | `scheduling.autoscaler` | `allowed` \| `undesirable` \| `forbidden` |
| `scheduling.jellycloud.io/volume-shared-storage` | `scheduling.volumeSharedStorage` | `preferred` \| `required` |
| `scheduling.jellycloud.io/allow-gpu-nodes` | `scheduling.allowGPUNodes` | `true` \| `false` |

### Node selector annotations

Set these on a namespace, a workload, or a pod template. Separate several values with commas or spaces.

| Annotation | Equivalent field | Values |
|---|---|---|
| `node-selector.jellycloud.io/providers` | `nodeSelector.providers` | Cloud provider names |
| `node-selector.jellycloud.io/regions` | `nodeSelector.regions` | Region names |
| `node-selector.jellycloud.io/node-pools` | `nodeSelector.nodePools` | Node Pool names |
| `node-selector.jellycloud.io/node-pool-ids` | `nodeSelector.nodePoolIDs` | Node Pool IDs |
| `node-selector.jellycloud.io/nodes` | `nodeSelector.nodes` | Node names |
| `node-selector.jellycloud.io/ignored-labels` | `nodeSelector.ignoredLabels` | Label keys or patterns |

For example, to target two providers and a region for every workload in a namespace:

```bash
kubectl annotate namespace team-a node-selector.jellycloud.io/providers="GCP,Azure"
kubectl annotate namespace team-a node-selector.jellycloud.io/regions=us-east1
```

### Other annotations

| Annotation | Set on | Description |
|---|---|---|
| `network.jellycloud.io/private-host-detection` | Workload or pod | Equivalent to `network.privateHostDetection`. |
| `network.jellycloud.io/custom-private-hosts` | Workload or pod | Equivalent to `network.customPrivateHosts`. Separate hosts with commas or spaces. |
| `environment.jellycloud.io/field-sources` | Workload or pod | Equivalent to `environment.fieldSources`, as a JSON object (e.g. `{"status.hostIP": "remote"}`). |
| `environment.jellycloud.io/additional-envs` | Workload or pod | Equivalent to `environment.additionalEnvs`, as a JSON array of environment variables. |
| `azure.credentials.jellycloud.io/client-id` | Namespace or pod template | Azure managed identity client ID. See [AKS](/configuration/cluster-setup#aks-azure-kubernetes-service). |
| `volume.jellycloud.io/passthrough` | Pod template | Maps volume names to physical host paths on self-hosted nodes. See [PVC Passthrough](/configuration/volumes#pvc-passthrough-self-hosted-nodes). |
| `volume.jellycloud.io/existing` | `PersistentVolumeClaim` | Binds a static PVC to a Nebius shared file system configured for your Nebius provider. See [Running static PVCs on JellyCloud](/configuration/volumes#running-static-pvcs-on-jellycloud). |

### Storage labels

| Label | Set on | Description |
|---|---|---|
| `jellycloud.io/managed` | `PersistentVolumeClaim` | Set to `"true"` on a static PVC to let JellyCloud provision the volume remotely. See [Running static PVCs on JellyCloud](/configuration/volumes#running-static-pvcs-on-jellycloud). |
