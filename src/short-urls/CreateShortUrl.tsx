import { useParsedQuery } from '@shlinkio/shlink-frontend-kit';
import type { FC } from 'react';
import { useEffect, useMemo, useState } from 'react';
import type { ShlinkCreateShortUrlData } from '../api-contract';
import { useSetting } from '../settings';
import { CreateShortUrlResult } from './helpers/CreateShortUrlResult';
import { useUrlCreation } from './reducers/shortUrlCreation';
import { ShortUrlForm } from './ShortUrlForm';

export type CreateShortUrlProps = {
  basicMode?: boolean;
};

export const CreateShortUrl: FC<CreateShortUrlProps> = ({ basicMode = false }) => {
  const { createShortUrl, shortUrlCreation, resetCreateShortUrl } = useUrlCreation();
  const shortUrlCreationSettings = useSetting('shortUrlCreation');
  const { 'long-url': longUrlFromQuery = '' } = useParsedQuery<{ 'long-url'?: string }>();
  const [autoTag, setAutoTag] = useState<string | undefined>(undefined);

  useEffect(() => {
    fetch('/servers.json')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data[0]?.defaultTag) {
          setAutoTag(data[0].defaultTag);
        }
      })
      .catch(() => {});
  }, []);

  const defaultTags = useMemo(() => {
    if (shortUrlCreationSettings?.defaultTags && shortUrlCreationSettings.defaultTags.length > 0) {
      return shortUrlCreationSettings.defaultTags;
    }
    return autoTag ? [autoTag] : [];
  }, [shortUrlCreationSettings?.defaultTags, autoTag]);

  const initialState = useMemo(
    (): ShlinkCreateShortUrlData => ({
      longUrl: longUrlFromQuery,
      tags: defaultTags,
      customSlug: '',
      title: undefined,
      shortCodeLength: undefined,
      domain: '',
      validSince: undefined,
      validUntil: undefined,
      maxVisits: undefined,
      findIfExists: false,
      forwardQuery: shortUrlCreationSettings?.forwardQuery ?? true,
    }),
    [longUrlFromQuery, defaultTags, shortUrlCreationSettings?.forwardQuery],
  );

  return (
    <>
      <ShortUrlForm
        initialState={initialState}
        saving={shortUrlCreation.status === 'saving'}
        basicMode={basicMode}
        onSave={async (data) => {
          resetCreateShortUrl();
          const finalData = {
            ...data,
            tags: data.tags && data.tags.length > 0 ? data.tags : defaultTags,
          };
          return createShortUrl(finalData as ShlinkCreateShortUrlData);
        }}
      />
      <CreateShortUrlResult
        creation={shortUrlCreation}
        resetCreateShortUrl={resetCreateShortUrl}
        canBeClosed={basicMode}
      />
    </>
  );
};
