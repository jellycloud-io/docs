---
id: whats-new
title: What's New
sidebar_position: 3
---

# What's New

A summary of notable JellyCloud features and improvements, newest first. Follow the links for full details.

## December 10, 2026

### New

- **Warm nodes:** choose how many idle nodes a Node Pool keeps stopped instead of deleting them. See [Node count](/configuration/nodes-and-node-pools#node-count).
- **Object storage volumes:** mount a bucket from S3-compatible object storage as a volume in your pods. See [Object storage buckets](/configuration/volumes#object-storage-buckets).
- **Volumes page:** see every PVC with its requested and allocated storage, and the cloud disks linked to it. See [Volumes](/configuration/volumes).
- **Autoscaler failure events:** a pod that cannot get a node shows a `Failed to schedule pod` event with the reason. See [When a pod can't be placed](/configuration/nodes-and-node-pools#when-a-pod-cant-be-placed).

### Changed

- **DaemonSets on JellyCloud nodes:** DaemonSets keep their own node affinity, and replicas on JellyCloud nodes run as placeholder pods. See [Supported workloads](/configuration/workload-policies#supported-workloads).
- **Ignored labels in node affinity:** ignored labels also apply to a pod's required node affinity. See [Ignored labels](/configuration/workload-policies#ignored-labels).
- **Node Pool cleanup:** disabling or deleting a Node Pool deletes its stopped nodes, disks, and IP addresses, and retires running nodes once idle. See [Manage a Node Pool](/configuration/nodes-and-node-pools#manage-a-node-pool).

### Fixed

- Uninstalling JellyCloud left webhook configurations behind that blocked pod creation.
- DaemonSet pods stayed `Pending` on JellyCloud nodes with no available capacity, and blocked DaemonSet upgrades.
- Pods that request ephemeral storage failed to schedule.
- In-cluster Service names did not work as private hosts.
- Pods cleaned up by JellyCloud stayed on the Console until the page was reloaded.
- Node Pool text was hard to read in dark mode.

## November 26, 2026

### New

- **Ignored node labels:** list `nodeSelector` labels, such as instance type, zone, or Karpenter labels, that JellyCloud ignores when placing pods on its nodes. Common labels are ignored by default. See [Ignored labels](/configuration/workload-policies#ignored-labels).
- **Operator tolerations:** install JellyCloud on clusters where every node has a taint by setting tolerations in the Helm values. See [Tolerations](/configuration/cluster-setup#tolerations).
- **Network Proxy:** a `jelly-network-proxy` DaemonSet routes cluster traffic to pods on JellyCloud nodes, with no extra pods in your namespaces and no changes to your Deployments or Services. See [Network Proxy](/core-concepts/network-proxy).

### Changed

- **AKS identity detected automatically:** the Operator reads the AKS kubelet identity's client ID from your nodes when it is installed. See [AKS](/configuration/cluster-setup#aks-azure-kubernetes-service).
- **Standard virtual node label:** JellyCloud nodes carry the `type=virtual-kubelet` label, so tools that skip virtual nodes skip them too. See [Jelly Nodes](/core-concepts/jelly-nodes).
- **Running nodes after a Node Pool change:** running nodes that no longer match the pool are cordoned and deleted once idle. See [Manage a Node Pool](/configuration/nodes-and-node-pools#manage-a-node-pool).
- **Node Pool Resources section:** select regions and machines independently, and order regions in the Regions Delivery Order panel. See [Location](/configuration/nodes-and-node-pools#location).

### Fixed

- Disks and IP addresses left behind by a failed VM creation are cleaned up on all cloud providers.
- Pods are not rescheduled by mistake while their volumes are still being attached.

## November 15, 2026

### New

- **groundcover integration:** groundcover sensors run on JellyCloud nodes with built-in settings, so they report the node they actually run on. See [groundcover](/integrations/groundcover).
- **GCP connection properties:** set the subnet, network tags, resource labels, and resource tags for the VMs JellyCloud creates in Google Cloud. See [Properties](/cloud-providers/gcp#properties-optional).
- **Node targeting and multiple values:** target specific nodes by name or Node Pools by name or ID, and list several providers, regions, or Node Pools in one policy. See [Settings reference](/configuration/workload-policies#settings-reference).
- **Azure identity for the whole cluster:** set a default managed identity in the `ClusterConfig` instead of setting it on every namespace. See [AKS](/configuration/cluster-setup#aks-azure-kubernetes-service).
- **IPv6 clusters:** connect Kubernetes clusters that use IPv6. See [Connect your cluster](/configuration/cluster-setup#connect-your-cluster).

### Changed

- **Node selector settings:** provider, region, Node Pool, and node targeting moved to a dedicated `nodeSelector` section of `ClusterConfig` and `WorkloadConfig`, with matching `node-selector.jellycloud.io` annotations. Values are validated when the resource is created. See [Settings reference](/configuration/workload-policies#settings-reference).
- **Policy annotations:** policy settings on namespaces and workloads are now set with `scheduling.jellycloud.io` and `node-selector.jellycloud.io` annotations, which accept several values for list settings. See [Annotations](/configuration/workload-policies#annotations).
- **Projects at onboarding:** add your Google Cloud projects when you connect the provider. JellyCloud tests every project before saving. See [Google Cloud](/cloud-providers/gcp#add-to-jellycloud).
- **Node Pool form:** a clearer layout with collapsible Cloud setup, Resources, Capacity Type, and Advanced settings sections. Credentials are managed on the Cloud Providers page only. See [Node Pools](/configuration/nodes-and-node-pools#node-pools).
- **Node Pool changes:** after you change a pool's machine type, boot disk, OS image, capacity type, or zones, stopped nodes that no longer match are deleted. See [Manage a Node Pool](/configuration/nodes-and-node-pools#manage-a-node-pool).
- **Faster capacity fallback:** when a cloud provider has no capacity in a zone, JellyCloud moves on to the next zone sooner.
- **Private hosts with a trailing dot:** fully qualified host names ending with a dot, such as `postgres.database.azure.com.`, are detected as private hosts.

### Fixed

- Google Cloud regions in Asia and Johannesburg are available again in the Node Pool region list.
- Google Cloud machines that failed to start are no longer counted toward a Node Pool's capacity.
- Stopped nodes that fail to start again are deleted instead of being retried.

## October 30, 2026

### New

- **Oracle Cloud onboarding script:** connect an OCI compartment by running one script in Cloud Shell. See [Oracle Cloud](/cloud-providers/oracle#run-the-onboarding-script).
- **Uninstall self-hosted nodes:** remove a self-hosted node from the Console. JellyCloud drains it and uninstalls the agent. See [Uninstall a self-hosted node](/configuration/nodes-and-node-pools#uninstall-a-self-hosted-node).

### Changed

- **Live DaemonSet updates:** `WorkloadConfig` changes apply to running DaemonSets without a redeploy. See [Supported workloads](/configuration/workload-policies#supported-workloads).
- **Azure Container Registry pulls:** `imagePullPolicy: Always` works with private Azure Container Registry. See [AKS](/configuration/cluster-setup#aks-azure-kubernetes-service).

### Fixed

- Node status updates no longer drop a node's connectivity or readiness.
- Console notifications are reflected on the page as they arrive.

## October 16, 2026

### New

- **DaemonSets:** DaemonSets, such as monitoring and logging agents, can run on JellyCloud nodes and appear on the Console's Controllers page. See [Supported workloads](/configuration/workload-policies#supported-workloads).
- **Datadog integration:** Datadog agents running on JellyCloud nodes report the node they actually run on, with built-in settings. See [Datadog](/integrations/datadog).
- **WorkloadConfig priority:** all matching `WorkloadConfig` resources are merged, and `spec.priority` decides which one wins. See [When several WorkloadConfigs match](/configuration/workload-policies#when-several-workloadconfigs-match).
- **Environment settings:** choose where downward API fields such as `status.hostIP` are resolved, and add environment variables to pods without changing their manifests. See [Environment variables](/configuration/workload-policies#environment-variables).
- **ARM Node Pools:** use `arm64` machine types in Node Pools where the provider offers them. See [Node Pools](/configuration/nodes-and-node-pools#node-pools).
- **Oracle Spot:** Spot and Spot First capacity are available for Oracle Node Pools. See [Capacity type](/configuration/nodes-and-node-pools#capacity-type).
- **Several Nebius shared file systems:** configure more than one shared file system for a Nebius provider. See [Running static PVCs on JellyCloud](/configuration/volumes#running-static-pvcs-on-jellycloud).

### Changed

- **Opt-in scheduling by default:** the default mode of operation is now `forbidden`. After connecting a cluster, opt in the whole cluster, a namespace, or specific workloads. See [Mode of operation](/configuration/workload-policies#mode-of-operation).
- **Kubernetes 1.37:** the JellyCloud Operator supports Kubernetes up to version 1.37. See [Supported Platforms](/supported-platforms).
- **More private registries:** pull from registries that only allow your cluster's IP addresses, and from Amazon ECR with your EKS node role or a role you assign. See [Private registry](/configuration/cluster-setup#private-registry).
- **Idle DaemonSet nodes:** nodes running only DaemonSets count as idle for scale-down. See [Scale-down behavior](/configuration/nodes-and-node-pools#scale-down-behavior).
- **Safer scheduling:** pods that set `spec.nodeName` to a JellyCloud node are rejected, so they cannot bypass the scheduler. See [Supported workloads](/configuration/workload-policies#supported-workloads).
- **Longer Console sessions:** sessions last 4 hours, and after signing in again you return to the page you were on.

### Fixed

- AWS Node Pools no longer ask for a project. See [Location](/configuration/nodes-and-node-pools#location).
- Oracle volumes are deleted when their PVC is deleted, and Oracle reports clear errors for unsupported multi-volume setups.
- Nebius volumes are deleted when they are no longer used.
- Azure volumes no longer fail to attach with a conflict error.
- NVIDIA H100 and H200 nodes report their GPU model and metrics correctly.

## October 2, 2026

### New

- **hostPath volumes:** pods with `hostPath` volumes can run on JellyCloud nodes, except for paths reserved for JellyCloud. See [Supported volume types](/configuration/volumes#supported-volume-types).
- **Google Cloud onboarding script:** connect a GCP project by running one script in Cloud Shell. See [Google Cloud](/cloud-providers/gcp#run-the-onboarding-script).

### Changed

- **Stopped idle nodes:** idle nodes are stopped for a quick restart instead of deleted, except in a few cases. See [Scale-down behavior](/configuration/nodes-and-node-pools#scale-down-behavior).

### Fixed

- Pods with a PVC are no longer rejected on AWS nodes.
- AWS Node Pools can use several regions.
- Google Cloud Node Pools keep their configuration and show the up-to-date list of projects and machine types.

## September 2026

### New

- **Central policy management:** define scheduling policies with the new `ClusterConfig` and `WorkloadConfig` resources, for the whole cluster, a namespace, or specific workloads selected by name or label. Manage them in one place, for example in Git with Argo CD, without changing workload manifests. See [Workload Policies](/configuration/workload-policies).
- **Oracle Cloud and Nebius:** connect two more cloud providers. See [Oracle Cloud](/cloud-providers/oracle) and [Nebius](/cloud-providers/nebius).
- **Node Pools 2.0:** create as many Node Pools as you need, each with its own subscription, project, or compartment. Pools can now be renamed and deleted. See [Node Pools](/configuration/nodes-and-node-pools#node-pools).
- **Custom labels and taints on Node Pools:** apply Kubernetes labels and taints to every node a pool provisions, so existing `nodeSelector` rules and tolerations work unchanged. See [Node Pools](/configuration/nodes-and-node-pools#node-pools).
- **Simpler agent install:** a shorter installation command, with optional variables to override the detected provider, region, zone, group, and tags. See [Self-Install](/configuration/nodes-and-node-pools#self-hosted-nodes).
- **Static PVCs on JellyCloud:** run workloads with static PVCs by binding them to an existing cloud volume or letting JellyCloud manage the volume. See [Running static PVCs on JellyCloud](/configuration/volumes#running-static-pvcs-on-jellycloud).
- **Shared file systems on Nebius:** `ReadWriteMany` and `ReadOnlyMany` PVCs are provisioned as Nebius Shared File Systems. See [Shared file systems](/configuration/volumes#shared-file-systems-readwritemany).
- **Amazon ECR and EKS:** pull private images from Amazon ECR, and connect EKS clusters, including clusters with Karpenter-managed nodes. See [EKS](/configuration/cluster-setup#eks-amazon-elastic-kubernetes-service).

### Changed

- **Shared storage placement:** a PVC can now be backed by several volumes, and pods prefer nodes where a volume already exists. See [Shared PVC across pods and replicas](/configuration/volumes#shared-pvc-across-pods-and-replicas).
- **Volumes survive cluster disconnect:** persistent volumes are retained when a cluster disconnects. See [Volume lifecycle on cluster disconnect](/configuration/volumes#volume-lifecycle-on-cluster-disconnect).
- **Selective mode without restarts:** namespace access changes apply automatically, and the Console warns you before removing a namespace with running pods. See [Selective mode](/configuration/cluster-setup#selective-rbac).
- **GPU Node Pools on Azure:** NVIDIA drivers are provided automatically. You only choose the Linux distribution. See [Node Pools on Azure](/cloud-providers/azure#node-pools-on-azure).
- **Simpler GCP onboarding:** three predefined roles, with clear prerequisites. See [Google Cloud](/cloud-providers/gcp).
- **Richer node details:** the Console shows each node's VM type, Spot or On Demand capacity, and GPU model and VRAM. See [Viewing remote nodes](/core-concepts/jelly-nodes#viewing-remote-nodes).

## August 2026

### New

- **AWS:** connect your AWS account using an IAM role that JellyCloud assumes. No long-lived access keys are stored. See [AWS](/cloud-providers/aws).
- **Namespace-level policies:** set scheduling defaults once for a namespace, and every workload in it inherits them. See [Apply to a whole namespace](/configuration/workload-policies#apply-to-a-whole-namespace).
- **Mode of operation:** choose whether JellyCloud schedules workloads by default (`allowed`) or only on request (`forbidden`), at cluster, namespace, or workload level. See [Mode of operation](/configuration/workload-policies#mode-of-operation).
- **Private registries:** service account `imagePullSecrets`, Google Artifact Registry through GCP Workload Identity, and AKS clusters with multiple managed identities. See [Private registry](/configuration/cluster-setup#private-registry).
- **Disconnecting a cluster:** a documented way to remove JellyCloud from a cluster. See [Disconnecting a cluster](/configuration/cluster-setup#disconnecting-a-cluster).

### Changed

- **Policies v2:** a unified set of scheduling settings for mode, priority, Autoscaler use, and node selection. See [Workload Policies](/configuration/workload-policies).
- **Least-privilege custom roles:** the minimum permissions for GCP and Azure custom roles. See [Google Cloud](/cloud-providers/gcp#permissions-reference) and [Microsoft Azure](/cloud-providers/azure#custom-role-minimum-required-permissions).

## July 2026

### New

- **Microsoft Azure and DigitalOcean:** two new cloud providers. See [Microsoft Azure](/cloud-providers/azure) and [DigitalOcean](/cloud-providers/digitalocean).
- **Spot and Spot First capacity:** run Node Pools on Spot instances, with automatic draining before revocation, or let JellyCloud find Spot capacity and fall back to On-Demand. See [Node Pools](/configuration/nodes-and-node-pools#node-pools).
- **Multi-region Node Pools:** select several regions and zones in priority order. See [Node Pools](/configuration/nodes-and-node-pools#node-pools).
- **Deployment methods:** install with the automated Supervisor, or manage the Helm charts yourself with ArgoCD or CI pipelines. See [Deployment methods](/configuration/cluster-setup#deployment-methods).
- **Node-to-node connectivity control:** enable or disable direct S2S connections between nodes. See [Security](/core-concepts/security#node-to-node-connectivity-s2s).

### Changed

- **Block device volumes:** `volumeMode: Block` volumes are supported. See [Block device volumes](/configuration/volumes#block-device-volumes).
- **Enable and disable Node Pools:** pause autoscaling for a pool without deleting it.
- **Selective mode setup:** a dedicated Helm chart for granting namespace access. See [Selective mode](/configuration/cluster-setup#selective-rbac).

## June 2026

### New

- **Hetzner:** a new cloud provider. See [Hetzner](/cloud-providers/hetzner).
- **Node Pools (Autoscaler):** JellyCloud provisions and scales compute for you. See [Node Pools](/configuration/nodes-and-node-pools#node-pools).
- **Selective access mode:** limit JellyCloud to the namespaces you choose. See [Cluster Setup](/configuration/cluster-setup#access-modes) and [Security](/core-concepts/security).
- **PVC passthrough:** mount storage that is already attached to self-hosted nodes. See [PVC Passthrough](/configuration/volumes#pvc-passthrough-self-hosted-nodes).

## May 2026

### New

- **Cloud providers:** Google Cloud, Civo, and Crusoe. See [Cloud Providers](/cloud-providers).
- **Persistent volumes:** dynamic PVCs follow your pods to remote nodes, and object storage works without changes. See [Persistent Volumes](/core-concepts/persistent-volumes).
- **Scheduling policies:** control where workloads run, by mode, cloud provider, region, and Node Pool. See [Workload Policies](/configuration/workload-policies).

