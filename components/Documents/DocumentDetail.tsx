'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Card from '@/components/UI/Card';
import Text from '@/components/UI/Text';
import Button from '@/components/UI/Button';
import Title from '@/components/UI/Title';
import type { AcademicDocumentItem } from './documentTypes';
import { deleteDocument } from './documentsApi';

function typeLabel(type: AcademicDocumentItem['file_type']) {
  if (type === 'pdf') return 'PDF';
  if (type === 'word') return 'Word';
  return 'Imagen';
}

export default function DocumentDetail({ doc }: { doc: AcademicDocumentItem }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const copyShare = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/documents/${doc.id}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setError('No se pudo copiar el enlace.');
    }
  };

  const onDelete = async () => {
    if (!confirm(`¿Eliminar "${doc.title}"?`)) return;
    setBusy(true);
    setError(null);
    try {
      await deleteDocument(doc.id);
      router.push('/tools/recursos');
    } catch (err: unknown) {
      const apiError = err as { response?: { data?: { message?: string; error?: string } } };
      setError(apiError.response?.data?.message || apiError.response?.data?.error || 'No se pudo eliminar el documento.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card padding="lg" className="space-y-5">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">{typeLabel(doc.file_type)}</span>
          {doc.is_owner && <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700">Tu documento</span>}
        </div>
        <Title variant="h3" className="text-slate-900">{doc.title}</Title>
        {doc.description ? (
          <Text className="text-slate-600">{doc.description}</Text>
        ) : (
          <Text variant="sm" className="text-slate-500">Sin descripción.</Text>
        )}
        <Text variant="xs" className="text-slate-500">
          Publicado por {doc.owner?.username ?? 'Usuario'} · {new Date(doc.created_at).toLocaleString()}
        </Text>
      </div>

      {error && <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">{error}</div>}

      <div className="flex flex-wrap gap-2">
        <a href={doc.file_url} target="_blank" rel="noreferrer" className="inline-flex items-center rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2">Abrir archivo</a>
        <Button intent="secondary" onClick={copyShare}>{copied ? 'Enlace copiado' : 'Copiar enlace'}</Button>
        {doc.is_owner && <Button intent="ghost" onClick={onDelete} isLoading={busy} disabled={busy}>Eliminar</Button>}
      </div>
    </Card>
  );
}
