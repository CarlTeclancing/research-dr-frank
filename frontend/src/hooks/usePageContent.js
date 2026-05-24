import { useEffect, useState } from 'react';
import api from '../utils/api';
import { deepMerge, getDefaultPage } from '../content/pageDefaults';

function normalizePage(pageName, payload) {
  const defaults = getDefaultPage(pageName);
  const content = deepMerge(defaults.content, payload?.content || {});

  return {
    ...defaults,
    ...payload,
    title: payload?.title || defaults.title,
    meta_description: payload?.meta_description || defaults.meta_description,
    content,
  };
}

export default function usePageContent(pageName) {
  const [page, setPage] = useState(() => normalizePage(pageName, null));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    setLoading(true);
    api.get(`/pages/${pageName}`)
      .then((response) => {
        if (!active) return;
        setPage(normalizePage(pageName, response.data.page));
      })
      .catch(() => {
        if (!active) return;
        setPage(normalizePage(pageName, null));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [pageName]);

  return { page, content: page.content, loading };
}
