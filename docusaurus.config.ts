import {themes as prismThemes} from 'prism-react-renderer';
import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';
import * as dotenv from 'dotenv';
import * as path from 'path';
import rehypeAgentMarkdown, {remarkFixIndexLinks} from './src/plugins/rehype-agent-markdown.mjs';

const DEPLOY_ENV = process.env.DEPLOY_ENV ?? 'prod';
dotenv.config({path: path.resolve(__dirname, `.env.${DEPLOY_ENV}`)});

const siteUrl = process.env.SITE_URL ?? 'https://docs.jellycloud.io';
const consoleUrl = process.env.CONSOLE_URL ?? 'https://console.jellycloud.io';
const docsEditUrl = process.env.DOCS_EDIT_URL;

const urlTokens: Record<string, string> = {
  CONSOLE_URL: consoleUrl,
};

function remarkReplaceUrlTokens() {
  return (tree: import('mdast').Root) => {
    const {visit} = require('unist-util-visit');
    visit(tree, (node: import('unist').Node & {url?: string; value?: string}) => {
      if (node.url) {
        node.url = node.url.replace(/\{\{(\w+)\}\}/g, (_: string, key: string) => urlTokens[key] ?? `{{${key}}}`);
      }
      if (node.type === 'html' && node.value) {
        node.value = node.value.replace(/\{\{(\w+)\}\}/g, (_: string, key: string) => urlTokens[key] ?? `{{${key}}}`);
      }
    });
  };
}

const config: Config = {
  title: 'JellyCloud',
  tagline: 'Cloud infrastructure that just works',
  favicon: 'img/favicon.svg',

  future: {
    v4: true,
  },

  url: siteUrl,
  baseUrl: '/',

  organizationName: 'jellycloud-io',
  projectName: 'docs',

  customFields: {
    consoleUrl,
  },

  onBrokenLinks: 'throw',
  onBrokenMarkdownLinks: 'warn',

  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  presets: [
    [
      'classic',
      {
        docs: {
          sidebarPath: './sidebars.ts',
          editUrl: docsEditUrl,
          routeBasePath: '/',
          remarkPlugins: [remarkReplaceUrlTokens],
        },
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
        gtag: {
          trackingID: 'G-721ZLR0KJW',
          anonymizeIP: true,
        },
      } satisfies Preset.Options,
    ],
  ],

  plugins: [
    // Lets docs import files as text with `?raw` (e.g. the onboarding scripts in static/scripts)
    () => ({
      name: 'raw-source-loader',
      configureWebpack: () => ({
        module: {rules: [{resourceQuery: /raw/, type: 'asset/source'}]},
      }),
    }),
    [
      '@signalwire/docusaurus-plugin-llms-txt',
      {
        siteTitle: 'JellyCloud Documentation',
        siteDescription:
          'JellyCloud extends your Kubernetes clusters to run workloads on compute across cloud providers and your own machines.',
        depth: 1,
        enableDescriptions: false,
        includeOrder: [
          '/quick-start',
          '/whats-new',
          '/core-concepts/**',
          '/configuration/**',
          '/cloud-providers/**',
          '/integrations/**',
          '/supported-platforms/**',
          '/ai-serving/**',
          '/recipes/**',
          '/support',
        ],
        onRouteError: 'warn',
        content: {
          beforeDefaultRehypePlugins: [rehypeAgentMarkdown],
          remarkPlugins: [remarkFixIndexLinks],
          routeRules: [
            {route: '/quick-start', categoryName: 'Quick Start'},
            {route: '/whats-new', categoryName: "What's New"},
            {route: '/cloud-providers/**', categoryName: 'Cloud Providers'},
            {route: '/supported-platforms/**', categoryName: 'Supported Platforms'},
            {route: '/configuration/**', categoryName: 'Configuration'},
            {route: '/core-concepts/**', categoryName: 'Core Concepts'},
            {route: '/integrations/**', categoryName: 'Integrations'},
            {route: '/ai-serving/**', categoryName: 'AI Serving'},
            {route: '/recipes/**', categoryName: 'Recipes'},
            {route: '/support', categoryName: 'Support'},
          ],
          enableMarkdownFiles: true,
          enableLlmsFullTxt: false,
          relativePaths: false,
          includeDocs: true,
          includePages: false,
          includeBlog: false,
        },
      },
    ],
    [
      '@docusaurus/plugin-client-redirects',
      {
        // Old URLs kept working after the Configuration restructure (2026-10)
        redirects: [
          {from: '/deployment-options', to: '/configuration'},
          {from: '/deployment-options/cluster-deployment', to: '/configuration/cluster-setup'},
          {from: '/policies', to: '/configuration/workload-policies'},
          {from: '/core-concepts/proxy-pod', to: '/core-concepts/network-proxy'},
        ],
      },
    ],
  ],

  themeConfig: {
    image: 'img/jellycloud-social-card.jpg',
    colorMode: {
      respectPrefersColorScheme: true,
    },
    navbar: {
      title: '',
      logo: {
        alt: 'JellyCloud Logo',
        src: 'img/logo.png',
        srcDark: 'img/logo-dark.png',
      },
      items: [
        {
          type: 'docSidebar',
          sidebarId: 'mainSidebar',
          position: 'left',
          label: 'Docs',
        },
        {
          href: consoleUrl,
          label: 'Console',
          position: 'right',
          className: 'navbar-console-button',
        },
        {
          href: 'https://discord.gg/6GtvRvSj',
          position: 'right',
          className: 'navbar-icon-discord',
          'aria-label': 'Discord community',
        },
        {
          href: 'https://github.com/jellycloud-io/docs',
          position: 'right',
          className: 'navbar-icon-github',
          'aria-label': 'GitHub repository',
        },
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: 'Documentation',
          items: [
            {label: 'Introduction', to: '/'},
            {label: 'Quick Start', to: '/quick-start'},
            {label: 'Core Concepts - TBD', to: '/core-concepts'},
          ],
        },
        {
          title: 'Platform - TBD',
          items: [
            {label: 'Supported Platforms', to: '/supported-platforms'},
            {label: 'Cloud Providers', to: '/cloud-providers/'},
            {label: 'AI Serving', to: '/ai-serving'},
            {label: 'Workload Policies', to: '/configuration/workload-policies'},
          ],
        },
        {
          title: 'Resources',
          items: [
            {label: 'Recipes', to: '/recipes'},
            {label: 'Support', to: '/support'},
          ],
        },
      ],
      copyright: `Copyright © ${new Date().getFullYear()} JellyCloud. Built with Docusaurus.`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
      additionalLanguages: ['bash', 'yaml', 'json', 'docker'],
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
