---
id: gcp
title: Google Cloud (GCP)
sidebar_position: 1
---

import CodeBlock from '@theme/CodeBlock';
import gcpScript from '@site/static/scripts/jellycloud-gcp-onboard.sh?raw';

# Google Cloud (GCP)

## Connect your account {#credentials}

Connect your GCP account to JellyCloud using a service account JSON key file, created by the JellyCloud onboarding script.

JellyCloud requires permissions to manage compute instances, firewall rules, and storage on your behalf. The script grants the following three predefined GCP roles to the service account:

| Role | Role ID | Purpose |
|---|---|---|
| Compute Instance Admin (v1) | `roles/compute.instanceAdmin.v1` | Create and manage VM instances, disks, images, and network attachments |
| Compute Security Admin | `roles/compute.securityAdmin` | Create firewall rules when the default rules block the required port |
| Storage Admin | `roles/storage.admin` | Create and manage the model cache bucket |

For the individual permissions JellyCloud uses within these roles, see [Permissions reference](#permissions-reference).

### Run the onboarding script

:::warning Review the script before you run it
The script changes IAM and organization policy settings on your project. Read the script before you run it, and make sure it matches your organization's security policies.
:::

<details>
<summary>View the script</summary>

<CodeBlock language="bash" title="jellycloud-gcp-onboard.sh">{gcpScript}</CodeBlock>

</details>

To run it:

1. [Open Google Cloud Shell](https://shell.cloud.google.com/?show=terminal) and sign in with an account that has **Owner** (`roles/owner`), or **Project IAM Admin** (`roles/resourcemanager.projectIamAdmin`) in addition to its current role, on the project. **Editor** is not enough. If the organization blocks service account key creation, the account also needs **Organization Policy Administrator** (`roles/orgpolicy.policyAdmin`) at the organization or folder level.
2. Run the script:

   ```bash
   curl -sSLf 'https://docs.jellycloud.io/scripts/jellycloud-gcp-onboard.sh' | bash
   ```

3. Select the project to onboard and confirm.
4. When prompted, confirm the key download in the browser. If the download is not possible, the script prints the key so you can copy it into a file instead.

### Add to JellyCloud

In the Console, navigate to the **Providers** page and select **Google Cloud**. The form has two sections:

1. **Credentials:** upload the JSON key file.
2. **Projects:** add at least one project for JellyCloud to provision into, by its name and ID.

Click **Apply**. JellyCloud tests the connection to every project you added, then stores the credentials in a secured secret manager. Firewall rules are only configured if the default GCP rules block the required port. In most projects no changes are needed.

You can add or remove projects later from the provider's settings. Each Node Pool selects the project it provisions into, and a project cannot be removed while a Node Pool or one of its nodes still uses it. The service account must have the roles above in every project you add, and the Compute Engine API must be enabled in each of them.

#### Properties (optional)

The **Properties** section of the provider customizes the networking and metadata of the VMs JellyCloud creates. The same properties apply to every project of the provider.

- **Subnet:** the subnet for JellyCloud VMs. Leave it blank to let JellyCloud use the default subnet, or create a subnet if the project's network has none (for example, a network in custom subnet mode with the default subnets deleted). If you enter a subnet name, the subnet must exist in every region and project JellyCloud uses.
- **Network tags:** [network tags](https://cloud.google.com/vpc/docs/add-remove-network-tags) added to every VM, for example to match your firewall rules.
- **Resource labels:** key and value [labels](https://cloud.google.com/compute/docs/labeling-resources) added to every VM, for example for cost allocation.
- **Resource tags:** existing [Resource Manager tags](https://cloud.google.com/resource-manager/docs/tags/tags-overview) attached to every VM. The JellyCloud service account needs the **Tag User** role (`roles/resourcemanager.tagUser`) to attach them. The onboarding script does not grant this role, so add it yourself if you use resource tags.

You can add up to 10 entries for each list.

## Permissions reference

The tables below list every individual permission JellyCloud uses within the roles above and why. Use them to review the access you grant.

**VM lifecycle**

| Permission | Used by |
|---|---|
| `compute.instances.get` | Instance lookup before operations |
| `compute.instances.list` | Aggregated VM listing |
| `compute.instances.create` | Creating VM instances |
| `compute.instances.delete` | Deleting VM instances |
| `compute.instances.start` | Starting a stopped instance |
| `compute.instances.stop` | Stopping a running instance |
| `compute.instances.attachDisk` | Attaching a volume to an instance |
| `compute.instances.detachDisk` | Detaching a volume from an instance |

**Disks**

| Permission | Used by |
|---|---|
| `compute.disks.create` | Creating persistent volumes |
| `compute.disks.delete` | Deleting persistent volumes |
| `compute.disks.use` | Attaching a disk to an instance |
| `compute.disks.get` | Polling disk status during attach and create |

**Images, networking, and GPU**

| Permission | Used by |
|---|---|
| `compute.images.useReadOnly` | Boot disk sourced from public images (e.g. `ubuntu-os-cloud`, `debian-cloud`). Satisfied automatically for public images |
| `compute.networks.get`, `compute.networks.use` | Placing VMs on the project network |
| `compute.subnetworks.use` | Placing VMs on a subnetwork |
| `compute.acceleratorTypes.get` | GPU VMs only |

**Firewall** (conditional: only required when direct node connectivity is enabled)

| Permission | Used by |
|---|---|
| `compute.firewalls.get` | Checking whether the required firewall rule already exists |
| `compute.firewalls.create` | Creating the rule if it is missing |

**Zones, regions, and operations**

| Permission | Used by |
|---|---|
| `compute.regions.list` | Connectivity check during credential validation |
| `compute.zoneOperations.get` | Polling zonal operations (create, delete, attach, detach, start, stop) |
| `compute.regionOperations.get` | Polling regional operations |
| `compute.globalOperations.get` | Polling the firewall-create operation |

**Cloud Storage** (conditional: only required when the model-cache bucket feature is enabled)

| Permission | Used by |
|---|---|
| `storage.buckets.create` | Creating the model cache bucket |
| `storage.hmacKeys.list` | Listing existing HMAC keys before rotation |
| `storage.hmacKeys.update` | Deactivating old keys |
| `storage.hmacKeys.delete` | Removing old keys |
| `storage.hmacKeys.create` | Issuing a fresh HMAC key |

