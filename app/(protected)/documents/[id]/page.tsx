'use client';

import { use, useEffect, useState } from 'react';
import Link from 'next/link';
import Text from '@/components/UI/Text';
import Card from '@/components/UI/Card';
import Title from '@/components/UI/Title';
import DocumentDetail from '@/components/Documents/DocumentDetail';
import { getDocument } from '@/components/Documents/documentsApi';
import type { AcademicDocumentItem } from '@/components/Documents/documentTypes';

export default function DocumentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [doc, setDoc] = useState<AcademicDocumentItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await getDocument(id);
        setDoc(data);
      } catch (err: unknown) {
        const apiError = err as { response?: { data?: { message?: string; error?: string } } };
        setError(apiError.response?.data?.message || apiError.response?.data?.error || 'Documento no disponible.');
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, [id]);

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <Link href="/tools/recursos" className="inline-flex text-sm font-medium text-blue-700 hover:text-blue-800 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded">
        ← Volver al repositorio
      </Link>
      <div>
        <p className="text-sm font-semibold text-blue-700">Documentos</p>
        <Title variant="h3" className="text-slate-900">Detalle del documento</Title>
      </div>
      {loading && <Card padding="md" className="animate-pulse space-y-3"><div className="h-5 w-48 rounded bg-slate-200" /><div className="h-4 w-full rounded bg-slate-100" /><div className="h-4 w-2/3 rounded bg-slate-100" /></Card>}
      {!loading && error && <Card padding="md" className="border-red-200 bg-red-50"><Text variant="sm" className="text-red-700">{error}</Text></Card>}
      {!loading && !error && doc && <DocumentDetail doc={doc} />}
    </div>
  );
}
