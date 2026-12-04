/**
 * Rehype plugin for @signalwire/docusaurus-plugin-llms-txt.
 *
 * Cleans the rendered Docusaurus HTML before it is converted to Markdown,
 * so the per-page .md files read well for AI agents.
 */

const hasClass = (node, name) =>
  Array.isArray(node.properties?.className) &&
  node.properties.className.some((c) => String(c) === name || String(c).startsWith(`${name}`));

const textOf = (node) => {
  if (!node) return '';
  if (node.type === 'text') return node.value;
  if (node.tagName === 'svg') return '';
  return (node.children || []).map(textOf).join('');
};

const el = (tagName, properties, children) => ({type: 'element', tagName, properties: properties || {}, children: children || []});
const txt = (value) => ({type: 'text', value});

function transform(node) {
  if (!node.children) return;

  node.children = node.children.flatMap((child) => {
    if (child.type !== 'element') return [child];

    // Heading anchor links ("Direct link to ...")
    if (child.tagName === 'a' && hasClass(child, 'hash-link')) return [];

    // Provider cards: one list item per card
    if (child.properties?.dataProviderCards !== undefined) {
      const items = [];
      const collect = (n) => {
        if (n.type !== 'element') return;
        if (n.properties?.dataProviderCard !== undefined) {
          const name = n.properties.dataName;
          const description = n.properties.dataDescription;
          items.push(el('li', {}, [el('a', {href: n.properties.href}, [txt(name)]), txt(`: ${description}`)]));
          return;
        }
        (n.children || []).forEach(collect);
      };
      collect(child);
      return [el('ul', {}, items)];
    }

    // Admonitions: blockquote with a bold title
    if (child.tagName === 'div' && hasClass(child, 'theme-admonition')) {
      const [heading, ...rest] = child.children.filter((c) => c.type === 'element');
      const raw = textOf(heading).trim();
      const title = raw.charAt(0).toUpperCase() + raw.slice(1);
      const content = rest.flatMap((c) => c.children || []);
      transform({children: content});
      return [el('blockquote', {}, [el('p', {}, [el('strong', {}, [txt(`${title}:`)])]), ...content])];
    }

    // Code blocks: keep the language on <code> so the fence is labelled
    if (child.tagName === 'pre') {
      const lang = (child.properties?.className || []).map(String).find((c) => c.startsWith('language-'));
      const code = (child.children || []).find((c) => c.tagName === 'code');
      if (lang && code) code.properties.className = [lang];
    }

    // Internal links: drop trailing slashes so ".md" is appended correctly
    if (child.tagName === 'a' && typeof child.properties?.href === 'string') {
      const href = child.properties.href;
      if (href.startsWith('/') && !href.startsWith('//')) {
        child.properties.href = href.replace(/\/+(?=($|#|\?))/, '') || '/';
      }
    }

    transform(child);
    return [child];
  });
}

export default function rehypeAgentMarkdown() {
  return (tree) => {
    transform(tree);
  };
}

/**
 * Remark plugin, runs after the llms-txt link rewrite.
 * Index routes resolve to "/section/" and get ".md" appended as "/section/.md";
 * the generated file is "/section.md".
 */
export function remarkFixIndexLinks() {
  const visit = (node) => {
    if ((node.type === 'link' || node.type === 'definition') && typeof node.url === 'string') {
      node.url = node.url.replace(/\/\.md(?=$|#|\?)/, '.md');
    }
    (node.children || []).forEach(visit);
  };
  return (tree) => visit(tree);
}
