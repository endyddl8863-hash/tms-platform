export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

type MpMemberRow = {
  id: string;
  name: string;
  team_name: string;
  branch_name: string;
  status: string;
  join_date: string | null;
  phone: string | null;
  email: string | null;
  position: string | null;
  manager_name: string | null;
  annual_mdrt_target: number;
  apc_annual_target: number;
  created_at: string;
  updated_at: string;
};

type MpPerformanceRow = {
  id: string;
  mp_id: string;
  year: number;
  month: number;
  total_performance: number;
  monthly_target: number;
  achievement_rate: number;
  new_contract_count: number;
  monthly_premium: number;
  anp: number;
  active_days: number;
  activity_count: number;
  consultation_count: number;
  contract_count: number;
  created_at: string;
  updated_at: string;
};

type InsurerIncentiveRow = {
  id: string;
  insurer_name: string;
  campaign_name: string;
  start_date: string;
  end_date: string;
  target_amount: number;
  current_amount: number;
  remaining_amount: number;
  estimated_bonus: number;
  priority: string;
  description: string | null;
  apply_month: string | null;
  performance_basis: string | null;
  next_tier_threshold: number | null;
  remaining_to_next_tier: number | null;
  next_tier_bonus: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

type MpIncentiveProgressRow = {
  id: string;
  mp_id: string;
  incentive_id: string;
  current_amount: number;
  target_amount: number;
  achievement_rate: number;
  remaining_amount: number;
  estimated_bonus: number;
  created_at: string;
  updated_at: string;
};

type MdrtProgressRow = {
  id: string;
  mp_id: string;
  year: number;
  target_amount: number;
  current_amount: number;
  achievement_rate: number;
  remaining_amount: number;
  required_monthly_average: number;
  projected_amount: number;
  projected_achievement_date: string | null;
  status: string;
  created_at: string;
  updated_at: string;
};

type DailyMpActionRow = {
  id: string;
  mp_id: string;
  date: string;
  manager_name: string | null;
  scheduled_consultations: number;
  pending_customers: number;
  recontact_customers: number;
  activity_count: number;
  today_actions: string[];
  priority_action: string | null;
  status: string;
  created_at: string;
  updated_at: string;
};

type ApcProgressRow = {
  id: string;
  mp_id: string;
  year: number;
  period: number;
  period_start: string;
  period_end: string;
  target_amount: number;
  current_amount: number;
  achievement_rate: number;
  remaining_amount: number;
  achieved: boolean;
  created_at: string;
  updated_at: string;
};

type BranchDailyStatsRow = {
  id: string;
  branch_name: string;
  date: string;
  active_mp_count: number;
  total_mp_count: number;
  daily_contract_count: number;
  daily_performance: number;
  monthly_accumulated_performance: number;
  monthly_target: number;
  activity_count: number;
  consultation_count: number;
  created_at: string;
  updated_at: string;
};

type AiManagerActionRow = {
  id: string;
  mp_id: string;
  date: string;
  priority: string;
  category: string;
  reason: string;
  recommended_action: string;
  message: string;
  status: string;
  created_at: string;
};

export type Database = {
  public: {
    Tables: {
      customers: {
        Row: {
          id: string;
          name: string;
          phone: string;
          email: string | null;
          company: string | null;
          job_title: string | null;
          region: string | null;
          assigned_mp: string | null;
          referrer: string | null;
          grade: string;
          contract_status: string;
          monthly_premium: number;
          interested_products: string[];
          next_consultation_date: string | null;
          recent_memo: string | null;
          status: string;
          tags: string[];
          last_contact: string | null;
          registered_at: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          phone: string;
          email?: string | null;
          company?: string | null;
          job_title?: string | null;
          region?: string | null;
          assigned_mp?: string | null;
          referrer?: string | null;
          grade?: string;
          contract_status?: string;
          monthly_premium?: number;
          interested_products?: string[];
          next_consultation_date?: string | null;
          recent_memo?: string | null;
          status?: string;
          tags?: string[];
          last_contact?: string | null;
          registered_at?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          phone?: string;
          email?: string | null;
          company?: string | null;
          job_title?: string | null;
          region?: string | null;
          assigned_mp?: string | null;
          referrer?: string | null;
          grade?: string;
          contract_status?: string;
          monthly_premium?: number;
          interested_products?: string[];
          next_consultation_date?: string | null;
          recent_memo?: string | null;
          status?: string;
          tags?: string[];
          last_contact?: string | null;
          registered_at?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      consultations: {
        Row: {
          id: string;
          customer_id: string;
          consulted_at: string;
          type: string;
          mp_name: string | null;
          summary: string;
          next_action: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          customer_id: string;
          consulted_at?: string;
          type: string;
          mp_name?: string | null;
          summary: string;
          next_action?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          customer_id?: string;
          consulted_at?: string;
          type?: string;
          mp_name?: string | null;
          summary?: string;
          next_action?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "consultations_customer_id_fkey";
            columns: ["customer_id"];
            isOneToOne: false;
            referencedRelation: "customers";
            referencedColumns: ["id"];
          },
        ];
      };
      mp_members: {
        Row: MpMemberRow;
        Insert: {
          id?: string;
          name: string;
          team_name: string;
          branch_name?: string;
          status?: string;
          join_date?: string | null;
          phone?: string | null;
          email?: string | null;
          position?: string | null;
          manager_name?: string | null;
          annual_mdrt_target?: number;
          apc_annual_target?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<MpMemberRow>;
        Relationships: [];
      };
      mp_performance: {
        Row: MpPerformanceRow;
        Insert: {
          id?: string;
          mp_id: string;
          year: number;
          month: number;
          total_performance?: number;
          monthly_target?: number;
          new_contract_count?: number;
          monthly_premium?: number;
          anp?: number;
          active_days?: number;
          activity_count?: number;
          consultation_count?: number;
          contract_count?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          mp_id?: string;
          year?: number;
          month?: number;
          total_performance?: number;
          monthly_target?: number;
          new_contract_count?: number;
          monthly_premium?: number;
          anp?: number;
          active_days?: number;
          activity_count?: number;
          consultation_count?: number;
          contract_count?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "mp_performance_mp_id_fkey";
            columns: ["mp_id"];
            isOneToOne: false;
            referencedRelation: "mp_members";
            referencedColumns: ["id"];
          },
        ];
      };
      insurer_incentives: {
        Row: InsurerIncentiveRow;
        Insert: {
          id?: string;
          insurer_name: string;
          campaign_name: string;
          start_date: string;
          end_date: string;
          target_amount?: number;
          current_amount?: number;
          estimated_bonus?: number;
          priority?: string;
          description?: string | null;
          apply_month?: string | null;
          performance_basis?: string | null;
          next_tier_threshold?: number | null;
          next_tier_bonus?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          insurer_name?: string;
          campaign_name?: string;
          start_date?: string;
          end_date?: string;
          target_amount?: number;
          current_amount?: number;
          estimated_bonus?: number;
          priority?: string;
          description?: string | null;
          apply_month?: string | null;
          performance_basis?: string | null;
          next_tier_threshold?: number | null;
          next_tier_bonus?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      mp_incentive_progress: {
        Row: MpIncentiveProgressRow;
        Insert: {
          id?: string;
          mp_id: string;
          incentive_id: string;
          current_amount?: number;
          target_amount?: number;
          estimated_bonus?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          mp_id?: string;
          incentive_id?: string;
          current_amount?: number;
          target_amount?: number;
          estimated_bonus?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "mp_incentive_progress_mp_id_fkey";
            columns: ["mp_id"];
            isOneToOne: false;
            referencedRelation: "mp_members";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "mp_incentive_progress_incentive_id_fkey";
            columns: ["incentive_id"];
            isOneToOne: false;
            referencedRelation: "insurer_incentives";
            referencedColumns: ["id"];
          },
        ];
      };
      mdrt_progress: {
        Row: MdrtProgressRow;
        Insert: {
          id?: string;
          mp_id: string;
          year: number;
          target_amount?: number;
          current_amount?: number;
          required_monthly_average?: number;
          projected_amount?: number;
          projected_achievement_date?: string | null;
          status?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          mp_id?: string;
          year?: number;
          target_amount?: number;
          current_amount?: number;
          required_monthly_average?: number;
          projected_amount?: number;
          projected_achievement_date?: string | null;
          status?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "mdrt_progress_mp_id_fkey";
            columns: ["mp_id"];
            isOneToOne: false;
            referencedRelation: "mp_members";
            referencedColumns: ["id"];
          },
        ];
      };
      apc_progress: {
        Row: ApcProgressRow;
        Insert: {
          id?: string;
          mp_id: string;
          year: number;
          period: number;
          period_start: string;
          period_end: string;
          target_amount?: number;
          current_amount?: number;
          achieved?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          mp_id?: string;
          year?: number;
          period?: number;
          period_start?: string;
          period_end?: string;
          target_amount?: number;
          current_amount?: number;
          achieved?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "apc_progress_mp_id_fkey";
            columns: ["mp_id"];
            isOneToOne: false;
            referencedRelation: "mp_members";
            referencedColumns: ["id"];
          },
        ];
      };
      branch_daily_stats: {
        Row: BranchDailyStatsRow;
        Insert: {
          id?: string;
          branch_name?: string;
          date: string;
          active_mp_count?: number;
          total_mp_count?: number;
          daily_contract_count?: number;
          daily_performance?: number;
          monthly_accumulated_performance?: number;
          monthly_target?: number;
          activity_count?: number;
          consultation_count?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<BranchDailyStatsRow>;
        Relationships: [];
      };
      ai_manager_actions: {
        Row: AiManagerActionRow;
        Insert: {
          id?: string;
          mp_id: string;
          date?: string;
          priority?: string;
          category: string;
          reason: string;
          recommended_action: string;
          message: string;
          status?: string;
          created_at?: string;
        };
        Update: Partial<AiManagerActionRow>;
        Relationships: [
          {
            foreignKeyName: "ai_manager_actions_mp_id_fkey";
            columns: ["mp_id"];
            isOneToOne: false;
            referencedRelation: "mp_members";
            referencedColumns: ["id"];
          },
        ];
      };
      daily_mp_actions: {
        Row: DailyMpActionRow;
        Insert: {
          id?: string;
          mp_id: string;
          date?: string;
          manager_name?: string | null;
          scheduled_consultations?: number;
          pending_customers?: number;
          recontact_customers?: number;
          activity_count?: number;
          today_actions?: string[];
          priority_action?: string | null;
          status?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<DailyMpActionRow>;
        Relationships: [
          {
            foreignKeyName: "daily_mp_actions_mp_id_fkey";
            columns: ["mp_id"];
            isOneToOne: false;
            referencedRelation: "mp_members";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

export type CustomerRow = Database["public"]["Tables"]["customers"]["Row"];
export type CustomerInsert = Database["public"]["Tables"]["customers"]["Insert"];
export type CustomerUpdate = Database["public"]["Tables"]["customers"]["Update"];
export type ConsultationRow =
  Database["public"]["Tables"]["consultations"]["Row"];
export type ConsultationInsert =
  Database["public"]["Tables"]["consultations"]["Insert"];

export type MpMemberRowDb = Database["public"]["Tables"]["mp_members"]["Row"];
export type MpPerformanceRowDb =
  Database["public"]["Tables"]["mp_performance"]["Row"];
export type InsurerIncentiveRowDb =
  Database["public"]["Tables"]["insurer_incentives"]["Row"];
export type MpIncentiveProgressRowDb =
  Database["public"]["Tables"]["mp_incentive_progress"]["Row"];
export type MdrtProgressRowDb =
  Database["public"]["Tables"]["mdrt_progress"]["Row"];
export type ApcProgressRowDb =
  Database["public"]["Tables"]["apc_progress"]["Row"];
export type BranchDailyStatsRowDb =
  Database["public"]["Tables"]["branch_daily_stats"]["Row"];
export type AiManagerActionRowDb =
  Database["public"]["Tables"]["ai_manager_actions"]["Row"];
export type DailyMpActionRowDb =
  Database["public"]["Tables"]["daily_mp_actions"]["Row"];
