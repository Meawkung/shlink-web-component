import type { Order } from '@shlinkio/shlink-frontend-kit';
import type { SimplifiedTag } from './index';

export const TAGS_ORDERABLE_FIELDS = {
  tag: 'ชื่อแท็ก (Tag)',
  shortUrls: 'จำนวนลิงก์ย่อ (Short URLs)',
  visits: 'จำนวนคลิก (Visits)',
};

export type TagsOrderableFields = keyof typeof TAGS_ORDERABLE_FIELDS;

export type TagsOrder = Order<TagsOrderableFields>;

export interface TagsListChildrenProps {
  sortedTags: SimplifiedTag[];
}
