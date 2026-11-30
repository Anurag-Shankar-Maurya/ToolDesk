'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getToolById, type CategoryId } from '@/lib/tools-registry';
import { useToolkit } from '@/components/ToolkitContext';
import { ToolWorkbench } from '@/components/ToolUI';
import { ToolRenderer } from '@/components/ToolRenderer';

export function ToolPageClient({ toolId }: { toolId: string }) {
  const router = useRouter();
  const { recordRecent, setAudienceFilter, setActiveCategory } = useToolkit();
  const tool = getToolById(toolId);

  useEffect(() => {
    if (tool) {
      recordRecent(tool.id);
    }
  }, [tool, recordRecent]);

  if (!tool) return null;

  const handleNavigateHome = () => {
    setAudienceFilter('all');
    setActiveCategory(null);
    router.push('/');
  };

  const handleSelectCategory = (catId: CategoryId) => {
    setAudienceFilter('all');
    setActiveCategory(catId);
    router.push('/');
  };

  return (
    <ToolWorkbench
      tool={tool}
      onNavigateHome={handleNavigateHome}
      onSelectCategory={handleSelectCategory}
    >
      <ToolRenderer toolId={tool.id} />
    </ToolWorkbench>
  );
}
