import { Button, Checkbox, Input, Label, LabelledInput, SimpleCard } from '@shlinkio/shlink-frontend-kit';
import { clsx } from 'clsx';
import { toDate } from 'date-fns';
import type { FC, FormEvent } from 'react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ShlinkCreateShortUrlData, ShlinkEditShortUrlData } from '../api-contract';
import { isErrorAction } from '../api-contract/utils';
import { DomainSelector } from '../domains/DomainSelector';
import { useDomainsList } from '../domains/reducers/domainsList';
import { TagsSelector } from '../tags/helpers/TagsSelector';
import { useTagsList } from '../tags/reducers/tagsList';
import { formatIsoDate } from '../utils/dates/helpers/date';
import { LabelledDateInput } from '../utils/dates/LabelledDateInput';
import { hasValue } from '../utils/helpers';
import { ShortUrlFormCheckboxGroup } from './helpers/ShortUrlFormCheckboxGroup';
import { UseExistingIfFoundInfoIcon } from './UseExistingIfFoundInfoIcon';

export interface ShortUrlFormProps<T extends ShlinkCreateShortUrlData | ShlinkEditShortUrlData> {
  basicMode?: boolean;
  saving: boolean;
  initialState: T;
  onSave: (shortUrlData: T) => Promise<unknown>;
}

export type ShortUrlFormConnectProps = ShortUrlFormProps<ShlinkCreateShortUrlData | ShlinkEditShortUrlData>;

const isCreationData = (data: ShlinkCreateShortUrlData | ShlinkEditShortUrlData): data is ShlinkCreateShortUrlData =>
  'shortCodeLength' in data && 'customSlug' in data && 'domain' in data;

