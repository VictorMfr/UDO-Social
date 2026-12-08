export type DocumentFileType = 'image' | 'pdf' | 'word';
export type DocumentStatus = 'available' | 'unavailable';

export interface DocumentOwner {
  id: number;
  username: string;
  avatar: string | null;
}

export interface AcademicDocumentItem {
  id: number;
  title: string;
  description: string | null;
  file_type: DocumentFileType;
  mime_type?: string;
  file_size?: number;
  file_url: string;
  original_name?: string;
  status?: DocumentStatus;
  created_at: string;
  owner: DocumentOwner | null;
  is_owner: boolean;
  share_url?: string;
}

export interface DocumentsListResponse {
  items: AcademicDocumentItem[];
}
