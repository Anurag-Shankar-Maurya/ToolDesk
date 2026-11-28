import { ToolkitProvider } from '@/components/ToolkitContext';
import { AppShell } from '@/components/AppShell';
import { ServiceWorkerRegistrar } from '@/components/ServiceWorkerRegistrar';

export default function HomePage() {
  return (
    <ToolkitProvider>
      <ServiceWorkerRegistrar />
      <AppShell />
    </ToolkitProvider>
  );
}
