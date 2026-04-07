export interface Database {
  public: {
    Tables: {
      ideas: {
        Row: {
          id: string;
          title: string;
          description: string;
          problem: string | null;
          customer: string | null;
          market: string | null;
          competitors: Competitor[] | null;
          tech_stack: string[] | null;
          risk_level: string | null;
          profitability_score: number | null;
          justification: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          description: string;
          problem?: string | null;
          customer?: string | null;
          market?: string | null;
          competitors?: Competitor[] | null;
          tech_stack?: string[] | null;
          risk_level?: string | null;
          profitability_score?: number | null;
          justification?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          description?: string;
          problem?: string | null;
          customer?: string | null;
          market?: string | null;
          competitors?: Competitor[] | null;
          tech_stack?: string[] | null;
          risk_level?: string | null;
          profitability_score?: number | null;
          justification?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
  };
}

export interface Competitor {
  name: string;
  differentiation: string;
}

export type Idea = Database['public']['Tables']['ideas']['Row'];
