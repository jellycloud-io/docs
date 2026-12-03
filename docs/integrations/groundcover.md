---
id: groundcover
title: groundcover
sidebar_position: 3
---

# groundcover

The [groundcover](https://docs.groundcover.com/) sensor runs on JellyCloud nodes and collects logs, metrics, and traces from the workloads running there, reporting the JellyCloud node it runs on.

## Built-in configuration

JellyCloud creates the following `WorkloadConfig` resources in the `groundcover` namespace:

| WorkloadConfig | Applies to | Setting |
|---|---|---|
| `default-groundcover` | Every workload in the `groundcover` namespace | `mode: forbidden`, so groundcover's backend components stay on your regular nodes. |
| `default-groundcover-sensor` | DaemonSet `groundcover-sensor` | Resolves `spec.nodeName` and `status.hostIP` from the JellyCloud node, so the sensor identifies the node it actually runs on. |

These resources are labeled `jellycloud.io/managed: "true"` and have `priority: -1`, so any `WorkloadConfig` you create for the same workload overrides them. To see them:

```bash
kubectl get workloadconfigs -n groundcover
```

## Run the sensor on JellyCloud nodes

Because `default-groundcover` sets the whole namespace to `forbidden`, the sensor DaemonSet does not run on JellyCloud nodes until you opt it in. Create a `WorkloadConfig` that allows it:

```yaml
apiVersion: controller.jellycloud.io/v1alpha1
kind: WorkloadConfig
metadata:
  name: groundcover-sensor-opt-in
  namespace: groundcover
spec:
  target:
    kind: DaemonSet
    name: groundcover-sensor
  scheduling:
    mode: allowed
```

The sensor then gets one pod on each JellyCloud node, with the settings from `default-groundcover-sensor`.

## Custom namespace or names

If groundcover runs in another namespace, or its sensor DaemonSet has another name, the built-in configuration does not apply. Create the equivalent `WorkloadConfig` in that namespace, with your DaemonSet name:

```yaml
apiVersion: controller.jellycloud.io/v1alpha1
kind: WorkloadConfig
metadata:
  name: groundcover-sensor
  namespace: observability
spec:
  target:
    kind: DaemonSet
    name: my-groundcover-sensor
  scheduling:
    mode: allowed
  environment:
    fieldSources:
      spec.nodeName: remote
      status.hostIP: remote
```

To keep groundcover's other components on your regular nodes, add a `WorkloadConfig` with `mode: forbidden` that targets them. See [Environment variables](/configuration/workload-policies#environment-variables) for how `fieldSources` works.

