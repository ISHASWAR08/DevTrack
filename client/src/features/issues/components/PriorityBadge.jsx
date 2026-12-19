import Badge from '../../../components/ui/Badge';
import { FALLBACK_BADGE, PRIORITY_STYLES } from '../constants';

export default function PriorityBadge({ priority }) {
  return <Badge className={PRIORITY_STYLES[priority]?.badge ?? FALLBACK_BADGE}>{priority}</Badge>;
}