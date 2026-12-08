import * as Dialog from '@radix-ui/react-dialog';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { clsx, type ClassValue } from 'clsx';
import { ChevronDown, ClipboardList, Eye, Pencil, Search, X, type LucideIcon } from 'lucide-react';
import { useId, useState, type ButtonHTMLAttributes, type FormEvent, type ReactNode } from 'react';
import { twMerge } from 'tailwind-merge';
import { cellLabel, fieldsToOptions, forms, initialValues, type Values } from './forms';
import type { Collection, Entity, Program } from './model';

export function cn(...values: ClassValue[]) { return twMerge(clsx(values)); }

const buttonVariants = cva('button', {
  variants: {
    variant: { default: 'button-primary', outline: 'button-outline', ghost: 'button-ghost' },
    size: { default: '', small: 'button-small', icon: 'button-icon' },
  },
  defaultVariants: { variant: 'default', size: 'default' },
});
type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof buttonVariants> & { asChild?: boolean };
export function Button({ asChild, className, variant, size, type = 'button', ...props }: ButtonProps) {
  const Component = asChild ? Slot : 'button';
  return <Component type={asChild ? undefined : type} className={cn(buttonVariants({ variant, size, className }))} {...props} />;
}

const tone: Record<string, string> = {
  'On track': 'green', Completed: 'green', Done: 'green', Approved: 'green', Accepted: 'green',
  Implemented: 'green', Resolved: 'green', 'SLA met': 'green', 'Within capacity': 'green',
  'At risk': 'amber', Pending: 'amber', 'In treatment': 'amber', High: 'amber', 'Follow-up required': 'amber',
  Delayed: 'red', Critical: 'red', Urgent: 'red', Failed: 'red', Blocked: 'red', Rejected: 'red',
  Overdue: 'red', 'SLA breached': 'red', 'Over capacity': 'red',
  Active: 'blue', 'In progress': 'blue', Agile: 'purple', Open: 'blue', Medium: 'blue',
};
export function Badge({ value }: { value: string }) {
  return <span className={cn('badge', 'tone-' + (tone[value] ?? 'neutral'))}><span />{value}</span>;
}
export function Progress({ value, label = 'Progress' }: { value: number; label?: string }) {
  return <div className="progress-line">
    <div className="progress-track" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.min(100, value)}>
      <span style={{ width: Math.min(100, value) + '%' }} />
    </div>
    <span>{value}%</span>
  </div>;
}
export function PageHeader({ title, detail, action }: { title: string; detail: string; action?: ReactNode }) {
  return <div className="page-heading"><div><h1>{title}</h1><p>{detail}</p></div>{action}</div>;
}
export function Panel({ title, detail, action, children, className }: {
  title: string; detail?: string; action?: ReactNode; children: ReactNode; className?: string;
}) {
  return <section className={cn('panel', className)}>
    <div className="panel-heading"><div><h2>{title}</h2>{detail && <p>{detail}</p>}</div>{action}</div>
    {children}
  </section>;
}
export function Empty({ title = 'No records found', detail = 'Adjust your filters to view more records.' }: { title?: string; detail?: string }) {
  return <div className="empty"><ClipboardList size={22} aria-hidden /><strong>{title}</strong><p>{detail}</p></div>;
}
export function Stat({ icon: Icon, title, value, detail, color = 'purple', onClick }: {
  icon: LucideIcon; title: string; value: string | number; detail?: string; color?: string; onClick?: () => void;
}) {
  const Component = onClick ? 'button' : 'article';
  return <Component className={cn('stat', onClick && 'stat-link')} onClick={onClick} type={onClick ? 'button' : undefined}>
    <div className="stat-top"><span className={'stat-icon tone-' + color}><Icon size={18} aria-hidden /></span></div>
    <p>{title}</p><strong>{value}</strong>{detail && <small>{detail}</small>}
  </Component>;
}
export function Filter({ label, value, onChange, choices }: {
  label: string; value: string; onChange: (value: string) => void; choices: { value: string; label: string }[];
}) {
  return <label className="filter-select"><span className="sr-only">{label}</span>
    <select value={value} onChange={event => onChange(event.target.value)}>{choices.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}</select>
    <ChevronDown size={14} aria-hidden />
  </label>;
}
export function SearchField({ placeholder, value, onChange }: { placeholder: string; value: string; onChange: (value: string) => void }) {
  return <label className="search-field"><Search size={16} aria-hidden /><span className="sr-only">{placeholder}</span>
    <input type="search" placeholder={placeholder} value={value} onChange={event => onChange(event.target.value)} />
  </label>;
}
export function Tabs({ label, values, value, onChange }: { label: string; values: string[]; value: string; onChange: (value: string) => void }) {
  return <div className="tabs" role="group" aria-label={label}>
    {values.map(item => <button key={item} type="button" aria-pressed={item === value} onClick={() => onChange(item)}>{item}</button>)}
  </div>;
}
export interface Column { key: string; label: string; kind?: 'badge' | 'progress'; render?: (row: Entity) => ReactNode }
export function RecordTable({ data, rows, columns, onOpen, editLabel = 'View record' }: {
  data: Program; rows: Entity[]; columns: Column[]; onOpen?: (row: Entity) => void; editLabel?: string;
}) {
  if (!rows.length) return <Empty />;
  return <div className="table-wrap"><table><thead><tr>
    {columns.map(column => <th key={column.key} scope="col">{column.label}</th>)}
    {onOpen && <th scope="col"><span className="sr-only">Details</span></th>}
  </tr></thead><tbody>{rows.map(row => <tr key={row.id}>
    {columns.map(column => {
      const value = (row as unknown as Record<string, string | number>)[column.key];
      const label = cellLabel(data, column.key, value);
      return <td key={column.key} className={column.key === 'title' ? 'record-name' : undefined}>
        {column.render ? column.render(row) : column.kind === 'badge' ? <Badge value={label} />
          : column.kind === 'progress' ? <Progress value={Number(value)} label={row.title + ' progress'} /> : label}
      </td>;
    })}
    {onOpen && <td className="row-action"><Button variant="ghost" size="icon" aria-label={editLabel + ' ' + row.title} onClick={() => onOpen(row)}>{editLabel === 'Edit' ? <Pencil size={16} /> : <Eye size={16} />}</Button></td>}
  </tr>)}</tbody></table></div>;
}

