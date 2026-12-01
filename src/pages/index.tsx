import React from 'react';
import Layout from '@theme/Layout';
/* COMPONENTS */
import HeroHeader from '@site/src/components/layout/HeroHeader';
import LiteratureCarousel from '@site/src/components/content/LiteratureCarousel';
import TestimonialSection from '@site/src/components/content/TestimonialSection';
import BlogArticlesList from '@site/src/components/content/BlogArticlesList';
import WhyPodmanSection from '@site/src/components/content/WhyPodmanSection';
import SupportingOrganizationsSection from '@site/src/components/content/SupportingOrganizationsSection';
/* PAGE DATA */
import { header } from '@site/static/data/home';

/* PAGE CONTENT */
function IndexPage() {
  return (
    <Layout>
      <HeroHeader {...header} />
      <WhyPodmanSection />
      <SupportingOrganizationsSection />
      <TestimonialSection />
      <BlogArticlesList
        limit={4}
        title="Latest Podman News"
        titleColor="text-purple-700 dark:text-white"
        containerLayout="grid"
      />
      <LiteratureCarousel />
    </Layout>
  );
}

export default IndexPage;
