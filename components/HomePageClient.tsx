'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { HomeView } from '@/components/HomeView';
import { useToolkit } from '@/components/ToolkitContext';
import { getToolById } from '@/lib/tools-registry';

export function HomePageClient() {
  const router = useRouter();
  const {
    searchQuery,
    setSearchQuery,
    audienceFilter,
    setAudienceFilter,
    activeCategory,
    setActiveCategory,
  } = useToolkit();

  // Support legacy #tool=<id> / #privacy hash URLs and ?q=<query> OpenSearch URLs
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('q');
    if (q) {
      setSearchQuery(q);
    }

    const hash = window.location.hash.replace(/^#/, '');
    if (hash === 'privacy') {
      router.replace('/privacy');
    } else if (hash.startsWith('tool=')) {
      const matched = getToolById(hash.slice(5));
      if (matched) {
        router.replace(matched.slug);
      }
    }
  }, [router, setSearchQuery]);

  return (
    <HomeView
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      audienceFilter={audienceFilter}
      onAudienceChange={setAudienceFilter}
      activeCategory={activeCategory}
      onClearCategory={() => setActiveCategory(null)}
    />
  );
}
