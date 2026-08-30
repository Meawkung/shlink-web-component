import { Dropdown, Label, SimpleCard } from '@shlinkio/shlink-frontend-kit';
import type { FC, ReactNode } from 'react';
import type { ShortUrlCreationSettings as ShortUrlsSettings } from '..';
import { useSetting } from '..';
import { TagsSelector } from '../../tags/helpers/TagsSelector';
import { useTagsList } from '../../tags/reducers/tagsList';
import { Muted } from '../../utils/components/Muted';
import { LabelledToggle } from './fe-kit/LabelledToggle';

type TagFilteringMode = NonNullable<ShortUrlsSettings['tagFilteringMode']>;

interface ShortUrlCreationProps {
  onChange: (settings: ShortUrlsSettings) => void;
}

const tagFilteringModeText = (tagFilteringMode: TagFilteringMode | undefined): string =>
  tagFilteringMode === 'includes' ? 'แนะนำแท็กที่มีคำค้นหาอยู่ข้างใน (Includes)' : 'แนะนำแท็กที่ขึ้นต้นด้วยคำค้นหา (Starts with)';
const tagFilteringModeHint = (tagFilteringMode: TagFilteringMode | undefined): ReactNode =>
  tagFilteringMode === 'includes' ? (
    <>
      The list of suggested tags will contain those <b>including</b> provided input.
    </>
  ) : (
    <>
      The list of suggested tags will contain those <b>starting with</b> provided input.
    </>
  );

export const ShortUrlCreationSettings: FC<ShortUrlCreationProps> = ({ onChange }) => {
  const shortUrlCreation = useSetting('shortUrlCreation');
  const { tagsList } = useTagsList();
  const changeTagsFilteringMode = (tagFilteringMode: TagFilteringMode) => () =>
    onChange({ ...shortUrlCreation, tagFilteringMode });
  const changeDefaultTags = (defaultTags: string[]) =>
    onChange({ ...shortUrlCreation, defaultTags });

  return (
    <SimpleCard title="ฟอร์มสร้างลิงก์ย่อ" className="card" bodyClassName="flex flex-col gap-4">
      <LabelledToggle
        data-testid="forward-query"
        checked={shortUrlCreation?.forwardQuery ?? true}
        onChange={(forwardQuery) => onChange({ ...shortUrlCreation, forwardQuery })}
        helpText={
          <>
            The initial state of the <b>Forward query params on redirect</b> checkbox will be{' '}
            <b>{(shortUrlCreation?.forwardQuery ?? true) ? 'checked' : 'unchecked'}</b>.
          </>
        }
      >
        ตั้งค่าเริ่มต้นให้ลิงก์ย่อใหม่ส่งต่อพารามิเตอร์ URL ไปยังลิงก์ต้นทางเสมอ
      </LabelledToggle>

      <div className="flex flex-col">
        <Label className="mb-1.5">แท็กเริ่มต้นสำหรับลิงก์ย่อใหม่ (Default tags):</Label>
        <TagsSelector
          tags={tagsList.tags}
          selectedTags={shortUrlCreation?.defaultTags ?? []}
          onChange={changeDefaultTags}
          placeholder="ระบุแท็กเริ่มต้น เช่น sister, admin..."
        />
        <Muted size="sm" className="mt-0.5">
          แท็กเหล่านี้จะถูกใส่ลงในฟอร์มสร้างลิงก์ย่อให้อัตโนมัติทุกครั้งที่เปิดสร้างลิงก์ใหม่
        </Muted>
      </div>

      <div className="flex flex-col">
        <Label className="mb-1.5">โหมดค้นหาแท็กแนะนำ:</Label>
        <Dropdown buttonContent={tagFilteringModeText(shortUrlCreation?.tagFilteringMode)} buttonClassName="w-full">
          <Dropdown.Item
            selected={!shortUrlCreation?.tagFilteringMode || shortUrlCreation.tagFilteringMode === 'startsWith'}
            onClick={changeTagsFilteringMode('startsWith')}
          >
            {tagFilteringModeText('startsWith')}
          </Dropdown.Item>
          <Dropdown.Item
            selected={shortUrlCreation?.tagFilteringMode === 'includes'}
            onClick={changeTagsFilteringMode('includes')}
          >
            {tagFilteringModeText('includes')}
          </Dropdown.Item>
        </Dropdown>
        <Muted size="sm" className="mt-0.5">
          {tagFilteringModeHint(shortUrlCreation?.tagFilteringMode)}
        </Muted>
      </div>
    </SimpleCard>
  );
};
