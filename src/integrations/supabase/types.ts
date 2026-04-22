export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      alarms: {
        Row: {
          cleared_at: string | null
          code: string
          device_id: string
          id: string
          message: string | null
          raised_at: string
          severity: string
          tenant_id: string
        }
        Insert: {
          cleared_at?: string | null
          code: string
          device_id: string
          id?: string
          message?: string | null
          raised_at?: string
          severity: string
          tenant_id: string
        }
        Update: {
          cleared_at?: string | null
          code?: string
          device_id?: string
          id?: string
          message?: string | null
          raised_at?: string
          severity?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "alarms_device_id_fkey"
            columns: ["device_id"]
            isOneToOne: false
            referencedRelation: "devices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "alarms_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      command_audit: {
        Row: {
          action: string
          actor_id: string
          command_id: string
          created_at: string
          detail: Json | null
          id: string
          tenant_id: string
        }
        Insert: {
          action: string
          actor_id: string
          command_id: string
          created_at?: string
          detail?: Json | null
          id?: string
          tenant_id: string
        }
        Update: {
          action?: string
          actor_id?: string
          command_id?: string
          created_at?: string
          detail?: Json | null
          id?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "command_audit_command_id_fkey"
            columns: ["command_id"]
            isOneToOne: false
            referencedRelation: "commands"
            referencedColumns: ["id"]
          },
        ]
      }
      commands: {
        Row: {
          ack_at: string | null
          command: string
          created_at: string
          device_id: string
          error: string | null
          executed_at: string | null
          expires_at: string
          id: string
          issued_by: string
          params: Json | null
          status: Database["public"]["Enums"]["command_status"]
          tenant_id: string
        }
        Insert: {
          ack_at?: string | null
          command: string
          created_at?: string
          device_id: string
          error?: string | null
          executed_at?: string | null
          expires_at?: string
          id?: string
          issued_by: string
          params?: Json | null
          status?: Database["public"]["Enums"]["command_status"]
          tenant_id: string
        }
        Update: {
          ack_at?: string | null
          command?: string
          created_at?: string
          device_id?: string
          error?: string | null
          executed_at?: string | null
          expires_at?: string
          id?: string
          issued_by?: string
          params?: Json | null
          status?: Database["public"]["Enums"]["command_status"]
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "commands_device_id_fkey"
            columns: ["device_id"]
            isOneToOne: false
            referencedRelation: "devices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "commands_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      device_profiles: {
        Row: {
          created_at: string
          id: string
          model: string
          register_map: Json
          updated_at: string
          vendor: string
          verified: boolean
        }
        Insert: {
          created_at?: string
          id?: string
          model: string
          register_map?: Json
          updated_at?: string
          vendor: string
          verified?: boolean
        }
        Update: {
          created_at?: string
          id?: string
          model?: string
          register_map?: Json
          updated_at?: string
          vendor?: string
          verified?: boolean
        }
        Relationships: []
      }
      devices: {
        Row: {
          created_at: string
          display_name: string
          id: string
          last_comms_at: string | null
          profile_id: string | null
          rated_kw: number | null
          serial: string
          site_lat: number | null
          site_lng: number | null
          site_name: string | null
          tank_capacity_l: number | null
          tenant_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          display_name: string
          id?: string
          last_comms_at?: string | null
          profile_id?: string | null
          rated_kw?: number | null
          serial: string
          site_lat?: number | null
          site_lng?: number | null
          site_name?: string | null
          tank_capacity_l?: number | null
          tenant_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          display_name?: string
          id?: string
          last_comms_at?: string | null
          profile_id?: string | null
          rated_kw?: number | null
          serial?: string
          site_lat?: number | null
          site_lng?: number | null
          site_name?: string | null
          tank_capacity_l?: number | null
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "devices_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "device_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "devices_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          detail: Json | null
          device_id: string
          id: string
          tenant_id: string
          ts: string
          type: string
        }
        Insert: {
          detail?: Json | null
          device_id: string
          id?: string
          tenant_id: string
          ts?: string
          type: string
        }
        Update: {
          detail?: Json | null
          device_id?: string
          id?: string
          tenant_id?: string
          ts?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "events_device_id_fkey"
            columns: ["device_id"]
            isOneToOne: false
            referencedRelation: "devices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "events_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          display_name: string | null
          id: string
          updated_at: string
          username: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          id: string
          updated_at?: string
          username: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          updated_at?: string
          username?: string
        }
        Relationships: []
      }
      telemetry: {
        Row: {
          device_id: string
          id: number
          payload: Json
          tenant_id: string
          ts: string
        }
        Insert: {
          device_id: string
          id?: number
          payload: Json
          tenant_id: string
          ts: string
        }
        Update: {
          device_id?: string
          id?: number
          payload?: Json
          tenant_id?: string
          ts?: string
        }
        Relationships: []
      }
      telemetry_2026_03: {
        Row: {
          device_id: string
          id: number
          payload: Json
          tenant_id: string
          ts: string
        }
        Insert: {
          device_id: string
          id?: number
          payload: Json
          tenant_id: string
          ts: string
        }
        Update: {
          device_id?: string
          id?: number
          payload?: Json
          tenant_id?: string
          ts?: string
        }
        Relationships: []
      }
      telemetry_2026_04: {
        Row: {
          device_id: string
          id: number
          payload: Json
          tenant_id: string
          ts: string
        }
        Insert: {
          device_id: string
          id?: number
          payload: Json
          tenant_id: string
          ts: string
        }
        Update: {
          device_id?: string
          id?: number
          payload?: Json
          tenant_id?: string
          ts?: string
        }
        Relationships: []
      }
      telemetry_2026_05: {
        Row: {
          device_id: string
          id: number
          payload: Json
          tenant_id: string
          ts: string
        }
        Insert: {
          device_id: string
          id?: number
          payload: Json
          tenant_id: string
          ts: string
        }
        Update: {
          device_id?: string
          id?: number
          payload?: Json
          tenant_id?: string
          ts?: string
        }
        Relationships: []
      }
      tenant_members: {
        Row: {
          created_at: string
          tenant_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          tenant_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          tenant_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tenant_members_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      tenants: {
        Row: {
          created_at: string
          id: string
          name: string
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
        }
        Relationships: []
      }
      user_pins: {
        Row: {
          pin_hash: string
          updated_at: string
          user_id: string
        }
        Insert: {
          pin_hash: string
          updated_at?: string
          user_id: string
        }
        Update: {
          pin_hash?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          tenant_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          tenant_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          tenant_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _tenant_id: string
          _user_id: string
        }
        Returns: boolean
      }
      is_tenant_member: {
        Args: { _tenant_id: string; _user_id: string }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "operator" | "viewer"
      command_status:
        | "pending"
        | "acknowledged"
        | "executed"
        | "failed"
        | "timeout"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "operator", "viewer"],
      command_status: [
        "pending",
        "acknowledged",
        "executed",
        "failed",
        "timeout",
      ],
    },
  },
} as const
