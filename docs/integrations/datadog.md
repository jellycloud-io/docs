---
id: datadog
title: Datadog
sidebar_position: 2
---

# Datadog

The [Datadog Agent](https://docs.datadoghq.com/containers/kubernetes/) runs on JellyCloud nodes and collects metrics, logs, and traces from the workloads running there. Each agent reports the JellyCloud node it runs on as its host.

## Built-in configuration

JellyCloud creates the following `WorkloadConfig` resources in the `datadog` namespace:

| WorkloadConfig | Applies to | Setting |
|---|---|---|
| `default-datadog` | Every workload in the `datadog` namespace | `mode: forbidden`, so the Datadog Operator, Cluster Agent, and other Datadog components stay on your regular nodes. |
| `default-datadog-agent` | DaemonSet `datadog-agent` | Resolves `status.hostIP` from the JellyCloud node, and sets `DD_HOSTNAME` to the JellyCloud node name. |

The agent uses the host IP to reach the kubelet of the node it runs on. Resolving it from the JellyCloud node, rather than from your cluster, lets the agent collect pod and container data from that node.

These resources are labeled `jellycloud.io/managed: "true"` and have `priority: -1`, so any `WorkloadConfig` you create for the same workload overrides them. To see them:

```bash
kubectl get workloadconfigs -n datadog
```

## Run the agent on JellyCloud nodes

Because `default-datadog` sets the whole namespace to `forbidden`, the agent DaemonSet does not run on JellyCloud nodes until you opt it in. Create a `WorkloadConfig` that allows it:

```yaml
apiVersion: controller.jellycloud.io/v1alpha1
kind: WorkloadConfig
metadata:
  name: datadog-agent-opt-in
  namespace: datadog
spec:
  target:
    kind: DaemonSet
    name: datadog-agent
  scheduling:
    mode: allowed
```

The agent then gets one pod on each JellyCloud node, with the settings from `default-datadog-agent`.

## Custom namespace or names

If Datadog runs in another namespace, or its agent DaemonSet has another name, the built-in configuration does not apply. Create the equivalent `WorkloadConfig` resources in your Datadog namespace, with your resource names. For example, for a DaemonSet named `dd-agent` and a Cluster Agent Deployment named `dd-cluster-agent` in the `monitoring` namespace:

```yaml
apiVersion: controller.jellycloud.io/v1alpha1
kind: WorkloadConfig
metadata:
  name: datadog-agent
  namespace: monitoring
spec:
  target:
    kind: DaemonSet
    name: dd-agent
  scheduling:
    mode: allowed
  environment:
    fieldSources:
      status.hostIP: remote
    additionalEnvs:
      - name: DD_HOSTNAME
        valueFrom:
          fieldRef:
            fieldPath: jelly.nodeName
---
apiVersion: controller.jellycloud.io/v1alpha1
kind: WorkloadConfig
metadata:
  name: datadog-cluster-agent
  namespace: monitoring
spec:
  target:
    kind: Deployment
    name: dd-cluster-agent
  scheduling:
    mode: forbidden
```

`jelly.nodeName` is a field path that JellyCloud resolves to the name of the JellyCloud node the pod runs on. See [Environment variables](/configuration/workload-policies#environment-variables) for how `fieldSources` and `additionalEnvs` work.

