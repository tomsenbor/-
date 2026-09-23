import { permanentRedirect } from 'next/navigation';

export default function LegacyToolsPage() {
  permanentRedirect('/ai-tools');
}
