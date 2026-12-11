import { Fragment } from 'react';
import Link from 'next/link';
import conditionalClasses from '@/lib/utils/conditionalClasses';
import type { ThirdLevelLinkRes } from '@sanityTypes/derivedTypes';

type MobileThirdLinksProps = {
  thirdLevelLinks: ThirdLevelLinkRes;
  parentLink: string;
  childSlug: string;
  childText?: string;
  isOpen: boolean;
};

const MobileThirdLinks = ({
  thirdLevelLinks,
  parentLink,
  childSlug,
  childText,
  isOpen
}: MobileThirdLinksProps) => {
  return (
    <ul
      className={conditionalClasses(
        'w-full flex-col bg-fuchsia-900 transition-all',
        isOpen ? 'flex' : 'hidden'
      )}
      aria-hidden={!isOpen}
      data-testid="thirdLinks"
    >
      {thirdLevelLinks.map(({ _key: grandChildKey, internalLink }, idx) => {
        const linkTabIndex = isOpen ? undefined : -1;

        return (
          <Fragment key={grandChildKey}>
            {idx === 0 && parentLink && childSlug ? (
              <>
                <li key={grandChildKey}>
                  <Link
                    href={`/${parentLink}/${childSlug}`}
                    className="font-semibold"
                    tabIndex={linkTabIndex}
                  >
                    BROWSE ALL {childText?.toUpperCase()}
                  </Link>
                </li>
                <li>
                  <Link
                    href={`/${parentLink}/${childSlug}/${internalLink?.slug?.current || ''}`}
                    tabIndex={linkTabIndex}
                  >
                    {internalLink?.linkText}
                  </Link>
                </li>
              </>
            ) : (
              <li>
                <Link
                  href={`/${parentLink}/${childSlug}/${internalLink?.slug?.current || ''}`}
                  tabIndex={linkTabIndex}
                >
                  {internalLink?.linkText}
                </Link>
              </li>
            )}
          </Fragment>
        );
      })}
    </ul>
  );
};

export default MobileThirdLinks;
