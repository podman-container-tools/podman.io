import { useState, useEffect } from 'react';

interface BlogPost {
  id: number;
  title: {
    rendered: string;
  };
  author_info: {
    author_link: string;
    display_name: string;
  };
  date?: string;
  wbDate?: string;
  jetpack_featured_media_url: string;
  link: string;
  excerpt: {
    rendered: string;
  };
}

interface UseBlogPostsReturn {
  data: BlogPost[];
  loading: boolean;
}

export const useBlogPosts = (limit = 4): UseBlogPostsReturn => {
  const [data, setData] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    const fetchData = async () => {
      try {
        const response = await fetch(
          `https://blog.podman.io/wp-json/wp/v2/posts?per_page=${limit}&_fields=id,author_info,title,wbDate,date,jetpack_featured_media_url,link,excerpt`,
          { signal: controller.signal },
        );
        if (!response.ok) {
          throw new Error(`Failed to fetch blog posts: ${response.status}`);
        }
        const jsonData = await response.json();
        if (!Array.isArray(jsonData)) {
          throw new Error('Unexpected blog posts response');
        }
        setData(jsonData);
      } catch (error) {
        if (controller.signal.aborted) return;
        console.error(error);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };
    fetchData();

    return () => controller.abort();
  }, [limit]);

  return { data, loading };
};
