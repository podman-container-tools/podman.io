import React, { useEffect } from 'react';
import Layout from '@theme/Layout';

const PODMAN_REST_API_URL = 'https://docs.podman.io/en/latest/_static/api.html';

export default function RestApiDocsPage(): JSX.Element {
  useEffect(() => {
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, []);

  return (
    <Layout
      title="Podman REST API Reference"
      description="Interactive Podman REST API reference documentation."
      noFooter>
      <div className="h-[calc(100vh-7rem)] w-full overflow-hidden bg-white">
        <iframe
          src={PODMAN_REST_API_URL}
          title="Podman REST API Reference"
          className="block h-full w-full border-0 bg-white"
        />
      </div>
    </Layout>
  );
}
