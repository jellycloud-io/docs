---
id: oracle
title: Oracle Cloud
sidebar_position: 9
---

import CodeBlock from '@theme/CodeBlock';
import ociScript from '@site/static/scripts/jellycloud-oci-onboard.sh?raw';

# Oracle Cloud

## Connect your account {#credentials}

Connect your Oracle Cloud Infrastructure (OCI) account to JellyCloud using an API signing key for a dedicated OCI user, created by the JellyCloud onboarding script. JellyCloud is scoped to a single compartment.

JellyCloud needs permission to manage compute, networking, and block storage in that compartment. The script creates a policy in the root compartment with the following statements, where `<group>` is the group it creates and `<compartment-ocid>` is the compartment you select:

| Policy statement | Purpose |
|---|---|
| `Allow group <group> to manage instance-family in compartment id <compartment-ocid>` | Create and manage VM instances |
| `Allow group <group> to manage virtual-network-family in compartment id <compartment-ocid>` | Create and manage networking for the instances |
| `Allow group <group> to manage volume-family in compartment id <compartment-ocid>` | Create and manage block volumes |
| `Allow group <group> to manage app-catalog-listing in compartment id <compartment-ocid>` | Use Marketplace images for boot disks |
| `Allow group <group> to manage object-family in compartment id <compartment-ocid>` | Create the model cache bucket and its customer secret key |
| `Allow group <group> to inspect tenancies in tenancy` | Read tenancy details and region subscriptions |

The policy lives in the root compartment because its last statement applies to the whole tenancy. All other statements apply to the selected compartment only.

### Run the onboarding script

:::warning Review the script before you run it
The script creates IAM resources and a tenancy-level policy. Read the script before you run it, and make sure it matches your organization's security policies.
:::

<details>
<summary>View the script</summary>

<CodeBlock language="bash" title="jellycloud-oci-onboard.sh">{ociScript}</CodeBlock>

</details>

To run it:

1. Sign in to the [OCI Console](https://cloud.oracle.com/) as a tenancy administrator, then open **Developer tools** → **Cloud Shell** from the top bar.
2. Download and run the script:

   ```bash
   curl -sSLfO 'https://docs.jellycloud.io/scripts/jellycloud-oci-onboard.sh' && bash jellycloud-oci-onboard.sh
   ```

3. Answer the prompts: the compartment, the identity domain (**Default** is recommended), and, for a new user, an email address. Select an existing compartment or create a new one (default name `jellycloud`). The root compartment is not allowed, so each JellyCloud environment, such as dev or prod, gets its own compartment.
4. When the script finishes, copy the **Oracle configuration** block and the **Compartment OCID** it prints. Download the private key from the Cloud Shell menu (**Download**), using the path the script prints.
5. After you add the provider in JellyCloud, delete the key and configuration files from Cloud Shell with the `rm` command the script prints.

### Add to JellyCloud

In the Console, navigate to the **Providers** page, select **Oracle**, and click **Connect**. In the **Credentials** section:

1. Under **Fill fields from Oracle**, click **Paste Oracle configuration**.
2. Paste the configuration the script printed into the **Oracle configuration** box, then click **Fill fields**. JellyCloud fills in **User OCID**, **Fingerprint**, **Tenancy OCID**, and the home region.
3. Enter the **Compartment OCID** the script printed.
4. Under **Private key file**, upload the private key (`.pem`) you downloaded.

Click **Apply**. JellyCloud will validate the credentials before storing them in a secured secret manager.

