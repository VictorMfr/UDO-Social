'use client';

import Link from 'next/link';
import { useState } from 'react';
import Card from '@/components/UI/Card';
import Text from '@/components/UI/Text';
import Button from '@/components/UI/Button';
import type { AcademicDocumentItem } from './documentTypes';
import { deleteDocument } from './documentsApi';

interface Props {
  items: AcademicDocumentItem[];
  loading?: boolean;
  error?: string | null;
  onDeleted?: (id: number) => void;
}

function typeLabel(type: AcademicDocumentItem['file_type']) {
  if (type === 'pdf') return 'PDF';
  if (type === 'word') return 'Word';
  return 'Imagen';
}

function typeStyle(type: AcademicDocumentItem['file_type']) {
  if (type === 'pdf') return 'bg-red-50 text-red-700 border-red-100';
  if (type === 'word') return 'bg-blue-50 text-blue-700 border-blue-100';
  return 'bg-emerald-50 text-emerald-700 border-emerald-100';
}

export default function DocumentList({ items, loading, error, onDeleted }: Props) {
  const [busyId, setBusyId] = useState<number | null>(null);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const copyShare = async (doc: AcademicDocumentItem) => {
    const url = `${window.location.origin}/documents/${doc.id}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(doc.id);
      setTimeout(() => setCopiedId((v) => (v === doc.id ? null : v)), 1500);
    } catch {
      setActionError('No se pudo copiar el enlace.');
    }
  };

  const handleDelete = async (doc: AcademicDocumentItem) => {
    if (!confirm(`¿Eliminar "${doc.title}"?`)) return;
    setBusyId(doc.id);
    setActionError(null);
    try {
      await deleteDocument(doc.id);
      onDeleted?.(doc.id);
    } catch (err: unknown) {
      const apiError = err as { response?: { data?: { message?: string; error?: string } } };
      setActionError(apiError.response?.data?.message || apiError.response?.data?.error || 'No se pudo eliminar el documento.');
    } finally {
      setBusyId(null);
    }
  };

  if (loading) return <Card padding="md" className="animate-pulse space-y-3"><div className="h-4 w-40 rounded bg-slate-200" /><div className="h-4 w-full rounded bg-slate-100" /><div className="h-4 w-2/3 rounded bg-slate-100" /></Card>;
  if (error) return <Card padding="md"><Text variant="sm" className="text-red-700">{error}</Text></Card>;
  if (!items.length) return <Card padding="lg" className="text-center space-y-1"><Text weight="semibold" className="text-slate-800">No se encontraron documentos</Text><Text variant="sm" className="text-slate-500">Prueba otro filtro o sube el primero.</Text></Card>;

  return (
    <div className="space-y-3">
      {actionError && <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">{actionError}</div>}
      {items.map((doc) => (
        <Card key={doc.id} padding="md" className="space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 space-y-1">
              <Link href={`/documents/${doc.id}`} className="inline-block rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">
                <Text variant="base" weight="bold" className="text-slate-900 hover:text-blue-700">{doc.title}</Text>
              </Link>
              {doc.description && <Text variant="sm" className="text-slate-600 line-clamp-2">{doc.description}</Text>}
              <Text variant="xs" className="text-slate-500">
                {doc.owner?.username ?? 'Usuario'} · {new Date(doc.created_at).toLocaleString()}
              </Text>
            </div>
            <span className={`shrink-0 rounded-full border px-2.5 py-1 text-xs font-medium ${typeStyle(doc.file_type)}`}>{typeLabel(doc.file_type)}</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <a href={doc.file_url} target="_blank" rel="noreferrer" className="inline-flex items-center rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">Abrir archivo</a>
            <Button size="sm" intent="secondary" onClick={() => copyShare(doc)}>{copiedId === doc.id ? 'Copiado' : 'Compartir'}</Button>
            {doc.is_owner && (
              <Button size="sm" intent="ghost" onClick={() => handleDelete(doc)} isLoading={busyId === doc.id} disabled={busyId !== null && busyId !== doc.id}>
                Eliminar
              </Button>
            )}
          </div>
        </Card>
      ))}
    </div>
  );
}