export const ShortUrlForm: FC<ShortUrlFormConnectProps> = ({ basicMode = false, saving, onSave, initialState }) => {
  const { domainsList } = useDomainsList();
  const { tagsList } = useTagsList();
  const [shortUrlData, setShortUrlData] = useState(initialState);
  const isCreation = isCreationData(shortUrlData);

  useEffect(() => {
    if (initialState.tags && initialState.tags.length > 0) {
      setShortUrlData((prev) => {
        const guaranteedTags = Array.from(new Set([...(initialState.tags ?? []), ...(prev.tags ?? [])]));
        return { ...prev, tags: guaranteedTags };
      });
    }
  }, [initialState.tags]);

  const reset = useCallback(() => setShortUrlData(initialState), [initialState]);
  const setResettableValue = useCallback((value: string, initialValue?: any) => {
    if (hasValue(value)) {
      return value;
    }

    // If an initial value was provided for this when the input is "emptied", explicitly set it to null so that the
    // value gets removed. Otherwise, set undefined so that it gets ignored.
    return hasValue(initialValue) ? null : undefined;
  }, []);
  const changeTags = useCallback(
    (tags: string[]) => {
      // Locked default tag: Always retain initialState.tags (author tag)
      const guaranteedTags = Array.from(new Set([...(initialState.tags ?? []), ...tags]));
      setShortUrlData((prev) => ({ ...prev, tags: guaranteedTags }));
    },
    [initialState.tags],
  );

  const submit = useCallback(
    async (e: FormEvent) => {
      e.preventDefault();
      const guaranteedTags = Array.from(new Set([...(initialState.tags ?? []), ...(shortUrlData.tags ?? [])]));
      const finalData = { ...shortUrlData, tags: guaranteedTags };
      return onSave(finalData)
        .then((result) => isCreation && !isErrorAction(result) && reset())
        .catch(() => {});
    },
    [initialState.tags, isCreation, onSave, reset, shortUrlData],
  );

  const basicComponents = useMemo(
    () => (
      <div className="flex flex-col gap-4">
        <Input
          size="lg"
          type="url"
          placeholder="ลิงก์ต้นทางที่ต้องการย่อ (เช่น https://...)"
          required
          value={shortUrlData.longUrl}
          onChange={(e) => setShortUrlData((prev) => ({ ...prev, longUrl: e.target.value }))}
        />
        <div className="flex flex-col lg:flex-row gap-4">
          {basicMode && isCreation && (
            <div className="w-full lg:w-1/2">
              <Input
                size="lg"
                placeholder="กำหนดชื่อย่อเอง (Custom slug)"
                value={shortUrlData.customSlug ?? ''}
                onChange={(e) => setShortUrlData((prev) => ({ ...prev, customSlug: e.target.value }))}
              />
            </div>
          )}
          <div className={clsx('w-full', { 'lg:w-1/2': basicMode })}>
            <TagsSelector
              tags={tagsList.tags}
              selectedTags={shortUrlData.tags ?? []}
              onChange={changeTags}
              placeholder="เพิ่มแท็กกำกับลิงก์"
            />
          </div>
        </div>
      </div>
    ),
    [basicMode, changeTags, isCreation, shortUrlData, tagsList.tags],
  );

  return (
    <form name="shortUrlForm" onSubmit={submit} className="flex flex-col gap-4">
      {basicMode && basicComponents}
      {!basicMode && (
        <>
          <div>
            <div className="w-full">
              <SimpleCard title="ตัวเลือกหลัก" className="card">
                {basicComponents}
              </SimpleCard>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            <div className="w-full sm:w-1/2">
              <SimpleCard title="ปรับแต่งลิงก์ย่อ" bodyClassName="flex flex-col gap-4" className="card h-full">
                <Input
                  placeholder="ชื่อกำกับลิงก์ (Title)"
                  value={shortUrlData.title ?? ''}
                  onChange={({ target }) =>
                    setShortUrlData((prev) => ({
                      ...prev,
                      title: setResettableValue(target.value, initialState.title),
                    }))
                  }
                />
                {isCreation && (
                  <>
                    <div className="flex flex-col lg:flex-row gap-4">
                      <div className="lg:w-1/2">
                        <Input
                          placeholder="กำหนดชื่อย่อเอง (Custom slug)"
                          value={shortUrlData.customSlug ?? ''}
                          onChange={(e) => setShortUrlData((prev) => ({ ...prev, customSlug: e.target.value }))}
                          disabled={hasValue(shortUrlData.shortCodeLength)}
                        />
                      </div>
                      <div className="lg:w-1/2">
                        <Input
                          type="number"
                          placeholder="ความยาวรหัสย่อ"
                          value={shortUrlData.shortCodeLength ?? ''}
                          onChange={(e) => setShortUrlData((prev) => ({ ...prev, shortCodeLength: e.target.value }))}
                          min={4}
                          disabled={hasValue(shortUrlData.customSlug)}
                        />
                      </div>
                    </div>
                    <DomainSelector
                      value={shortUrlData.domain}
                      onChange={(domain) => setShortUrlData((prev) => ({ ...prev, domain }))}
                      domains={domainsList.domains}
                    />
                  </>
                )}
              </SimpleCard>
            </div>

            <div className="w-full sm:w-1/2">
              <SimpleCard
                title="จำกัดการเข้าถึงลิงก์"
                className="card h-full"
                bodyClassName="flex flex-col gap-y-4"
              >
                <div className="flex flex-col lg:flex-row gap-4">
                  <div className="lg:w-1/2">
                    <LabelledDateInput
                      label="เริ่มใช้งานได้ตั้งแต่"
                      withTime
                      maxDate={shortUrlData.validUntil ? toDate(shortUrlData.validUntil) : undefined}
                      value={shortUrlData.validSince ? toDate(shortUrlData.validSince) : null}
                      onChange={(date) => setShortUrlData((prev) => ({ ...prev, validSince: formatIsoDate(date) }))}
                    />
                  </div>
                  <div className="lg:w-1/2">
                    <LabelledDateInput
                      label="หมดอายุเมื่อ"
                      withTime
                      minDate={shortUrlData.validSince ? toDate(shortUrlData.validSince) : undefined}
                      value={shortUrlData.validUntil ? toDate(shortUrlData.validUntil) : null}
                      onChange={(date) => setShortUrlData((prev) => ({ ...prev, validUntil: formatIsoDate(date) }))}
                    />
                  </div>
                </div>

                <LabelledInput
                  label="จำนวนคลิกสูงสุดที่อนุญาต:"
                  type="number"
                  min={1}
                  placeholder="25..."
                  value={shortUrlData.maxVisits ?? ''}
                  onChange={(e) =>
                    setShortUrlData((prev) => ({
                      ...prev,
                      maxVisits: !hasValue(e.target.value) ? null : Number(e.target.value),
                    }))
                  }
                />
              </SimpleCard>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            {isCreation && (
              <div className="w-full sm:w-1/2">
                <SimpleCard title="การตรวจสอบเพิ่มเติม" className="h-full">
                  <p className="inline-flex items-center gap-x-2">
                    <Label className="inline-flex items-center gap-x-1.5">
                      <Checkbox
                        checked={shortUrlData.findIfExists}
                        onChange={(findIfExists) => setShortUrlData((prev) => ({ ...prev, findIfExists }))}
                      />
                      ใช้ลิงก์เดิมหากมีอยู่ในระบบแล้ว
                    </Label>
                    <UseExistingIfFoundInfoIcon />
                  </p>
                </SimpleCard>
              </div>
            )}
            <div className={clsx('w-full', { 'sm:w-1/2': isCreation })}>
              <SimpleCard title="การตั้งค่าพฤติกรรมลิงก์">
                <ShortUrlFormCheckboxGroup
                  infoTooltip="This short URL will be included in the robots.txt for your Shlink instance, allowing web crawlers (like Google) to index it."
                  checked={shortUrlData.crawlable}
                  onChange={(crawlable) => setShortUrlData((prev) => ({ ...prev, crawlable }))}
                >
                  อนุญาตให้ Bot ค้นหา (Crawlable)
                </ShortUrlFormCheckboxGroup>
                <ShortUrlFormCheckboxGroup
                  infoTooltip="When this short URL is visited, any query params appended to it will be forwarded to the long URL."
                  checked={shortUrlData.forwardQuery}
                  onChange={(forwardQuery) => setShortUrlData((prev) => ({ ...prev, forwardQuery }))}
                >
                  ส่งต่อพารามิเตอร์ URL เมื่อเปลี่ยนเส้นทาง
                </ShortUrlFormCheckboxGroup>
              </SimpleCard>
            </div>
          </div>
        </>
      )}

      <div className="text-center">
        <Button type="submit" inline solid disabled={saving || !shortUrlData.longUrl} className="max-md:w-full">
          {saving ? 'กำลังบันทึก...' : 'บันทึก'}
        </Button>
      </div>
    </form>
  );
};
