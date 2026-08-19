import { IssuersListView } from '@/modules/issuers/components/issuers/issuers-list-view';
import { EntityListHeading } from '@/shared/lists/entity/entity-list-heading';
import { appNav } from '@/shared/navigation/app-nav';

export default function IssuersPage() {
  const item = appNav.findByHref('/settings/issuers');

  return (
    <>
      <EntityListHeading
        title={item?.title ?? 'Emisores'}
        description={item && 'description' in item ? item.description : undefined}
      />
      <IssuersListView />
    </>
  );
}
