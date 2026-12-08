import api from '@/lib/axios';
import type { AcademicDocumentItem, DocumentFileType, DocumentsListResponse } from './documentTypes';

export interface ListDocumentsParams {
  q?: string;
  type?: 'all' | DocumentFileType;
  limit?: number;
  offset?: number;
}

export async function listDocuments(params: ListDocumentsParams = {}) {
  const res = await api.get<DocumentsListResponse>('/documents', { params });
  return res.data;
}

export async function getDocument(id: number | string) {
  const res = await api.get<AcademicDocumentItem>(`/documents/${id}`);
  return res.data;
}

export async function uploadDocument(formData: FormData) {
  const res = await api.post<AcademicDocumentItem>('/documents', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return res.data;
}

export async function deleteDocument(id: number) {
  const res = await api.delete<{ ok: boolean; id: number; status: string }>(`/documents/${id}`);
  return res.data;
}
