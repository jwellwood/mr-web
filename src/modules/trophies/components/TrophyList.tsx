import { LinksList, TextList, type IListItem } from '../../../components/lists';
import Trophy from '../containers/Trophy';

export interface TrophyListItem extends IListItem {
  id: string;
}

interface Props {
  items?: TrophyListItem[];
  loading?: boolean;
  rows?: number;
}

export default function TrophyList({ items, loading, rows }: Props) {
  if (loading && !items) return <LinksList links={items} loading rows={rows} />;

  return items?.map(item => (
    <Trophy
      key={item.id}
      trophyId={item.id}
      buttonElement={
        <div style={{ width: '100%' }}>
          <TextList data={[item]} />
        </div>
      }
    />
  ));
}