export interface Editor { collection: Collection; record?: Entity; presets?: Values; readOnly?: boolean }
export function RecordDialog({ editor, data, onClose, onSave }: {
  editor: Editor; data: Program; onClose: () => void; onSave: (collection: Collection, values: Values) => void;
}) {
  const { collection, record, presets, readOnly } = editor;
  const config = forms[collection];
  const fieldPrefix = useId();
  const [values, setValues] = useState(() => initialValues(collection, record, presets));
  const [error, setError] = useState('');
  const fields = config.fields.filter(field => !field.visible || field.visible(values));

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      onSave(collection, values);
      onClose();
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : 'The record could not be saved.');
    }
  }

  function change(key: string, value: string) {
    setValues(previous => {
      const updated = { ...previous, [key]: value };
      if (key === 'projectId') {
        for (const related of ['issueId', 'stakeholderId', 'meetingId']) {
          if (related in updated) updated[related] = '';
        }
      }
      return updated;
    });
    setError('');
  }

  return <Dialog.Root open onOpenChange={open => { if (!open) onClose(); }}>
    <Dialog.Portal><Dialog.Overlay className="dialog-overlay" /><Dialog.Content className="dialog">
      <div className="dialog-heading">
        <div><Dialog.Title>{readOnly ? record?.title : (record ? 'Edit ' : 'New ') + config.singular}</Dialog.Title>
          <Dialog.Description>{readOnly ? 'Review the saved record.' : 'Saved changes appear automatically in the Activity Log.'}</Dialog.Description></div>
        <Dialog.Close asChild><Button variant="ghost" size="icon" aria-label="Close dialog"><X size={18} /></Button></Dialog.Close>
      </div>
      {readOnly ? <dl className="dialog-fields details">
        {fields.map(field => <div key={field.key} className={field.type === 'textarea' ? 'wide-field' : undefined}>
          <dt>{field.label}</dt><dd>{fieldsToOptions(field, data, values).find(option => option.value === values[field.key])?.label ?? cellLabel(data, field.key, values[field.key])}</dd>
        </div>)}
      </dl> : <form onSubmit={submit} className="dialog-form">
        <div className="dialog-fields">
          {fields.map(field => <div key={field.key} className={field.type === 'textarea' || field.key === 'title' ? 'wide-field' : undefined}>
            <label htmlFor={fieldPrefix + field.key}>{field.label}{field.optional && <small aria-hidden="true"> Optional</small>}</label>
            {field.options ? <div className="field-select"><select id={fieldPrefix + field.key} required={!field.optional} value={values[field.key] ?? ''} onChange={event => change(field.key, event.target.value)}>
              <option value="">{field.optional ? 'None' : 'Select ' + field.label.toLowerCase()}</option>
              {fieldsToOptions(field, data, values).map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select><ChevronDown size={14} aria-hidden /></div>
            : field.type === 'textarea' ? <textarea id={fieldPrefix + field.key} required={!field.optional} rows={3} value={values[field.key] ?? ''} onChange={event => change(field.key, event.target.value)} />
            : <input id={fieldPrefix + field.key} required={!field.optional} type={field.type ?? 'text'} min={field.type === 'number' ? 0 : undefined} max={field.type === 'number' ? 100 : undefined}
              value={values[field.key] ?? ''} onChange={event => change(field.key, event.target.value)} />}
          </div>)}
        </div>
        {error && <p role="alert" className="form-error">{error}</p>}
        <div className="dialog-footer"><Dialog.Close asChild><Button variant="outline">Cancel</Button></Dialog.Close>
          <Button type="submit">{record ? 'Save changes' : 'Create ' + config.singular}</Button></div>
      </form>}
    </Dialog.Content></Dialog.Portal>
  </Dialog.Root>;
}

export function LinkAction({ label, onClick }: { label: string; onClick: () => void }) {
  return <Button size="small" variant="ghost" onClick={onClick}>{label}</Button>;
}
