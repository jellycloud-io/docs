import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';

const sidebars: SidebarsConfig = {
  mainSidebar: [
    {
      type: 'doc',
      id: 'intro',
      label: 'Introduction',
    },
    {
      type: 'doc',
      id: 'quick-start',
      label: 'Quick Start',
    },
    {
      type: 'doc',
      id: 'whats-new',
      label: "What's New",
    },
    {
      type: 'doc',
      id: 'supported-platforms/index',
      label: 'Supported Platforms',
    },
    {
      type: 'category',
      label: 'Cloud Providers',
      link: {type: 'doc', id: 'cloud-providers/index'},
      items: [
        'cloud-providers/gcp',
        'cloud-providers/civo',
        'cloud-providers/lambda-labs',
        'cloud-providers/crusoe',
        'cloud-providers/hetzner',
        'cloud-providers/azure',
        'cloud-providers/digitalocean',
        'cloud-providers/aws',
        'cloud-providers/oracle',
        'cloud-providers/nebius',
      ],
    },
    {
      type: 'category',
      label: 'Core Concepts',
      link: {type: 'doc', id: 'core-concepts/index'},
      items: [
        'core-concepts/architecture',
        'core-concepts/jelly-nodes',
        'core-concepts/network-proxy',
        'core-concepts/persistent-volumes',
        'core-concepts/security',
      ],
    },
    {
      type: 'category',
      label: 'Configuration',
      link: {type: 'doc', id: 'configuration/index'},
      items: [
        'configuration/cluster-setup',
        'configuration/nodes-and-node-pools',
        'configuration/volumes',
        'configuration/workload-policies',
      ],
    },
    {
      type: 'category',
      label: 'Integrations',
      link: {type: 'doc', id: 'integrations/index'},
      items: ['integrations/datadog', 'integrations/groundcover'],
    },
    {
      type: 'doc',
      id: 'ai-serving/index',
      label: 'AI Serving',
    },
    {
      type: 'doc',
      id: 'recipes/index',
      label: 'Recipes',
    },
    {
      type: 'doc',
      id: 'support/index',
      label: 'Support',
    },
  ],
};

export default sidebars;
