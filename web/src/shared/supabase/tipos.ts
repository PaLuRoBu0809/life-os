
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
                },"check_in_proyecto": {
                  Row: {
                    "acerca_meta": string | null,"actualizado_en": string,"aprendido": string | null,"avance": string | null,"bloqueos": string | null,"check_in_id": string,"creado_en": string,"horas_profundas": number,"id": string,"por_que": string | null,"proyecto_id": string,"siguiente_paso": string | null,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "acerca_meta"?: string | null,"actualizado_en"?: string,"aprendido"?: string | null,"avance"?: string | null,"bloqueos"?: string | null,"check_in_id": string,"creado_en"?: string,"horas_profundas"?: number,"id"?: string,"por_que"?: string | null,"proyecto_id": string,"siguiente_paso"?: string | null,"user_id"?: string
                  }
                  Update: {
                    "acerca_meta"?: string | null,"actualizado_en"?: string,"aprendido"?: string | null,"avance"?: string | null,"bloqueos"?: string | null,"check_in_id"?: string,"creado_en"?: string,"horas_profundas"?: number,"id"?: string,"por_que"?: string | null,"proyecto_id"?: string,"siguiente_paso"?: string | null,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "check_in_proyecto_check_in_id_fkey"
      columns: ["check_in_id"]
isOneToOne: true
      referencedRelation: "check_in"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "check_in_proyecto_proyecto_id_fkey"
      columns: ["proyecto_id"]
isOneToOne: false
      referencedRelation: "proyecto"
      referencedColumns: ["id"]
    }
                  ]
                },"ejercicio": {
                  Row: {
                    "actualizado_en": string,"creado_en": string,"descanso_segundos": number,"grupo_muscular": string,"id": string,"incremento_kg": number,"nombre": string,"reps_max": number,"reps_min": number,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "actualizado_en"?: string,"creado_en"?: string,"descanso_segundos"?: number,"grupo_muscular": string,"id"?: string,"incremento_kg"?: number,"nombre": string,"reps_max"?: number,"reps_min"?: number,"user_id"?: string
                  }
                  Update: {
                    "actualizado_en"?: string,"creado_en"?: string,"descanso_segundos"?: number,"grupo_muscular"?: string,"id"?: string,"incremento_kg"?: number,"nombre"?: string,"reps_max"?: number,"reps_min"?: number,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"ejercicio_rutina": {
                  Row: {
                    "actualizado_en": string,"creado_en": string,"ejercicio_id": string,"id": string,"orden": number,"rutina_id": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "actualizado_en"?: string,"creado_en"?: string,"ejercicio_id": string,"id"?: string,"orden": number,"rutina_id": string,"user_id"?: string
                  }
                  Update: {
                    "actualizado_en"?: string,"creado_en"?: string,"ejercicio_id"?: string,"id"?: string,"orden"?: number,"rutina_id"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "ejercicio_rutina_ejercicio_id_fkey"
      columns: ["ejercicio_id"]
isOneToOne: false
      referencedRelation: "ejercicio"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "ejercicio_rutina_rutina_id_fkey"
      columns: ["rutina_id"]
isOneToOne: false
      referencedRelation: "rutina"
      referencedColumns: ["id"]
    }
                  ]
                },"envio_notificacion": {
                  Row: {
                    "creado_en": string,"enviado_en": string | null,"fecha_local": string,"habito_id": string | null,"id": string,"programado_para": string,"resultado": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "creado_en"?: string,"enviado_en"?: string | null,"fecha_local": string,"habito_id"?: string | null,"id"?: string,"programado_para": string,"resultado": string,"user_id": string
                  }
                  Update: {
                    "creado_en"?: string,"enviado_en"?: string | null,"fecha_local"?: string,"habito_id"?: string | null,"id"?: string,"programado_para"?: string,"resultado"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "envio_notificacion_habito_id_fkey"
      columns: ["habito_id"]
isOneToOne: false
      referencedRelation: "habito"
      referencedColumns: ["id"]
    }
                  ]
                },"habilidad": {
                  Row: {
                    "actualizado_en": string,"area_id": string | null,"creado_en": string,"en_roadmap": boolean,"id": string,"nivel_percibido": number,"nombre": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "actualizado_en"?: string,"area_id"?: string | null,"creado_en"?: string,"en_roadmap"?: boolean,"id"?: string,"nivel_percibido"?: number,"nombre": string,"user_id"?: string
                  }
                  Update: {
                    "actualizado_en"?: string,"area_id"?: string | null,"creado_en"?: string,"en_roadmap"?: boolean,"id"?: string,"nivel_percibido"?: number,"nombre"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "habilidad_area_id_fkey"
      columns: ["area_id"]
isOneToOne: false
      referencedRelation: "area"
      referencedColumns: ["id"]
    }
                  ]
                },"habilidad_relacion": {
                  Row: {
                    "creado_en": string,"destino_id": string,"id": string,"origen_id": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "creado_en"?: string,"destino_id": string,"id"?: string,"origen_id": string,"user_id"?: string
                  }
                  Update: {
                    "creado_en"?: string,"destino_id"?: string,"id"?: string,"origen_id"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "habilidad_relacion_destino_id_fkey"
      columns: ["destino_id"]
isOneToOne: false
      referencedRelation: "habilidad"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "habilidad_relacion_origen_id_fkey"
      columns: ["origen_id"]
isOneToOne: false
      referencedRelation: "habilidad"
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
                },"indicador_avance": {
                  Row: {
                    "actualizado_en": string,"archivado_en": string | null,"creado_en": string,"direccion": string,"formula": NonNullable<Json>,"id": string,"meta": number,"nombre": string,"objetivo_id": string | null,"proyecto_id": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "actualizado_en"?: string,"archivado_en"?: string | null,"creado_en"?: string,"direccion"?: string,"formula": NonNullable<Json>,"id"?: string,"meta": number,"nombre": string,"objetivo_id"?: string | null,"proyecto_id": string,"user_id"?: string
                  }
                  Update: {
                    "actualizado_en"?: string,"archivado_en"?: string | null,"creado_en"?: string,"direccion"?: string,"formula"?: NonNullable<Json>,"id"?: string,"meta"?: number,"nombre"?: string,"objetivo_id"?: string | null,"proyecto_id"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "indicador_avance_objetivo_id_fkey"
      columns: ["objetivo_id"]
isOneToOne: false
      referencedRelation: "objetivo"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "indicador_avance_proyecto_id_fkey"
      columns: ["proyecto_id"]
isOneToOne: false
      referencedRelation: "proyecto"
      referencedColumns: ["id"]
    }
                  ]
                },"indicador_semana": {
                  Row: {
                    "actualizado_en": string,"creado_en": string,"id": string,"indicador_id": string,"semana": string,"user_id": string,"valor": number
                  }
                  ComputedFields: never
                  Insert: {
                    "actualizado_en"?: string,"creado_en"?: string,"id"?: string,"indicador_id": string,"semana": string,"user_id"?: string,"valor": number
                  }
                  Update: {
                    "actualizado_en"?: string,"creado_en"?: string,"id"?: string,"indicador_id"?: string,"semana"?: string,"user_id"?: string,"valor"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "indicador_semana_indicador_id_fkey"
      columns: ["indicador_id"]
isOneToOne: false
      referencedRelation: "indicador_avance"
      referencedColumns: ["id"]
    }
                  ]
                },"libro": {
                  Row: {
                    "actualizado_en": string,"autor": string | null,"creado_en": string,"id": string,"paginas_total": number,"terminado_en": string | null,"titulo": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "actualizado_en"?: string,"autor"?: string | null,"creado_en"?: string,"id"?: string,"paginas_total": number,"terminado_en"?: string | null,"titulo": string,"user_id"?: string
                  }
                  Update: {
                    "actualizado_en"?: string,"autor"?: string | null,"creado_en"?: string,"id"?: string,"paginas_total"?: number,"terminado_en"?: string | null,"titulo"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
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
                },"plan_ejercicio": {
                  Row: {
                    "actualizado_en": string,"creado_en": string,"ejercicio_id": string,"id": string,"origen": string,"peso_kg": number,"repeticiones": number,"rutina_id": string,"usado_en_check_in_id": string | null,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "actualizado_en"?: string,"creado_en"?: string,"ejercicio_id": string,"id"?: string,"origen": string,"peso_kg": number,"repeticiones": number,"rutina_id": string,"usado_en_check_in_id"?: string | null,"user_id"?: string
                  }
                  Update: {
                    "actualizado_en"?: string,"creado_en"?: string,"ejercicio_id"?: string,"id"?: string,"origen"?: string,"peso_kg"?: number,"repeticiones"?: number,"rutina_id"?: string,"usado_en_check_in_id"?: string | null,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "plan_ejercicio_ejercicio_id_fkey"
      columns: ["ejercicio_id"]
isOneToOne: false
      referencedRelation: "ejercicio"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "plan_ejercicio_rutina_id_fkey"
      columns: ["rutina_id"]
isOneToOne: false
      referencedRelation: "rutina"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "plan_ejercicio_usado_en_check_in_id_fkey"
      columns: ["usado_en_check_in_id"]
isOneToOne: false
      referencedRelation: "check_in"
      referencedColumns: ["id"]
    }
                  ]
                },"pregunta": {
                  Row: {
                    "actualizado_en": string,"creado_en": string,"enunciado": string,"estado": string,"habilidad_id": string | null,"id": string,"nota_id": string | null,"origen": string,"respuesta": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "actualizado_en"?: string,"creado_en"?: string,"enunciado": string,"estado"?: string,"habilidad_id"?: string | null,"id"?: string,"nota_id"?: string | null,"origen"?: string,"respuesta": string,"user_id"?: string
                  }
                  Update: {
                    "actualizado_en"?: string,"creado_en"?: string,"enunciado"?: string,"estado"?: string,"habilidad_id"?: string | null,"id"?: string,"nota_id"?: string | null,"origen"?: string,"respuesta"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "pregunta_habilidad_id_fkey"
      columns: ["habilidad_id"]
isOneToOne: false
      referencedRelation: "habilidad"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "pregunta_nota_id_fkey"
      columns: ["nota_id"]
isOneToOne: false
      referencedRelation: "nota"
      referencedColumns: ["id"]
    }
                  ]
                },"problema": {
                  Row: {
                    "accion": string | null,"actualizado_en": string,"causa": string | null,"creado_en": string,"descripcion": string,"id": string,"indicador_id": string | null,"proyecto_id": string,"resuelto_en": string | null,"semana": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "accion"?: string | null,"actualizado_en"?: string,"causa"?: string | null,"creado_en"?: string,"descripcion": string,"id"?: string,"indicador_id"?: string | null,"proyecto_id": string,"resuelto_en"?: string | null,"semana": string,"user_id"?: string
                  }
                  Update: {
                    "accion"?: string | null,"actualizado_en"?: string,"causa"?: string | null,"creado_en"?: string,"descripcion"?: string,"id"?: string,"indicador_id"?: string | null,"proyecto_id"?: string,"resuelto_en"?: string | null,"semana"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "problema_indicador_id_fkey"
      columns: ["indicador_id"]
isOneToOne: false
      referencedRelation: "indicador_avance"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "problema_proyecto_id_fkey"
      columns: ["proyecto_id"]
isOneToOne: false
      referencedRelation: "proyecto"
      referencedColumns: ["id"]
    }
                  ]
                },"proyecto": {
                  Row: {
                    "actualizado_en": string,"area_id": string,"creado_en": string,"estado": string,"id": string,"nombre": string,"okr_id": string | null,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "actualizado_en"?: string,"area_id": string,"creado_en"?: string,"estado"?: string,"id"?: string,"nombre": string,"okr_id"?: string | null,"user_id"?: string
                  }
                  Update: {
                    "actualizado_en"?: string,"area_id"?: string,"creado_en"?: string,"estado"?: string,"id"?: string,"nombre"?: string,"okr_id"?: string | null,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "proyecto_area_id_fkey"
      columns: ["area_id"]
isOneToOne: false
      referencedRelation: "area"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "proyecto_okr_id_fkey"
      columns: ["okr_id"]
isOneToOne: false
      referencedRelation: "objetivo"
      referencedColumns: ["id"]
    }
                  ]
                },"registro_repaso": {
                  Row: {
                    "calificacion": number,"fecha": string,"id": string,"pregunta_id": string,"respondido_en": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "calificacion": number,"fecha": string,"id"?: string,"pregunta_id": string,"respondido_en"?: string,"user_id"?: string
                  }
                  Update: {
                    "calificacion"?: number,"fecha"?: string,"id"?: string,"pregunta_id"?: string,"respondido_en"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "registro_repaso_pregunta_id_fkey"
      columns: ["pregunta_id"]
isOneToOne: false
      referencedRelation: "pregunta"
      referencedColumns: ["id"]
    }
                  ]
                },"repaso": {
                  Row: {
                    "actualizado_en": string,"estado_fsrs": Json | null,"pregunta_id": string,"ultima_calificacion": number | null,"user_id": string,"vence_en": string
                  }
                  ComputedFields: never
                  Insert: {
                    "actualizado_en"?: string,"estado_fsrs"?: Json | null,"pregunta_id": string,"ultima_calificacion"?: number | null,"user_id"?: string,"vence_en"?: string
                  }
                  Update: {
                    "actualizado_en"?: string,"estado_fsrs"?: Json | null,"pregunta_id"?: string,"ultima_calificacion"?: number | null,"user_id"?: string,"vence_en"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "repaso_pregunta_id_fkey"
      columns: ["pregunta_id"]
isOneToOne: true
      referencedRelation: "pregunta"
      referencedColumns: ["id"]
    }
                  ]
                },"revision_semanal": {
                  Row: {
                    "actualizado_en": string,"creado_en": string,"funciono": string | null,"id": string,"no_funciono": string | null,"prioridades": (string)[],"semana": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "actualizado_en"?: string,"creado_en"?: string,"funciono"?: string | null,"id"?: string,"no_funciono"?: string | null,"prioridades"?: (string)[],"semana": string,"user_id"?: string
                  }
                  Update: {
                    "actualizado_en"?: string,"creado_en"?: string,"funciono"?: string | null,"id"?: string,"no_funciono"?: string | null,"prioridades"?: (string)[],"semana"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"rutina": {
                  Row: {
                    "actualizado_en": string,"creado_en": string,"id": string,"nombre": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "actualizado_en"?: string,"creado_en"?: string,"id"?: string,"nombre": string,"user_id"?: string
                  }
                  Update: {
                    "actualizado_en"?: string,"creado_en"?: string,"id"?: string,"nombre"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"serie": {
                  Row: {
                    "actualizado_en": string,"check_in_id": string,"creado_en": string,"descanso_segundos": number | null,"ejercicio_id": string,"id": string,"orden": number,"peso_kg": number,"repeticiones": number,"rir": number | null,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "actualizado_en"?: string,"check_in_id": string,"creado_en"?: string,"descanso_segundos"?: number | null,"ejercicio_id": string,"id"?: string,"orden": number,"peso_kg": number,"repeticiones": number,"rir"?: number | null,"user_id"?: string
                  }
                  Update: {
                    "actualizado_en"?: string,"check_in_id"?: string,"creado_en"?: string,"descanso_segundos"?: number | null,"ejercicio_id"?: string,"id"?: string,"orden"?: number,"peso_kg"?: number,"repeticiones"?: number,"rir"?: number | null,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "serie_check_in_id_fkey"
      columns: ["check_in_id"]
isOneToOne: false
      referencedRelation: "check_in"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "serie_ejercicio_id_fkey"
      columns: ["ejercicio_id"]
isOneToOne: false
      referencedRelation: "ejercicio"
      referencedColumns: ["id"]
    }
                  ]
                },"sesion_habilidad": {
                  Row: {
                    "actualizado_en": string,"aprendido": string | null,"check_in_id": string,"creado_en": string,"dificultad": number | null,"en_roadmap": boolean,"es_repaso": boolean,"fuente": string | null,"funciona": string | null,"habilidad_id": string,"id": string,"minutos": number,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "actualizado_en"?: string,"aprendido"?: string | null,"check_in_id": string,"creado_en"?: string,"dificultad"?: number | null,"en_roadmap"?: boolean,"es_repaso"?: boolean,"fuente"?: string | null,"funciona"?: string | null,"habilidad_id": string,"id"?: string,"minutos": number,"user_id"?: string
                  }
                  Update: {
                    "actualizado_en"?: string,"aprendido"?: string | null,"check_in_id"?: string,"creado_en"?: string,"dificultad"?: number | null,"en_roadmap"?: boolean,"es_repaso"?: boolean,"fuente"?: string | null,"funciona"?: string | null,"habilidad_id"?: string,"id"?: string,"minutos"?: number,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "sesion_habilidad_check_in_id_fkey"
      columns: ["check_in_id"]
isOneToOne: true
      referencedRelation: "check_in"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "sesion_habilidad_habilidad_id_fkey"
      columns: ["habilidad_id"]
isOneToOne: false
      referencedRelation: "habilidad"
      referencedColumns: ["id"]
    }
                  ]
                },"sesion_lectura": {
                  Row: {
                    "actualizado_en": string,"capitulo": string | null,"check_in_id": string,"citas": (string)[],"creado_en": string,"id": string,"idea_aplicable": string | null,"libro_id": string,"minutos": number,"pagina_final": number,"resumen": string | null,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "actualizado_en"?: string,"capitulo"?: string | null,"check_in_id": string,"citas"?: (string)[],"creado_en"?: string,"id"?: string,"idea_aplicable"?: string | null,"libro_id": string,"minutos": number,"pagina_final": number,"resumen"?: string | null,"user_id"?: string
                  }
                  Update: {
                    "actualizado_en"?: string,"capitulo"?: string | null,"check_in_id"?: string,"citas"?: (string)[],"creado_en"?: string,"id"?: string,"idea_aplicable"?: string | null,"libro_id"?: string,"minutos"?: number,"pagina_final"?: number,"resumen"?: string | null,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "sesion_lectura_check_in_id_fkey"
      columns: ["check_in_id"]
isOneToOne: true
      referencedRelation: "check_in"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "sesion_lectura_libro_id_fkey"
      columns: ["libro_id"]
isOneToOne: false
      referencedRelation: "libro"
      referencedColumns: ["id"]
    }
                  ]
                },"suscripcion_push": {
                  Row: {
                    "actualizado_en": string,"auth": string,"creado_en": string,"dispositivo": string | null,"endpoint": string,"id": string,"p256dh": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "actualizado_en"?: string,"auth": string,"creado_en"?: string,"dispositivo"?: string | null,"endpoint": string,"id"?: string,"p256dh": string,"user_id"?: string
                  }
                  Update: {
                    "actualizado_en"?: string,"auth"?: string,"creado_en"?: string,"dispositivo"?: string | null,"endpoint"?: string,"id"?: string,"p256dh"?: string,"user_id"?: string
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
"guardar_sesion_fuerza":
{ Args: { "sesion": Json }; Returns: string
                           },
"invocar_recordatorios":
{ Args: Record<PropertyKey, never>; Returns: undefined
                           },
"orden_horizonte":
{ Args: { "horizonte": string }; Returns: number
                           },
"responder_repaso":
{ Args: { "p_calificacion": number,"p_estado_fsrs": Json,"p_fecha": string,"p_pregunta_id": string,"p_vence_en": string }; Returns: undefined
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
