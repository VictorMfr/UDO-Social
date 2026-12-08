'use client';

import { useState } from 'react';
import Button from '@/components/UI/Button';
import Card from '@/components/UI/Card';
import Text from '@/components/UI/Text';
import { uploadDocument } from './documentsApi';
import type { AcademicDocumentItem } from './documentTypes';

interface Props {
  onUploaded: (doc: AcademicDocumentItem) => void;
}

export default function DocumentUploadForm({ onUploaded }: Props) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    if (!file) { setError('Selecciona un archivo.'); return; }
    if (!title.trim()) { setError('El título es obligatorio.'); return; }

    const formData = new FormData();
    formData.append('title', title.trim());
    formData.append('description', description.trim());
    formData.append('file', file);

    setLoading(true);
    try {
      const doc = await uploadDocument(formData);
      onUploaded(doc);
      setTitle('');
      setDescription('');
      setFile(null);
      (e.target as HTMLFormElement).reset();
      setSuccess('Documento subido correctamente.');
    } catch (err: unknown) {
      const apiError = err as { response?: { data?: { message?: string; error?: string } } };
      setError(apiError.response?.data?.message || apiError.response?.data?.error || 'No se pudo subir el documento.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card padding="lg" className="space-y-4">
      <div>
        <Text variant="lg" weight="bold" className="text-slate-900">Subir documento</Text>
        <Text variant="sm" className="text-slate-500">Permitidos: imágenes, PDF o Word (.doc/.docx). Máximo 10 MB.</Text>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block space-y-1.5">
          <span className="text-sm font-medium text-slate-700">Título <span className="text-red-500">*</span></span>
          <input
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            placeholder="Ej. Guía de Cálculo I"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={150}
            required
          />
        </label>
        <label className="block space-y-1.5">
          <span className="text-sm font-medium text-slate-700">Descripción</span>
          <textarea
            className="w-full min-h-24 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            placeholder="Opcional: tema, profesor, unidad..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={1000}
          />
        </label>
        <label className="block space-y-1.5">
          <span className="text-sm font-medium text-slate-700">Archivo <span className="text-red-500">*</span></span>
          <input
            type="file"
            accept=".pdf,.doc,.docx,image/*"
            onChange={(e) => { setFile(e.target.files?.[0] ?? null); setError(null); setSuccess(null); }}
            className="block w-full text-sm text-slate-700 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-sm file:font-medium file:text-slate-700 hover:file:bg-slate-200"
          />
        </label>
        {error && <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">{error}</div>}
        {success && <div className="rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700">{success}</div>}
        <div className="flex items-center gap-3">
          <Button type="submit" isLoading={loading} disabled={loading}>Subir documento</Button>
          {loading && <Text variant="sm" className="text-slate-500">Subiendo archivo...</Text>}
        </div>
      </form>
    </Card>
  );
}
