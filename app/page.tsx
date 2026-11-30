'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { HomeView } from '@/components/HomeView';
import { useToolkit } from '@/components/ToolkitContext';
import { getToolById } from '@/lib/tools-registry';

export default function HomePage() {
  const router = useRouter();
  const {
    searchQuery,
    setSearchQuery,
    audienceFilter,
    setAudienceFilter,
    activeCategory,
    setActiveCategory,
  } = useToolkit();

  // Support legacy #tool=<id> and #privacy hash URLs by redirecting to nested routes
  useEffect(() => {
    const hash = window.location.hash.replace(/^#/, '');
    if (hash === 'privacy') {
      router.replace('/privacy');
    } else if (hash.startsWith('tool=')) {
      const matched = getToolById(hash.slice(5));
      if (matched) {
        router.replace(matched.slug);
      }
    }
  }, [router]);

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
