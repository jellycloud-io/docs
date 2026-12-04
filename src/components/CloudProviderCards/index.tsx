import React from 'react';
import styles from './styles.module.css';

interface CloudProvider {
  id: string;
  displayName: string;
  description: string;
  logo: string;
  color: string;
  href: string;
  badges: string[];
}

const providers: CloudProvider[] = [
  {
    id: 'gcp',
    displayName: 'Google Cloud',
    description:
      "Innovative cloud platform leveraging Google's infrastructure and expertise in data analytics, machine learning, and container orchestration.",
    logo: 'https://cloud.google.com/favicon.ico',
    color: '#4285f4',
    href: '/cloud-providers/gcp',
    badges: ['General Compute', 'GPU', 'High Performance'],
  },
  {
    id: 'civo',
    displayName: 'Civo',
    description:
      'Cloud-native Kubernetes platform focused on simplicity and speed, with fast deployment times and developer-friendly tools.',
    logo: 'https://www.civo.com/favicon.ico',
    color: '#239dff',
    href: '/cloud-providers/civo',
    badges: ['General Compute', 'Cost Effective'],
  },
  {
    id: 'lambda',
    displayName: 'Lambda Labs',
    description:
      'GPU cloud platform specialized for AI and ML workloads, offering on-demand access to NVIDIA GPUs at competitive pricing.',
    logo: 'https://lambdalabs.com/favicon.ico',
    color: '#6366f1',
    href: '/cloud-providers/lambda-labs',
    badges: ['GPU Specialized', 'High Performance'],
  },
  {
    id: 'crusoe',
    displayName: 'Crusoe',
    description:
      'Clean energy-powered GPU cloud built for AI infrastructure, offering NVIDIA H100, H200, A100, and L40S GPUs.',
    logo: 'https://www.crusoe.ai/favicon.ico',
    color: '#00d4aa',
    href: '/cloud-providers/crusoe',
    badges: ['GPU Specialized', 'High Performance'],
  },
  {
    id: 'hetzner',
    displayName: 'Hetzner',
    description:
      'German cloud provider offering excellent price-to-performance ratio with reliable infrastructure. Popular in Europe for cost-effective hosting solutions.',
    logo: 'https://www.hetzner.com/favicon.ico',
    color: '#d50c2d',
    href: '/cloud-providers/hetzner',
    badges: ['General Compute', 'Cost Effective', 'High Performance'],
  },
  {
    id: 'azure',
    displayName: 'Microsoft Azure',
    description:
      "Microsoft's enterprise cloud platform offering comprehensive compute, storage, networking, and AI services with global scale and enterprise-grade compliance.",
    logo: 'https://azure.microsoft.com/favicon.ico',
    color: '#0078D4',
    href: '/cloud-providers/azure',
    badges: ['General Compute', 'GPU', 'Enterprise'],
  },
  {
    id: 'digitalocean',
    displayName: 'DigitalOcean',
    description:
      'Developer-friendly cloud platform offering simple, cost-effective compute, storage, and managed Kubernetes services.',
    logo: 'https://www.digitalocean.com/favicon.ico',
    color: '#0080FF',
    href: '/cloud-providers/digitalocean',
    badges: ['General Compute', 'Cost Effective'],
  },
  {
    id: 'aws',
    displayName: 'AWS',
    description:
      'Market-leading cloud platform offering the most comprehensive set of cloud services with global infrastructure and enterprise-grade solutions.',
    logo: 'https://a0.awsstatic.com/libra-css/images/site/touch-icon-ipad-144-smile.png',
    color: '#ff9900',
    href: '/cloud-providers/aws',
    badges: ['General Compute', 'GPU Specialized', 'High Performance'],
  },
  {
    id: 'oracle',
    displayName: 'Oracle Cloud',
    description:
      'Enterprise cloud platform optimized for Oracle workloads with strong database services and competitive pricing for compute resources.',
    logo: 'https://www.oracle.com/favicon.ico',
    color: '#f80000',
    href: '/cloud-providers/oracle',
    badges: ['General Compute', 'GPU Specialized', 'Cost Effective'],
  },
  {
    id: 'nebius',
    displayName: 'Nebius',
    description:
      'AI-native GPU cloud offering NVIDIA H100, H200, and L40S GPUs with InfiniBand interconnect, from single-node instances to thousand-GPU clusters.',
    logo: 'https://nebius.com/favicon.ico',
    color: '#00d1b2',
    href: '/cloud-providers/nebius',
    badges: ['GPU Specialized', 'High Performance'],
  },
];

export default function CloudProviderCards(): JSX.Element {
  return (
    <div className={styles.grid} data-provider-cards>
      {providers.map((provider) => (
        <a
          key={provider.id}
          href={provider.href}
          className={styles.card}
          data-provider-card
          data-name={provider.displayName}
          data-description={provider.description}
        >
          <div className={styles.accent} style={{ backgroundColor: provider.color }} />
          <div className={styles.body}>
            <div className={styles.header}>
              <img
                src={provider.logo}
                alt={provider.displayName}
                className={styles.logo}
                onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
              />
              <span className={styles.name}>{provider.displayName}</span>
            </div>
            <p className={styles.description}>{provider.description}</p>
            <div className={styles.badges}>
              {provider.badges.map((badge) => (
                <span key={badge} className={styles.badge}>
                  {badge}
                </span>
              ))}
            </div>
          </div>
        </a>
      ))}
    </div>
  );
}
