import { Badge } from '@/components/reui/badge';
import { DOCUMENT_STATUS_LABELS } from '@/modules/documents/lib/status/document-status/document-status-labels';
import type { DocumentDto } from '@/modules/documents/mappers/document-mapper';

type QuoteStatusBadgeProps = {
  status: DocumentDto['status'] | DocumentDto['effectiveStatus'];
};

function statusVariant(
  status: QuoteStatusBadgeProps['status'],
): 'default' | 'secondary' | 'outline' | 'destructive' {
  switch (status) {
    case 'accepted':
      return 'default';
    case 'sent':
      return 'secondary';
    case 'draft':
      return 'outline';
    case 'rejected':
    case 'voided':
    case 'expired':
      return 'destructive';
    default:
      return 'outline';
  }
}

export function QuoteStatusBadge({ status }: QuoteStatusBadgeProps) {
  return (
    <Badge variant={statusVariant(status)}>
      {DOCUMENT_STATUS_LABELS[status]}
    </Badge>
  );
}
