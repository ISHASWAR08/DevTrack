import Badge from '../../../components/ui/Badge';
import { FALLBACK_BADGE, STATUS_STYLES } from '../constants';

export default function StatusBadge({ status }) {
  return <Badge className={STATUS_STYLES[status]?.badge ?? FALLBACK_BADGE}>{status}</Badge>;
}