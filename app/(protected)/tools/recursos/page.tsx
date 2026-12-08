'use client';

import { useEffect, useState } from 'react';
import Text from '@/components/UI/Text';
import Card from '@/components/UI/Card';
import Button from '@/components/UI/Button';
import Title from '@/components/UI/Title';
import DocumentUploadForm from '@/components/Documents/DocumentUploadForm';
import DocumentList from '@/components/Documents/DocumentList';
import type { AcademicDocumentItem, DocumentFileType } from '@/components/Documents/documentTypes';
import { listDocuments } from '@/components/Documents/documentsApi';

type TypeFilter = 'all' | DocumentFileType;

export default function AcademicResourcesPage() {
  const [items, setItems] = useState<AcademicDocumentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState('');
  const [type, setType] = useState<TypeFilter>('all');
  const [search, setSearch] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;
    const run = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await listDocuments({ q: search || undefined, type, limit: 20, offset: 0 });
        if (!active) return;
        setItems(data.items || []);
      } catch (err: unknown) {
        if (!active) return;
        const apiError = err as { response?: { data?: { message?: string; error?: string } } };
        setError(apiError.response?.data?.message || apiError.response?.data?.error || 'No se pudieron cargar los documentos.');
      } finally {
        if (active) setLoading(false);
      }
    };
    void run();
    return () => { active = false; };
  }, [search, type, refreshKey]);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header className="space-y-2">
        <p className="text-sm font-semibold text-blue-700">Herramientas / Académico</p>
        <Title variant="h2" className="text-slate-900">Repositorio de documentos</Title>
        <Text className="text-slate-600">Sube, busca y comparte documentos académicos (imágenes, PDF o Word).</Text>
      </header>

      <DocumentUploadForm onUploaded={(doc) => { setItems((prev) => [doc, ...prev]); }} />

      <Card padding="md" className="space-y-4">
        <div>
          <Text weight="semibold" className="text-slate-900">Buscar documentos</Text>
          <Text variant="sm" className="text-slate-500">Filtra por título, descripción o tipo de archivo.</Text>
        </div>
        <div className="flex flex-col gap-3 md:flex-row">
          <label className="flex-1">
            <span className="sr-only">Buscar</span>
            <input
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              placeholder="Buscar por título o descripción"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); setSearch(q.trim()); } }}
            />
          </label>
          <label>
            <span className="sr-only">Tipo</span>
            <select
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 md:w-44"
              value={type}
              onChange={(e) => { setType(e.target.value as TypeFilter); }}
            >
              <option value="all">Todos</option>
              <option value="image">Imágenes</option>
              <option value="pdf">PDF</option>
              <option value="word">Word</option>
            </select>
          </label>
          <Button intent="secondary" onClick={() => setSearch(q.trim())}>Buscar</Button>
        </div>
      </Card>

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <Text weight="semibold" className="text-slate-900">Documentos disponibles</Text>
            <Text variant="sm" className="text-slate-500">{loading ? 'Cargando...' : `${items.length} resultado(s)`}</Text>
          </div>
          <Button intent="ghost" size="sm" onClick={() => setRefreshKey((k) => k + 1)}>Actualizar</Button>
        </div>
        <DocumentList items={items} loading={loading} error={error} onDeleted={(id) => setItems((prev) => prev.filter((d) => d.id !== id))} />
      </section>
    </div>
  );
}
