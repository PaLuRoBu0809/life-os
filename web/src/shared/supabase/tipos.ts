
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "area": {
                  Row: {
                    "actualizado_en": string,"archivada_en": string | null,"color": string | null,"creado_en": string,"icono": string | null,"id": string,"nombre": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "actualizado_en"?: string,"archivada_en"?: string | null,"color"?: string | null,"creado_en"?: string,"icono"?: string | null,"id"?: string,"nombre": string,"user_id"?: string
                  }
                  Update: {
                    "actualizado_en"?: string,"archivada_en"?: string | null,"color"?: string | null,"creado_en"?: string,"icono"?: string | null,"id"?: string,"nombre"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"check_in": {
                  Row: {
                    "actualizado_en": string,"contexto": (string)[],"datos": NonNullable<Json>,"energia": number | null,"esfuerzo": number | null,"estado": string,"fecha": string,"habito_id": string,"id": string,"motivo_no_hecho": string | null,"nivel": string,"reflexion": NonNullable<Json>,"registrado_en": string,"secuencia": number,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "actualizado_en"?: string,"contexto"?: (string)[],"datos"?: NonNullable<Json>,"energia"?: number | null,"esfuerzo"?: number | null,"estado": string,"fecha": string,"habito_id": string,"id"?: string,"motivo_no_hecho"?: string | null,"nivel"?: string,"reflexion"?: NonNullable<Json>,"registrado_en"?: string,"secuencia"?: number,"user_id"?: string
                  }
                  Update: {
                    "actualizado_en"?: string,"contexto"?: (string)[],"datos"?: NonNullable<Json>,"energia"?: number | null,"esfuerzo"?: number | null,"estado"?: string,"fecha"?: string,"habito_id"?: string,"id"?: string,"motivo_no_hecho"?: string | null,"nivel"?: string,"reflexion"?: NonNullable<Json>,"registrado_en"?: string,"secuencia"?: number,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "check_in_habito_id_fkey"
      columns: ["habito_id"]
isOneToOne: false
      referencedRelation: "habito"
      referencedColumns: ["id"]
    }
                  ]
                },"habito": {
                  Row: {
                    "accion": string,"activo": boolean,"actualizado_en": string,"area_id": string,"config": NonNullable<Json>,"creado_en": string,"dias": (number)[],"disparador": string | null,"hora": string | null,"id": string,"meta": Json | null,"nivel_por_defecto": string,"objetivo_id": string | null,"tipo": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "accion": string,"activo"?: boolean,"actualizado_en"?: string,"area_id": string,"config"?: NonNullable<Json>,"creado_en"?: string,"dias"?: (number)[],"disparador"?: string | null,"hora"?: string | null,"id"?: string,"meta"?: Json | null,"nivel_por_defecto"?: string,"objetivo_id"?: string | null,"tipo": string,"user_id"?: string
                  }
                  Update: {
                    "accion"?: string,"activo"?: boolean,"actualizado_en"?: string,"area_id"?: string,"config"?: NonNullable<Json>,"creado_en"?: string,"dias"?: (number)[],"disparador"?: string | null,"hora"?: string | null,"id"?: string,"meta"?: Json | null,"nivel_por_defecto"?: string,"objetivo_id"?: string | null,"tipo"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "habito_area_id_fkey"
      columns: ["area_id"]
isOneToOne: false
      referencedRelation: "area"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "habito_objetivo_id_fkey"
      columns: ["objetivo_id"]
isOneToOne: false
      referencedRelation: "objetivo"
      referencedColumns: ["id"]
    }
                  ]
                },"metrica_personalizada": {
                  Row: {
                    "actualizado_en": string,"creado_en": string,"direccion": string | null,"forma": string,"habito_id": string,"id": string,"meta": number | null,"nombre": string,"opciones": (string)[],"orden": number,"periodo": string | null,"principal": boolean,"rango_max": number | null,"rango_min": number | null,"unidad": string | null,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "actualizado_en"?: string,"creado_en"?: string,"direccion"?: string | null,"forma": string,"habito_id": string,"id"?: string,"meta"?: number | null,"nombre": string,"opciones"?: (string)[],"orden"?: number,"periodo"?: string | null,"principal"?: boolean,"rango_max"?: number | null,"rango_min"?: number | null,"unidad"?: string | null,"user_id"?: string
                  }
                  Update: {
                    "actualizado_en"?: string,"creado_en"?: string,"direccion"?: string | null,"forma"?: string,"habito_id"?: string,"id"?: string,"meta"?: number | null,"nombre"?: string,"opciones"?: (string)[],"orden"?: number,"periodo"?: string | null,"principal"?: boolean,"rango_max"?: number | null,"rango_min"?: number | null,"unidad"?: string | null,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "metrica_personalizada_habito_id_fkey"
      columns: ["habito_id"]
isOneToOne: false
      referencedRelation: "habito"
      referencedColumns: ["id"]
    }
                  ]
                },"nota": {
                  Row: {
                    "actualizado_en": string,"busqueda": unknown,"creado_en": string,"cuerpo": string | null,"entidad": string | null,"entidad_id": string | null,"etiquetas": (string)[],"explicalo_simple": string | null,"id": string,"idea": string | null,"resumen": string | null,"titulo": string | null,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "actualizado_en"?: string,"busqueda"?: never,"creado_en"?: string,"cuerpo"?: string | null,"entidad"?: string | null,"entidad_id"?: string | null,"etiquetas"?: (string)[],"explicalo_simple"?: string | null,"id"?: string,"idea"?: string | null,"resumen"?: string | null,"titulo"?: string | null,"user_id"?: string
                  }
                  Update: {
                    "actualizado_en"?: string,"busqueda"?: never,"creado_en"?: string,"cuerpo"?: string | null,"entidad"?: string | null,"entidad_id"?: string | null,"etiquetas"?: (string)[],"explicalo_simple"?: string | null,"id"?: string,"idea"?: string | null,"resumen"?: string | null,"titulo"?: string | null,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"objetivo": {
                  Row: {
                    "actualizado_en": string,"archivado_en": string | null,"area_id": string,"avance_final": number | null,"cerrado_en": string | null,"creado_en": string,"horizonte": string,"id": string,"medicion": Json | null,"objetivo_padre_id": string | null,"periodo_fin": string,"periodo_inicio": string,"resultado": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "actualizado_en"?: string,"archivado_en"?: string | null,"area_id": string,"avance_final"?: number | null,"cerrado_en"?: string | null,"creado_en"?: string,"horizonte": string,"id"?: string,"medicion"?: Json | null,"objetivo_padre_id"?: string | null,"periodo_fin": string,"periodo_inicio": string,"resultado": string,"user_id"?: string
                  }
                  Update: {
                    "actualizado_en"?: string,"archivado_en"?: string | null,"area_id"?: string,"avance_final"?: number | null,"cerrado_en"?: string | null,"creado_en"?: string,"horizonte"?: string,"id"?: string,"medicion"?: Json | null,"objetivo_padre_id"?: string | null,"periodo_fin"?: string,"periodo_inicio"?: string,"resultado"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "objetivo_area_id_fkey"
      columns: ["area_id"]
isOneToOne: false
      referencedRelation: "area"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "objetivo_objetivo_padre_id_fkey"
      columns: ["objetivo_padre_id"]
isOneToOne: false
      referencedRelation: "objetivo"
      referencedColumns: ["id"]
    }
                  ]
                },"perfil": {
                  Row: {
                    "actualizado_en": string,"creado_en": string,"kpis_elegidos": (string)[],"limite_notificaciones": number,"nombre_visible": string,"silencio_desde": string,"silencio_hasta": string,"user_id": string,"zona_horaria": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "actualizado_en"?: string,"creado_en"?: string,"kpis_elegidos"?: (string)[],"limite_notificaciones"?: number,"nombre_visible": string,"silencio_desde"?: string,"silencio_hasta"?: string,"user_id": string,"zona_horaria"?: string | null
                  }
                  Update: {
                    "actualizado_en"?: string,"creado_en"?: string,"kpis_elegidos"?: (string)[],"limite_notificaciones"?: number,"nombre_visible"?: string,"silencio_desde"?: string,"silencio_hasta"?: string,"user_id"?: string,"zona_horaria"?: string | null
                  }
                  Relationships: [
                    
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "buscar_notas":
{ Args: { "consulta": string }; Returns: {
              "actualizado_en": string,
"busqueda": unknown,
"creado_en": string,
"cuerpo": string | null,
"entidad": string | null,
"entidad_id": string | null,
"etiquetas": (string)[],
"explicalo_simple": string | null,
"id": string,
"idea": string | null,
"resumen": string | null,
"titulo": string | null,
"user_id": string
            }[]
                          SetofOptions: {
        from: "*"
        to: "nota"
        isOneToOne: false
        isSetofReturn: true
      } },
"orden_horizonte":
{ Args: { "horizonte": string }; Returns: number
                           },
"texto_busqueda":
{ Args: { "texto": string }; Returns: string
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            
          }
        }
} as const
