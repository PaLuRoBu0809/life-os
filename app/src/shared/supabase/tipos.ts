export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never;
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      graphql: {
        Args: { extensions?: Json; operationName?: string; query?: string; variables?: Json };
        Returns: Json;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
  public: {
    Tables: {
      area_config: {
        Row: {
          actualizado_en: string;
          area: string;
          borrado_en: string | null;
          color: string | null;
          creado_en: string;
          estado: string;
          id: string;
          pausada_desde: string | null;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          actualizado_en?: string;
          area: string;
          borrado_en?: string | null;
          color?: string | null;
          creado_en?: string;
          estado?: string;
          id: string;
          pausada_desde?: string | null;
          user_id?: string;
        };
        Update: {
          actualizado_en?: string;
          area?: string;
          borrado_en?: string | null;
          color?: string | null;
          creado_en?: string;
          estado?: string;
          id?: string;
          pausada_desde?: string | null;
          user_id?: string;
        };
        Relationships: [];
      };
      aviso: {
        Row: {
          actualizado_en: string;
          borrado_en: string | null;
          creado_en: string;
          grupo: string;
          id: string;
          ruta: string | null;
          texto: string;
          tipo: string;
          user_id: string;
          visto_en: string | null;
        };
        ComputedFields: never;
        Insert: {
          actualizado_en?: string;
          borrado_en?: string | null;
          creado_en?: string;
          grupo: string;
          id: string;
          ruta?: string | null;
          texto: string;
          tipo: string;
          user_id?: string;
          visto_en?: string | null;
        };
        Update: {
          actualizado_en?: string;
          borrado_en?: string | null;
          creado_en?: string;
          grupo?: string;
          id?: string;
          ruta?: string | null;
          texto?: string;
          tipo?: string;
          user_id?: string;
          visto_en?: string | null;
        };
        Relationships: [];
      };
      bloque: {
        Row: {
          actualizado_en: string;
          area: string;
          borrado_en: string | null;
          creado_en: string;
          dia_id: string;
          estado: string;
          fin: string;
          id: string;
          id_evento_google: string | null;
          inicio: string;
          objeto_id: string | null;
          objeto_tipo: string | null;
          origen: string;
          resultado: Json | null;
          titulo: string | null;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          actualizado_en?: string;
          area: string;
          borrado_en?: string | null;
          creado_en?: string;
          dia_id: string;
          estado?: string;
          fin: string;
          id: string;
          id_evento_google?: string | null;
          inicio: string;
          objeto_id?: string | null;
          objeto_tipo?: string | null;
          origen?: string;
          resultado?: Json | null;
          titulo?: string | null;
          user_id?: string;
        };
        Update: {
          actualizado_en?: string;
          area?: string;
          borrado_en?: string | null;
          creado_en?: string;
          dia_id?: string;
          estado?: string;
          fin?: string;
          id?: string;
          id_evento_google?: string | null;
          inicio?: string;
          objeto_id?: string | null;
          objeto_tipo?: string | null;
          origen?: string;
          resultado?: Json | null;
          titulo?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'bloque_dia_del_mismo_usuario';
            columns: ['dia_id', 'user_id'];
            isOneToOne: false;
            referencedRelation: 'dia';
            referencedColumns: ['id', 'user_id'];
          },
        ];
      };
      ciclo: {
        Row: {
          actualizado_en: string;
          borrado_en: string | null;
          creado_en: string;
          id: string;
          pasos: NonNullable<Json>;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          actualizado_en?: string;
          borrado_en?: string | null;
          creado_en?: string;
          id: string;
          pasos?: NonNullable<Json>;
          user_id?: string;
        };
        Update: {
          actualizado_en?: string;
          borrado_en?: string | null;
          creado_en?: string;
          id?: string;
          pasos?: NonNullable<Json>;
          user_id?: string;
        };
        Relationships: [];
      };
      ciclo_dia: {
        Row: {
          actualizado_en: string;
          borrado_en: string | null;
          creado_en: string;
          estado: string;
          fecha: string;
          id: string;
          orden: number;
          recupera: string | null;
          rutina_id: string | null;
          total: number;
          user_id: string;
          vuelta: number;
        };
        ComputedFields: never;
        Insert: {
          actualizado_en?: string;
          borrado_en?: string | null;
          creado_en?: string;
          estado?: string;
          fecha: string;
          id: string;
          orden: number;
          recupera?: string | null;
          rutina_id?: string | null;
          total: number;
          user_id?: string;
          vuelta: number;
        };
        Update: {
          actualizado_en?: string;
          borrado_en?: string | null;
          creado_en?: string;
          estado?: string;
          fecha?: string;
          id?: string;
          orden?: number;
          recupera?: string | null;
          rutina_id?: string | null;
          total?: number;
          user_id?: string;
          vuelta?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'ciclo_dia_rutina_del_mismo_usuario';
            columns: ['rutina_id', 'user_id'];
            isOneToOne: false;
            referencedRelation: 'rutina';
            referencedColumns: ['id', 'user_id'];
          },
        ];
      };
      config_avisos: {
        Row: {
          actualizado_en: string;
          anticipacion_min: number;
          borrado_en: string | null;
          creado_en: string;
          id: string;
          limite_diario: number;
          silencio_desde: string;
          silencio_hasta: string;
          tipos: NonNullable<Json>;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          actualizado_en?: string;
          anticipacion_min?: number;
          borrado_en?: string | null;
          creado_en?: string;
          id: string;
          limite_diario?: number;
          silencio_desde?: string;
          silencio_hasta?: string;
          tipos?: NonNullable<Json>;
          user_id?: string;
        };
        Update: {
          actualizado_en?: string;
          anticipacion_min?: number;
          borrado_en?: string | null;
          creado_en?: string;
          id?: string;
          limite_diario?: number;
          silencio_desde?: string;
          silencio_hasta?: string;
          tipos?: NonNullable<Json>;
          user_id?: string;
        };
        Relationships: [];
      };
      config_gym: {
        Row: {
          actualizado_en: string;
          asistente_cerrado: boolean;
          borrado_en: string | null;
          creado_en: string;
          estatura_cm: number | null;
          id: string;
          recordar_medidas: boolean;
          umbral_rir: number;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          actualizado_en?: string;
          asistente_cerrado?: boolean;
          borrado_en?: string | null;
          creado_en?: string;
          estatura_cm?: number | null;
          id: string;
          recordar_medidas?: boolean;
          umbral_rir?: number;
          user_id?: string;
        };
        Update: {
          actualizado_en?: string;
          asistente_cerrado?: boolean;
          borrado_en?: string | null;
          creado_en?: string;
          estatura_cm?: number | null;
          id?: string;
          recordar_medidas?: boolean;
          umbral_rir?: number;
          user_id?: string;
        };
        Relationships: [];
      };
      dia: {
        Row: {
          actualizado_en: string;
          bloque_foco_id: string | null;
          borrado_en: string | null;
          cerrado_en: string | null;
          creado_en: string;
          energia: string | null;
          estado: string;
          fecha: string;
          hora_cierre: string | null;
          hora_despertar: string | null;
          hora_limite_organiza: string | null;
          horas_sueno: number | null;
          id: string;
          idea_aplicada: boolean | null;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          actualizado_en?: string;
          bloque_foco_id?: string | null;
          borrado_en?: string | null;
          cerrado_en?: string | null;
          creado_en?: string;
          energia?: string | null;
          estado?: string;
          fecha: string;
          hora_cierre?: string | null;
          hora_despertar?: string | null;
          hora_limite_organiza?: string | null;
          horas_sueno?: number | null;
          id: string;
          idea_aplicada?: boolean | null;
          user_id?: string;
        };
        Update: {
          actualizado_en?: string;
          bloque_foco_id?: string | null;
          borrado_en?: string | null;
          cerrado_en?: string | null;
          creado_en?: string;
          energia?: string | null;
          estado?: string;
          fecha?: string;
          hora_cierre?: string | null;
          hora_despertar?: string | null;
          hora_limite_organiza?: string | null;
          horas_sueno?: number | null;
          id?: string;
          idea_aplicada?: boolean | null;
          user_id?: string;
        };
        Relationships: [];
      };
      ejercicio: {
        Row: {
          actualizado_en: string;
          borrado_en: string | null;
          creado_en: string;
          descanso_seg: number;
          grupo_principal: string;
          grupo_secundario: string | null;
          id: string;
          incremento_kg: number;
          nombre: string;
          user_id: string;
          vibrar_descanso: boolean;
        };
        ComputedFields: never;
        Insert: {
          actualizado_en?: string;
          borrado_en?: string | null;
          creado_en?: string;
          descanso_seg?: number;
          grupo_principal: string;
          grupo_secundario?: string | null;
          id: string;
          incremento_kg?: number;
          nombre: string;
          user_id?: string;
          vibrar_descanso?: boolean;
        };
        Update: {
          actualizado_en?: string;
          borrado_en?: string | null;
          creado_en?: string;
          descanso_seg?: number;
          grupo_principal?: string;
          grupo_secundario?: string | null;
          id?: string;
          incremento_kg?: number;
          nombre?: string;
          user_id?: string;
          vibrar_descanso?: boolean;
        };
        Relationships: [];
      };
      fase_gym: {
        Row: {
          actualizado_en: string;
          borrado_en: string | null;
          creado_en: string;
          fase: string;
          fecha: string;
          id: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          actualizado_en?: string;
          borrado_en?: string | null;
          creado_en?: string;
          fase: string;
          fecha: string;
          id: string;
          user_id?: string;
        };
        Update: {
          actualizado_en?: string;
          borrado_en?: string | null;
          creado_en?: string;
          fase?: string;
          fecha?: string;
          id?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      medida_cuerpo: {
        Row: {
          actualizado_en: string;
          borrado_en: string | null;
          cintura_cm: number | null;
          creado_en: string;
          cuello_cm: number | null;
          fecha: string;
          id: string;
          peso_kg: number | null;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          actualizado_en?: string;
          borrado_en?: string | null;
          cintura_cm?: number | null;
          creado_en?: string;
          cuello_cm?: number | null;
          fecha: string;
          id: string;
          peso_kg?: number | null;
          user_id?: string;
        };
        Update: {
          actualizado_en?: string;
          borrado_en?: string | null;
          cintura_cm?: number | null;
          creado_en?: string;
          cuello_cm?: number | null;
          fecha?: string;
          id?: string;
          peso_kg?: number | null;
          user_id?: string;
        };
        Relationships: [];
      };
      meta_gym: {
        Row: {
          actualizado_en: string;
          borrado_en: string | null;
          creado_en: string;
          ejercicio_id: string | null;
          estado: string;
          fecha: string;
          id: string;
          incluir_en_total: boolean;
          inicio: string;
          niveles: NonNullable<Json>;
          tipo: string;
          user_id: string;
          valor: number;
          valor_inicial: number | null;
        };
        ComputedFields: never;
        Insert: {
          actualizado_en?: string;
          borrado_en?: string | null;
          creado_en?: string;
          ejercicio_id?: string | null;
          estado?: string;
          fecha: string;
          id: string;
          incluir_en_total?: boolean;
          inicio: string;
          niveles?: NonNullable<Json>;
          tipo: string;
          user_id?: string;
          valor: number;
          valor_inicial?: number | null;
        };
        Update: {
          actualizado_en?: string;
          borrado_en?: string | null;
          creado_en?: string;
          ejercicio_id?: string | null;
          estado?: string;
          fecha?: string;
          id?: string;
          incluir_en_total?: boolean;
          inicio?: string;
          niveles?: NonNullable<Json>;
          tipo?: string;
          user_id?: string;
          valor?: number;
          valor_inicial?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: 'meta_gym_ejercicio_del_mismo_usuario';
            columns: ['ejercicio_id', 'user_id'];
            isOneToOne: false;
            referencedRelation: 'ejercicio';
            referencedColumns: ['id', 'user_id'];
          },
        ];
      };
      perfil: {
        Row: {
          actualizado_en: string;
          borrado_en: string | null;
          creado_en: string;
          formato_hora: string;
          hora_cierre: string;
          hora_despertar: string | null;
          hora_limite_organiza: string;
          horario_fin_semana: Json | null;
          id: string;
          nombre: string;
          primer_dia_semana: string;
          primer_uso: Json | null;
          unidad_peso: string;
          user_id: string;
          zona_horaria: string | null;
        };
        ComputedFields: never;
        Insert: {
          actualizado_en?: string;
          borrado_en?: string | null;
          creado_en?: string;
          formato_hora?: string;
          hora_cierre?: string;
          hora_despertar?: string | null;
          hora_limite_organiza?: string;
          horario_fin_semana?: Json | null;
          id: string;
          nombre: string;
          primer_dia_semana?: string;
          primer_uso?: Json | null;
          unidad_peso?: string;
          user_id?: string;
          zona_horaria?: string | null;
        };
        Update: {
          actualizado_en?: string;
          borrado_en?: string | null;
          creado_en?: string;
          formato_hora?: string;
          hora_cierre?: string;
          hora_despertar?: string | null;
          hora_limite_organiza?: string;
          horario_fin_semana?: Json | null;
          id?: string;
          nombre?: string;
          primer_dia_semana?: string;
          primer_uso?: Json | null;
          unidad_peso?: string;
          user_id?: string;
          zona_horaria?: string | null;
        };
        Relationships: [];
      };
      resumen_dia: {
        Row: {
          actualizado_en: string;
          areas: NonNullable<Json>;
          borrado_en: string | null;
          creado_en: string;
          cumplimiento: number | null;
          fecha: string;
          hechos: number;
          id: string;
          minutos: number;
          parciales: number;
          planeados: number;
          user_id: string;
          version_formula: number;
        };
        ComputedFields: never;
        Insert: {
          actualizado_en?: string;
          areas?: NonNullable<Json>;
          borrado_en?: string | null;
          creado_en?: string;
          cumplimiento?: number | null;
          fecha: string;
          hechos: number;
          id: string;
          minutos: number;
          parciales: number;
          planeados: number;
          user_id?: string;
          version_formula: number;
        };
        Update: {
          actualizado_en?: string;
          areas?: NonNullable<Json>;
          borrado_en?: string | null;
          creado_en?: string;
          cumplimiento?: number | null;
          fecha?: string;
          hechos?: number;
          id?: string;
          minutos?: number;
          parciales?: number;
          planeados?: number;
          user_id?: string;
          version_formula?: number;
        };
        Relationships: [];
      };
      rutina: {
        Row: {
          actualizado_en: string;
          borrado_en: string | null;
          color: number;
          creado_en: string;
          id: string;
          nombre: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          actualizado_en?: string;
          borrado_en?: string | null;
          color?: number;
          creado_en?: string;
          id: string;
          nombre: string;
          user_id?: string;
        };
        Update: {
          actualizado_en?: string;
          borrado_en?: string | null;
          color?: number;
          creado_en?: string;
          id?: string;
          nombre?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      rutina_ejercicio: {
        Row: {
          actualizado_en: string;
          borrado_en: string | null;
          creado_en: string;
          ejercicio_id: string;
          id: string;
          orden: number;
          rutina_id: string;
          series: number;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          actualizado_en?: string;
          borrado_en?: string | null;
          creado_en?: string;
          ejercicio_id: string;
          id: string;
          orden: number;
          rutina_id: string;
          series?: number;
          user_id?: string;
        };
        Update: {
          actualizado_en?: string;
          borrado_en?: string | null;
          creado_en?: string;
          ejercicio_id?: string;
          id?: string;
          orden?: number;
          rutina_id?: string;
          series?: number;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'rutina_ejercicio_ejercicio_del_mismo_usuario';
            columns: ['ejercicio_id', 'user_id'];
            isOneToOne: false;
            referencedRelation: 'ejercicio';
            referencedColumns: ['id', 'user_id'];
          },
          {
            foreignKeyName: 'rutina_ejercicio_rutina_del_mismo_usuario';
            columns: ['rutina_id', 'user_id'];
            isOneToOne: false;
            referencedRelation: 'rutina';
            referencedColumns: ['id', 'user_id'];
          },
        ];
      };
      serie: {
        Row: {
          actualizado_en: string;
          borrado_en: string | null;
          creado_en: string;
          descanso_seg: number | null;
          ejercicio_id: string;
          hecha_en: string;
          id: string;
          peso_kg: number;
          reps: number;
          rir: number;
          sesion_id: string;
          uno_rm_estimado: number | null;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          actualizado_en?: string;
          borrado_en?: string | null;
          creado_en?: string;
          descanso_seg?: number | null;
          ejercicio_id: string;
          hecha_en: string;
          id: string;
          peso_kg: number;
          reps: number;
          rir: number;
          sesion_id: string;
          uno_rm_estimado?: number | null;
          user_id?: string;
        };
        Update: {
          actualizado_en?: string;
          borrado_en?: string | null;
          creado_en?: string;
          descanso_seg?: number | null;
          ejercicio_id?: string;
          hecha_en?: string;
          id?: string;
          peso_kg?: number;
          reps?: number;
          rir?: number;
          sesion_id?: string;
          uno_rm_estimado?: number | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'serie_ejercicio_del_mismo_usuario';
            columns: ['ejercicio_id', 'user_id'];
            isOneToOne: false;
            referencedRelation: 'ejercicio';
            referencedColumns: ['id', 'user_id'];
          },
          {
            foreignKeyName: 'serie_sesion_del_mismo_usuario';
            columns: ['sesion_id', 'user_id'];
            isOneToOne: false;
            referencedRelation: 'sesion_gym';
            referencedColumns: ['id', 'user_id'];
          },
        ];
      };
      sesion_ejercicio: {
        Row: {
          actualizado_en: string;
          borrado_en: string | null;
          creado_en: string;
          ejercicio_id: string;
          id: string;
          objetivo_peso_kg: number | null;
          objetivo_reps: number | null;
          objetivo_rir: number | null;
          orden: number;
          proximo_peso_kg: number | null;
          proximo_reps: number | null;
          proximo_rir: number | null;
          series: number;
          sesion_id: string;
          terminado: boolean;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          actualizado_en?: string;
          borrado_en?: string | null;
          creado_en?: string;
          ejercicio_id: string;
          id: string;
          objetivo_peso_kg?: number | null;
          objetivo_reps?: number | null;
          objetivo_rir?: number | null;
          orden: number;
          proximo_peso_kg?: number | null;
          proximo_reps?: number | null;
          proximo_rir?: number | null;
          series: number;
          sesion_id: string;
          terminado?: boolean;
          user_id?: string;
        };
        Update: {
          actualizado_en?: string;
          borrado_en?: string | null;
          creado_en?: string;
          ejercicio_id?: string;
          id?: string;
          objetivo_peso_kg?: number | null;
          objetivo_reps?: number | null;
          objetivo_rir?: number | null;
          orden?: number;
          proximo_peso_kg?: number | null;
          proximo_reps?: number | null;
          proximo_rir?: number | null;
          series?: number;
          sesion_id?: string;
          terminado?: boolean;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'sesion_ejercicio_ejercicio_del_mismo_usuario';
            columns: ['ejercicio_id', 'user_id'];
            isOneToOne: false;
            referencedRelation: 'ejercicio';
            referencedColumns: ['id', 'user_id'];
          },
          {
            foreignKeyName: 'sesion_ejercicio_sesion_del_mismo_usuario';
            columns: ['sesion_id', 'user_id'];
            isOneToOne: false;
            referencedRelation: 'sesion_gym';
            referencedColumns: ['id', 'user_id'];
          },
        ];
      };
      sesion_gym: {
        Row: {
          actualizado_en: string;
          bloque_id: string;
          borrado_en: string | null;
          creado_en: string;
          fin: string | null;
          id: string;
          inicio: string;
          rutina_id: string | null;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          actualizado_en?: string;
          bloque_id: string;
          borrado_en?: string | null;
          creado_en?: string;
          fin?: string | null;
          id: string;
          inicio: string;
          rutina_id?: string | null;
          user_id?: string;
        };
        Update: {
          actualizado_en?: string;
          bloque_id?: string;
          borrado_en?: string | null;
          creado_en?: string;
          fin?: string | null;
          id?: string;
          inicio?: string;
          rutina_id?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'sesion_gym_bloque_del_mismo_usuario';
            columns: ['bloque_id', 'user_id'];
            isOneToOne: false;
            referencedRelation: 'bloque';
            referencedColumns: ['id', 'user_id'];
          },
          {
            foreignKeyName: 'sesion_gym_rutina_del_mismo_usuario';
            columns: ['rutina_id', 'user_id'];
            isOneToOne: false;
            referencedRelation: 'rutina';
            referencedColumns: ['id', 'user_id'];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      nombre_inicial: { Args: { correo: string; metadatos: Json }; Returns: string };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, 'public'>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    ? (DefaultSchema['Tables'] & DefaultSchema['Views'])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema['Enums'] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums']
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums'][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema['Enums']
    ? DefaultSchema['Enums'][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema['CompositeTypes'] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes']
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes'][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema['CompositeTypes']
    ? DefaultSchema['CompositeTypes'][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {},
  },
} as const;
