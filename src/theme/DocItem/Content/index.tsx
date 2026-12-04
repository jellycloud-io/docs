import React, {type ReactNode} from 'react';
import Content from '@theme-original/DocItem/Content';
import type ContentType from '@theme/DocItem/Content';
import type {WrapperProps} from '@docusaurus/types';
import Head from '@docusaurus/Head';
import {useDoc} from '@docusaurus/plugin-content-docs/client';
import PageActions, {markdownPath} from '@site/src/components/PageActions';

type Props = WrapperProps<typeof ContentType>;

export default function ContentWrapper(props: Props): ReactNode {
  const {metadata} = useDoc();
  return (
    <>
      <Head>
        <link rel="alternate" type="text/markdown" href={markdownPath(metadata.permalink)} />
      </Head>
      <PageActions permalink={metadata.permalink} />
      <Content {...props} />
    </>
  );
}
