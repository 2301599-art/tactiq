export type UserRole = 'process_owner' | 'division_chief' | 'iqao' | 'president';

export type DocumentStatus =
  | 'draft'
  | 'submitted'
  | 'division_review'
  | 'iqao_review'
  | 'president_review'
  | 'approved'
  | 'returned';

export type ObjectiveStatus = 'not_accomplished' | 'on_going' | 'accomplished';

export type AuditAction =
  | 'created'
  | 'edited'
  | 'submitted'
  | 'forwarded'
  | 'returned'
  | 'approved'
  | 'signed'
  | 'tagged'
  | 'commented'
  | 'uploaded_evidence';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  department?: string;
  division?: string;
  is_active: boolean;
  created_at: string;
}

export interface Document {
  id: number;
  title: string;
  department: string;
  division?: string;
  academic_year: string;
  status: DocumentStatus;
  created_by: number;
  creator_name?: string;
  signed_by?: number;
  is_controlled_copy: boolean;
  digital_signature?: string;
  created_at: string;
  updated_at: string;
}

export interface Objective {
  id: number;
  document_id: number;
  quality_objective: string;
  success_indicator?: string;
  activities?: string;
  timeline?: string;
  budget?: number;
  responsible_person?: string;
  status: ObjectiveStatus;
  sort_order: number;
}

export interface Comment {
  id: number;
  document_id: number;
  user_id: number;
  user_name?: string;
  user_role?: UserRole;
  content: string;
  is_revision_note: boolean;
  created_at: string;
}

export interface EvidenceFile {
  id: number;
  objective_id: number;
  uploaded_by: number;
  uploader_name?: string;
  file_name: string;
  file_url: string;
  file_type?: string;
  file_size?: number;
  created_at: string;
}

export interface AuditLog {
  id: number;
  document_id: number;
  user_id: number;
  user_name?: string;
  user_role?: UserRole;
  action: AuditAction;
  notes?: string;
  created_at: string;
}

export interface Notification {
  id: number;
  user_id: number;
  document_id?: number;
  document_title?: string;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface Deadline {
  id: number;
  title: string;
  deadline_type: 'objective_setting' | 'evidence_upload' | 'final_evaluation';
  due_date: string;
  academic_year: string;
  created_by: number;
}

export interface Evaluation {
  id: number;
  objective_id: number;
  eval_type: 'accomplished' | 'not_accomplished';
  impact_benefits?: string;
  reason_not_accomplished?: string;
  recommendations?: string;
  submitted_by?: number;
  submitted_at?: string;
}

export const ROLE_LABELS: Record<UserRole, string> = {
  process_owner: 'Process Owner',
  division_chief: 'Division Chief',
  iqao: 'IQAO',
  president: 'President',
};

export const STATUS_LABELS: Record<DocumentStatus, string> = {
  draft: 'Draft',
  submitted: 'Submitted',
  division_review: 'Division Chief Review',
  iqao_review: 'IQAO Review',
  president_review: 'President Review',
  approved: 'Approved',
  returned: 'Returned',
};

export const OBJECTIVE_STATUS_LABELS: Record<ObjectiveStatus, string> = {
  not_accomplished: 'Not Accomplished',
  on_going: 'On-going',
  accomplished: 'Accomplished',
};