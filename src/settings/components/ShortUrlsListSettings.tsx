import { Label, OrderingDropdown, SimpleCard } from '@shlinkio/shlink-frontend-kit';
import type { FC } from 'react';
import type { ShortUrlsListSettings as ShortUrlsSettings } from '..';
import { useSetting } from '..';
import { LabelledToggle } from './fe-kit/LabelledToggle';

export type ShortUrlsListSettingsProps = {
  onChange: (settings: ShortUrlsSettings) => void;
  defaultOrdering: NonNullable<ShortUrlsSettings['defaultOrdering']>;
};

const SHORT_URLS_ORDERABLE_FIELDS = {
  dateCreated: 'วันที่สร้าง (Created at)',
  shortCode: 'ลิงก์ย่อ (Short URL)',
  longUrl: 'ลิงก์ต้นทาง (Long URL)',
  title: 'ชื่อกำกับ (Title)',
  visits: 'จำนวนคลิก (Visits)',
};

export const ShortUrlsListSettings: FC<ShortUrlsListSettingsProps> = ({ onChange, defaultOrdering }) => {
  const shortUrlsList = useSetting('shortUrlsList');
  const confirmDeletions = shortUrlsList?.confirmDeletions ?? true;

  return (
    <SimpleCard title="Short URLs list" className="card" bodyClassName="flex flex-col gap-4">
      <LabelledToggle
        checked={confirmDeletions}
        onChange={(confirmDeletions) => onChange({ ...shortUrlsList, confirmDeletions })}
        helpText={
          <>
            When deleting a short URL, confirmation <b>{confirmDeletions ? 'will' : "won't"}</b> be required.
          </>
        }
      >
        ขอการยืนยันก่อนลบลิงก์ย่อเสมอ
      </LabelledToggle>
      <div className="flex flex-col gap-1.5">
        <Label>การเรียงลำดับเริ่มต้นสำหรับรายการลิงก์ย่อ:</Label>
        <OrderingDropdown
          buttonClassName="w-full"
          items={SHORT_URLS_ORDERABLE_FIELDS}
          order={shortUrlsList?.defaultOrdering ?? defaultOrdering}
          onChange={(newOrder) =>
            onChange({ defaultOrdering: !newOrder.dir && !newOrder.field ? undefined : newOrder })
          }
        />
      </div>
    </SimpleCard>
  );
};
