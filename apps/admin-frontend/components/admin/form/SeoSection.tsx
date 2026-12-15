'use client';

import type { Control, FieldErrors, UseFormRegister } from 'react-hook-form';
import { useWatch } from 'react-hook-form';
import type { PackageInput } from '../../../schemas/package.schema';
import { inputClass, labelClass } from '../../../lib/formStyles';
import { FieldError } from './FieldError';
import { SectionCard } from './SectionCard';

const META_TITLE_MAX = 70;
const META_DESCRIPTION_MAX = 160;
const META_KEYWORDS_MAX = 255;

interface SeoSectionProps {
  control: Control<PackageInput>;
  register: UseFormRegister<PackageInput>;
  errors: FieldErrors<PackageInput>;
}

export function SeoSection({ control, register, errors }: SeoSectionProps) {
  const metaTitle = useWatch({ control, name: 'metaTitle' }) ?? '';
  const metaDescription = useWatch({ control, name: 'metaDescription' }) ?? '';

  return (
    <SectionCard title="SEO (optional)" description="Controls how this package appears in Google search results. Leave blank to fall back to the title and description above.">
      <div>
        <label htmlFor="metaTitle" className={labelClass}>
          Meta title
        </label>
        <input id="metaTitle" className={inputClass} maxLength={META_TITLE_MAX} {...register('metaTitle')} />
        <div className="mt-1 flex items-center justify-between">
          <FieldError message={errors.metaTitle?.message} />
          <span className="text-xs text-slate-400">{metaTitle.length}/{META_TITLE_MAX}</span>
        </div>
        <p className="mt-1 text-xs text-slate-400">
          Shown as the search result&apos;s blue link. Aim for 50–60 characters — Google truncates around 60.
        </p>
      </div>

      <div className="mt-4">
        <label htmlFor="metaDescription" className={labelClass}>
          Meta description
        </label>
        <textarea id="metaDescription" rows={3} className={inputClass} maxLength={META_DESCRIPTION_MAX} {...register('metaDescription')} />
        <div className="mt-1 flex items-center justify-between">
          <FieldError message={errors.metaDescription?.message} />
          <span className="text-xs text-slate-400">{metaDescription.length}/{META_DESCRIPTION_MAX}</span>
        </div>
        <p className="mt-1 text-xs text-slate-400">
          Shown as the snippet under the result. Aim for 120–155 characters.
        </p>
      </div>

      <div className="mt-4">
        <label htmlFor="metaKeywords" className={labelClass}>
          Meta keywords
        </label>
        <textarea
          id="metaKeywords"
          rows={2}
          className={inputClass}
          maxLength={META_KEYWORDS_MAX}
          placeholder="kailash packages, kailash mansarovar yatra, nepal tours"
          {...register('metaKeywords')}
        />
        <FieldError message={errors.metaKeywords?.message} />
        <p className="mt-1 text-xs text-slate-400">
          Comma-separated. Google stopped using this for ranking in 2009 — kept for parity with other tools, won&apos;t move your Google ranking.
        </p>
      </div>
    </SectionCard>
  );
}
