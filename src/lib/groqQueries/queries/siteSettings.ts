import { defineQuery } from 'next-sanity';
import { sanityFetch } from '@/sanity/utils/live';
import type {
  SITE_SETTINGS_QUERY_RESULT,
  SITEWIDE_METADATA_QUERY_RESULT
} from '@sanityTypes/generatedTypes';

const BasicLinkFragment = `
  _type,
  internalLink{
    linkText,
    slug
  },
  externalLink{
    linkText,
    url
  }
`;

const SITE_SETTINGS_QUERY = defineQuery(`*[_type == "siteSettings"][0]{
  mainNav{
    _type,
    companyLogo,
    navTabs[]{
      _type,
      _key,
      link{
        ${BasicLinkFragment}
      },
      secondLevelLinks[]{
        _type,
        _key,
        secondLevelLink{
          ${BasicLinkFragment}
        },
        thirdLevelLinks[]{
          _key,
          ${BasicLinkFragment}
        }
      }
    }
  },
  footer{
    _type,
    legalLinks[]{
      _key,
      ${BasicLinkFragment}
    },
    siteLinks[]{
      _key,
      ${BasicLinkFragment}
    },
    socialLinks[]{
      _key,
      icon,
      link{
        externalLink{
          url,
          linkText
        }
      }
    },
    copyrightText
  }
}`);

const getSiteSettings =
  async (): Promise<SITE_SETTINGS_QUERY_RESULT | null> => {
    try {
      const { data } = await sanityFetch({
        query: SITE_SETTINGS_QUERY
      });

      return data as SITE_SETTINGS_QUERY_RESULT;
    } catch (err) {
      console.error(`Error fetching site settings: ${err}`);
      return null;
    }
  };

const SITEWIDE_METADATA_QUERY = defineQuery(`*[_type == "siteSettings"][0]{
  seo{
    metaTitle,
    metaDescription,
    metaKeywords[]
  }
}`);

const getSitewideMetaData =
  async (): Promise<SITEWIDE_METADATA_QUERY_RESULT | null> => {
    try {
      const { data } = await sanityFetch({
        query: SITEWIDE_METADATA_QUERY,
        // Metadata should never contain stega
        stega: false
      });

      return data as SITEWIDE_METADATA_QUERY_RESULT;
    } catch (err) {
      console.error(`Error fetching site-wide metadata: ${err}`);
      return null;
    }
  };

export { getSiteSettings, getSitewideMetaData };
