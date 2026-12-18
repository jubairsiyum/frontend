export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  can_send_outreach: boolean;
  can_export_csv: boolean;
  last_login_at?: string | null;
}

export interface Opportunity {
  id: number;
  business_id: number;
  opportunity_type: string;
  title: string;
  reason: string;
  evidence?: Array<Record<string, unknown>>;
  confidence: "high" | "medium" | "low";
  score: number;
  recommended_offer: string;
  human_verified_at?: string | null;
  status: string;
}

export interface WebsiteAudit {
  id: number;
  business_id: number;
  url?: string | null;
  final_url?: string | null;
  status: string;
  http_status?: number | null;
  response_time_ms?: number | null;
  audit_results?: Array<{
    name: string;
    result: string;
    snippet?: string | null;
    confidence: "high" | "medium" | "low";
    timestamp?: string;
  }>;
  evidence?: Array<Record<string, unknown>>;
  confidence: "high" | "medium" | "low";
  error_message?: string | null;
  scanned_at?: string | null;
}

export interface AiResearchReport {
  id: number;
  provider: string;
  model?: string | null;
  prompt_version: string;
  status: string;
  error_message?: string | null;
  created_at?: string;
  structured_result?: {
    business_summary: string;
    verified_facts: Array<{ fact: string; source_url?: string; confidence: string }>;
    unknowns: string[];
    opportunities: Array<{ type: string; reason: string; evidence: string[]; confidence: string }>;
    recommended_offer: string;
    demo_brief: { sections: string[]; language: string };
    outreach_angle: string;
  } | null;
}

export interface DemoProject {
  id: number;
  business_id: number;
  template_key: string;
  language: "en" | "de";
  slug: string;
  content: Record<string, unknown>;
  theme?: Record<string, string> | null;
  status: string;
  is_noindex: boolean;
  expires_at?: string | null;
  approved_at?: string | null;
  disabled_at?: string | null;
  created_at?: string;
  business?: Pick<Business, "id" | "name" | "city" | "country_code" | "niche" | "category">;
}

export interface ComplianceReview {
  id: number;
  business_id: number;
  country_code: string;
  channel: string;
  subscriber_type: string;
  legal_entity_type: string;
  consent_status: string;
  consent_source?: string | null;
  consent_timestamp?: string | null;
  consent_wording_version?: string | null;
  consent_evidence?: string | null;
  lawful_basis_status: string;
  privacy_notice_delivered: boolean;
  opt_out_status: boolean;
  suppression_status: boolean;
  eligibility: "eligible" | "blocked" | "needs_human_review" | "not_applicable";
  reason: string;
  policy_version: string;
  reviewed_at?: string | null;
  created_at?: string;
}

export interface OutreachDraft {
  id: number;
  business_id: number;
  demo_project_id?: number | null;
  compliance_review_id?: number | null;
  channel: "email" | "whatsapp" | "manual";
  language: "en" | "de";
  recipient_value?: string | null;
  subject?: string | null;
  body: string;
  evidence_used?: Array<{ source?: string; detail?: string }>;
  content_hash: string;
  status: string;
  send_attempts: number;
  provider_message_id?: string | null;
  last_error?: string | null;
  sent_at?: string | null;
  approved_at?: string | null;
  created_at?: string;
  business?: Pick<Business, "id" | "name" | "city" | "country_code" | "niche" | "email" | "phone" | "is_suppressed">;
  compliance_review?: ComplianceReview | null;
  demo_project?: Pick<DemoProject, "id" | "slug" | "template_key" | "status" | "expires_at"> | null;
}

export interface Activity {
  id: number;
  business_id?: number | null;
  activity_type: string;
  description: string;
  metadata?: Record<string, unknown>;
  created_at: string;
  business?: { id: number; name: string } | null;
  user?: { id: number; name: string } | null;
}

export interface Task {
  id: number;
  business_id: number;
  title: string;
  due_at?: string | null;
  status: string;
  notes?: string | null;
  business?: { id: number; name: string };
}

export interface Business {
  id: number;
  external_source: string;
  external_id: string;
  name: string;
  category: string;
  niche?: string | null;
  country_code: string;
  city: string;
  postcode?: string | null;
  address?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  phone?: string | null;
  email?: string | null;
  website_url?: string | null;
  website_status: string;
  opening_hours?: { raw?: string } | null;
  source_url?: string | null;
  lead_status: string;
  lead_score: number;
  lead_score_breakdown?: {
    components: Record<string, number>;
    raw_total: number;
    penalties: Array<{ reason: string; points: number }>;
    final_score: number;
    note: string;
  } | null;
  tags?: string[] | null;
  is_permanently_closed: boolean;
  is_suppressed: boolean;
  notes?: string | null;
  next_action?: string | null;
  human_verified_at?: string | null;
  duplicate_of?: number | null;
  demo_projects_count?: number;
  outreach_drafts_count?: number;
  latest_audit?: WebsiteAudit | null;
  audits?: WebsiteAudit[];
  opportunities?: Opportunity[];
  ai_research_reports?: AiResearchReport[];
  demo_projects?: DemoProject[];
  outreach_drafts?: OutreachDraft[];
  compliance_reviews?: ComplianceReview[];
  activities?: Activity[];
  tasks?: Task[];
  status_transitions?: Array<{
    id: number;
    from_status?: string | null;
    to_status: string;
    note?: string | null;
    created_at: string;
    user?: { name: string } | null;
  }>;
}

export interface SearchJob {
  id: number;
  country_code: string;
  city: string;
  area_query?: string | null;
  niche: string;
  provider: string;
  status: string;
  records_found: number;
  records_new: number;
  records_duplicate: number;
  error_message?: string | null;
  created_at: string;
  completed_at?: string | null;
}

export interface SuppressionEntry {
  id: number;
  business_id?: number | null;
  contact_value_hash: string;
  contact_value_masked?: string | null;
  channel: string;
  reason: string;
  source: string;
  added_at: string;
  business?: { id: number; name: string; city: string; country_code: string } | null;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  current_page: number;
  last_page: number;
}
