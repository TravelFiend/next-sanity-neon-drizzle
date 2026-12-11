import { defineQuery } from 'next-sanity';
import contentBlocksFragment from '../fragments/contentblock';
import seoFragment from '../fragments/seo';
import { sanityFetch } from '@/sanity/utils/live';
import { HOMEPAGE_QUERY_RESULT } from '@/sanity/types/generatedTypes';

const HOMEPAGE_QUERY = defineQuery(`*[_type == "homepage"][0]{
  contentBlocks[]{
    ${contentBlocksFragment}
  },
  ${seoFragment}
}`);

const getHomepage = async (): Promise<HOMEPAGE_QUERY_RESULT | null> => {
  try {
    const { data } = await sanityFetch({
      query: HOMEPAGE_QUERY
    });

    return data as HOMEPAGE_QUERY_RESULT;
  } catch (err) {
    console.error('Error fetching homepage content:', err);
    return null;
  }
};

export { getHomepage };
