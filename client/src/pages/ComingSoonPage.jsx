import { useLocation } from 'react-router-dom';
import { Hammer } from 'lucide-react';
import Card from '../components/ui/Card';
import EmptyState from '../components/ui/EmptyState';
import { getPageTitle } from '../layouts/navigation';

export default function ComingSoonPage() {
  const { pathname } = useLocation();
  return (
    <Card>
      <EmptyState
        icon={Hammer}
        title={`${getPageTitle(pathname)} is coming soon`}
        description="This screen is built in the next development batch."
      />
    </Card>
  );
}