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
    PostgrestVersion: "12.2.3"
  }
  public: {
    Tables: {
      billeteras: {
        Row: {
          created_at: string | null
          id: string
          saldo: number
          updated_at: string | null
          usuario_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          saldo?: number
          updated_at?: string | null
          usuario_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          saldo?: number
          updated_at?: string | null
          usuario_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "billeteras_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
        ]
      }
      categorias: {
        Row: {
          created_at: string | null
          descripcion: string | null
          id: string
          imagen_url: string | null
          nombre: string
          orden: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          descripcion?: string | null
          id?: string
          imagen_url?: string | null
          nombre: string
          orden?: number | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          descripcion?: string | null
          id?: string
          imagen_url?: string | null
          nombre?: string
          orden?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
      codigo_solicitudes: {
        Row: {
          compra_id: number
          created_at: string | null
          created_by: string
          error: string | null
          estado: string
          id: string
          stock_producto_id: number
        }
        ComputedFields: never
        Insert: {
          compra_id: number
          created_at?: string | null
          created_by: string
          error?: string | null
          estado?: string
          id?: string
          stock_producto_id: number
        }
        Update: {
          compra_id?: number
          created_at?: string | null
          created_by?: string
          error?: string | null
          estado?: string
          id?: string
          stock_producto_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "codigo_solicitudes_compra_id_fkey"
            columns: ["compra_id"]
            isOneToOne: false
            referencedRelation: "compras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "codigo_solicitudes_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
        ]
      }
      codigos_verificacion: {
        Row: {
          asunto: string | null
          codigo: string
          created_at: string | null
          expira_at: string | null
          id: string
          recibido_at: string | null
          remitente: string | null
          solicitud_id: string
        }
        ComputedFields: never
        Insert: {
          asunto?: string | null
          codigo: string
          created_at?: string | null
          expira_at?: string | null
          id?: string
          recibido_at?: string | null
          remitente?: string | null
          solicitud_id: string
        }
        Update: {
          asunto?: string | null
          codigo?: string
          created_at?: string | null
          expira_at?: string | null
          id?: string
          recibido_at?: string | null
          remitente?: string | null
          solicitud_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "codigos_verificacion_solicitud_id_fkey"
            columns: ["solicitud_id"]
            isOneToOne: false
            referencedRelation: "codigo_solicitudes"
            referencedColumns: ["id"]
          },
        ]
      }
      compras: {
        Row: {
          created_at: string
          cuenta_actualizada: boolean
          estado: Database["public"]["Enums"]["compra_estado"] | null
          fecha_expiracion: string | null
          fecha_inicio: string | null
          id: number
          idempotency_key: string | null
          imap_enabled: boolean
          mensaje_notificacion: string | null
          monto_reembolso: number | null
          nombre_cliente: string | null
          precio: number | null
          producto_id: number | null
          proveedor_id: string | null
          renovado: boolean
          revisado_id: string | null
          soporte_asunto: string | null
          soporte_mensaje: string | null
          soporte_respuesta: string | null
          stock_producto_id: number
          telefono_cliente: string | null
          updated_at: string | null
          vendedor_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          cuenta_actualizada?: boolean
          estado?: Database["public"]["Enums"]["compra_estado"] | null
          fecha_expiracion?: string | null
          fecha_inicio?: string | null
          id?: number
          idempotency_key?: string | null
          imap_enabled?: boolean
          mensaje_notificacion?: string | null
          monto_reembolso?: number | null
          nombre_cliente?: string | null
          precio?: number | null
          producto_id?: number | null
          proveedor_id?: string | null
          renovado?: boolean
          revisado_id?: string | null
          soporte_asunto?: string | null
          soporte_mensaje?: string | null
          soporte_respuesta?: string | null
          stock_producto_id: number
          telefono_cliente?: string | null
          updated_at?: string | null
          vendedor_id?: string | null
        }
        Update: {
          created_at?: string
          cuenta_actualizada?: boolean
          estado?: Database["public"]["Enums"]["compra_estado"] | null
          fecha_expiracion?: string | null
          fecha_inicio?: string | null
          id?: number
          idempotency_key?: string | null
          imap_enabled?: boolean
          mensaje_notificacion?: string | null
          monto_reembolso?: number | null
          nombre_cliente?: string | null
          precio?: number | null
          producto_id?: number | null
          proveedor_id?: string | null
          renovado?: boolean
          revisado_id?: string | null
          soporte_asunto?: string | null
          soporte_mensaje?: string | null
          soporte_respuesta?: string | null
          stock_producto_id?: number
          telefono_cliente?: string | null
          updated_at?: string | null
          vendedor_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "compras_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "productos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "compras_revisado_id_fkey"
            columns: ["revisado_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "compras2_proveedor_id_fkey"
            columns: ["proveedor_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "compras2_stock_producto_id_fkey"
            columns: ["stock_producto_id"]
            isOneToOne: false
            referencedRelation: "stock_productos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "compras2_vendedor_id_fkey"
            columns: ["vendedor_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
        ]
      }
      configuracion: {
        Row: {
          banner_images_urls: Json | null
          binance_info: Json | null
          comision: number | null
          comision_publicacion_producto: number
          conversion: number | null
          email_soporte: string | null
          id: number
          mantenimiento: boolean | null
          promotions_images: Json | null
          redirect_landing_url: string | null
          register_link: string | null
          registro_requiere_aprobacion: boolean
          signup_mode: string
          updated_at: string | null
          yape_info: Json | null
        }
        ComputedFields: never
        Insert: {
          banner_images_urls?: Json | null
          binance_info?: Json | null
          comision?: number | null
          comision_publicacion_producto?: number
          conversion?: number | null
          email_soporte?: string | null
          id?: number
          mantenimiento?: boolean | null
          promotions_images?: Json | null
          redirect_landing_url?: string | null
          register_link?: string | null
          registro_requiere_aprobacion?: boolean
          signup_mode?: string
          updated_at?: string | null
          yape_info?: Json | null
        }
        Update: {
          banner_images_urls?: Json | null
          binance_info?: Json | null
          comision?: number | null
          comision_publicacion_producto?: number
          conversion?: number | null
          email_soporte?: string | null
          id?: number
          mantenimiento?: boolean | null
          promotions_images?: Json | null
          redirect_landing_url?: string | null
          register_link?: string | null
          registro_requiere_aprobacion?: boolean
          signup_mode?: string
          updated_at?: string | null
          yape_info?: Json | null
        }
        Relationships: []
      }
      configuracion_proveedores: {
        Row: {
          costo_publicacion_30d: number
          costo_renovacion_30d: number
          created_at: string
          duracion_predeterminada_dias: number
          updated_at: string
          usuario_id: string
        }
        ComputedFields: never
        Insert: {
          costo_publicacion_30d?: number
          costo_renovacion_30d?: number
          created_at?: string
          duracion_predeterminada_dias?: number
          updated_at?: string
          usuario_id: string
        }
        Update: {
          costo_publicacion_30d?: number
          costo_renovacion_30d?: number
          created_at?: string
          duracion_predeterminada_dias?: number
          updated_at?: string
          usuario_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "configuracion_proveedores_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: true
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
        ]
      }
      contabilidad_archivo: {
        Row: {
          dias_antiguedad: number
          ejecutado_at: string
          ejecutado_por: string | null
          filas_recargas: number
          filas_retiros: number
          id: number
          periodo_desde: string | null
          periodo_hasta: string
          recargas_aprobadas: number
          recargas_por_estado: NonNullable<Json>
          recargas_total: number
          retiros_aprobados: number
          retiros_por_estado: NonNullable<Json>
          retiros_total: number
        }
        ComputedFields: never
        Insert: {
          dias_antiguedad: number
          ejecutado_at?: string
          ejecutado_por?: string | null
          filas_recargas?: number
          filas_retiros?: number
          id?: never
          periodo_desde?: string | null
          periodo_hasta: string
          recargas_aprobadas?: number
          recargas_por_estado?: NonNullable<Json>
          recargas_total?: number
          retiros_aprobados?: number
          retiros_por_estado?: NonNullable<Json>
          retiros_total?: number
        }
        Update: {
          dias_antiguedad?: number
          ejecutado_at?: string
          ejecutado_por?: string | null
          filas_recargas?: number
          filas_retiros?: number
          id?: never
          periodo_desde?: string | null
          periodo_hasta?: string
          recargas_aprobadas?: number
          recargas_por_estado?: NonNullable<Json>
          recargas_total?: number
          retiros_aprobados?: number
          retiros_por_estado?: NonNullable<Json>
          retiros_total?: number
        }
        Relationships: []
      }
      imap_configs: {
        Row: {
          created_at: string | null
          created_by: string
          email: string
          host: string
          id: string
          password_vault_id: string
          plataforma: string
          port: number
          proveedor_correo: string | null
          ssl: boolean
          stock_producto_id: number
          updated_at: string | null
          usuario: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          created_by: string
          email: string
          host: string
          id?: string
          password_vault_id: string
          plataforma?: string
          port?: number
          proveedor_correo?: string | null
          ssl?: boolean
          stock_producto_id: number
          updated_at?: string | null
          usuario: string
        }
        Update: {
          created_at?: string | null
          created_by?: string
          email?: string
          host?: string
          id?: string
          password_vault_id?: string
          plataforma?: string
          port?: number
          proveedor_correo?: string | null
          ssl?: boolean
          stock_producto_id?: number
          updated_at?: string | null
          usuario?: string
        }
        Relationships: [
          {
            foreignKeyName: "imap_configs_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "imap_configs_plataforma_fkey"
            columns: ["plataforma"]
            isOneToOne: false
            referencedRelation: "plataformas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "imap_configs_stock_producto_id_fkey"
            columns: ["stock_producto_id"]
            isOneToOne: true
            referencedRelation: "stock_productos"
            referencedColumns: ["id"]
          },
        ]
      }
      movimientos_billetera: {
        Row: {
          created_at: string
          descripcion: string | null
          direccion: string
          estado: string | null
          id: number
          metadata: NonNullable<Json>
          monto: number
          origen_key: string | null
          referencia_id: number | null
          subtipo: string | null
          tipo: string
          usuario_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          descripcion?: string | null
          direccion: string
          estado?: string | null
          id?: never
          metadata?: NonNullable<Json>
          monto: number
          origen_key?: string | null
          referencia_id?: number | null
          subtipo?: string | null
          tipo: string
          usuario_id: string
        }
        Update: {
          created_at?: string
          descripcion?: string | null
          direccion?: string
          estado?: string | null
          id?: never
          metadata?: NonNullable<Json>
          monto?: number
          origen_key?: string | null
          referencia_id?: number | null
          subtipo?: string | null
          tipo?: string
          usuario_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "movimientos_billetera_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
        ]
      }
      plataformas: {
        Row: {
          activo: boolean
          created_at: string
          id: string
          keywords: string[]
          label: string
          link_hosts: string[]
        }
        ComputedFields: never
        Insert: {
          activo?: boolean
          created_at?: string
          id: string
          keywords?: string[]
          label: string
          link_hosts?: string[]
        }
        Update: {
          activo?: boolean
          created_at?: string
          id?: string
          keywords?: string[]
          label?: string
          link_hosts?: string[]
        }
        Relationships: []
      }
      productos: {
        Row: {
          categoria_id: string
          condiciones: string | null
          created_at: string | null
          descripcion: string | null
          descripcion_completa: string | null
          deshabilitar_boton_comprar: boolean | null
          disponibilidad: Database["public"]["Enums"]["disponibilidad"]
          duracion_cartel_dias: number
          estado: Database["public"]["Enums"]["estado_publicacion_producto"]
          fecha_expiracion: string | null
          id: number
          imagen_url: string | null
          informacion: string | null
          muestra_disponibilidad_stock: boolean | null
          nombre: string
          nuevo: boolean
          precio_publico: number
          precio_renovacion: number
          precio_vendedor: number
          proveedor_id: string | null
          renovable: boolean
          revisado_id: string | null
          solicitud: string | null
          stock_de_productos: Json | null
          tiempo_uso: number
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          categoria_id: string
          condiciones?: string | null
          created_at?: string | null
          descripcion?: string | null
          descripcion_completa?: string | null
          deshabilitar_boton_comprar?: boolean | null
          disponibilidad?: Database["public"]["Enums"]["disponibilidad"]
          duracion_cartel_dias?: number
          estado?: Database["public"]["Enums"]["estado_publicacion_producto"]
          fecha_expiracion?: string | null
          id?: number
          imagen_url?: string | null
          informacion?: string | null
          muestra_disponibilidad_stock?: boolean | null
          nombre: string
          nuevo?: boolean
          precio_publico: number
          precio_renovacion: number
          precio_vendedor: number
          proveedor_id?: string | null
          renovable?: boolean
          revisado_id?: string | null
          solicitud?: string | null
          stock_de_productos?: Json | null
          tiempo_uso: number
          updated_at?: string | null
        }
        Update: {
          categoria_id?: string
          condiciones?: string | null
          created_at?: string | null
          descripcion?: string | null
          descripcion_completa?: string | null
          deshabilitar_boton_comprar?: boolean | null
          disponibilidad?: Database["public"]["Enums"]["disponibilidad"]
          duracion_cartel_dias?: number
          estado?: Database["public"]["Enums"]["estado_publicacion_producto"]
          fecha_expiracion?: string | null
          id?: number
          imagen_url?: string | null
          informacion?: string | null
          muestra_disponibilidad_stock?: boolean | null
          nombre?: string
          nuevo?: boolean
          precio_publico?: number
          precio_renovacion?: number
          precio_vendedor?: number
          proveedor_id?: string | null
          renovable?: boolean
          revisado_id?: string | null
          solicitud?: string | null
          stock_de_productos?: Json | null
          tiempo_uso?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "productos_nueva_categoria_id_fkey"
            columns: ["categoria_id"]
            isOneToOne: false
            referencedRelation: "categorias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "productos_nueva_proveedor_id_fkey"
            columns: ["proveedor_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "productos_revisado_id_fkey"
            columns: ["revisado_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
        ]
      }
      recargas: {
        Row: {
          created_at: string
          estado: Database["public"]["Enums"]["recarga_estado"] | null
          id: number
          monto: number
          revisado_id: string | null
          updated_at: string | null
          usuario_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          estado?: Database["public"]["Enums"]["recarga_estado"] | null
          id?: number
          monto: number
          revisado_id?: string | null
          updated_at?: string | null
          usuario_id?: string | null
        }
        Update: {
          created_at?: string
          estado?: Database["public"]["Enums"]["recarga_estado"] | null
          id?: number
          monto?: number
          revisado_id?: string | null
          updated_at?: string | null
          usuario_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "recargas_revisado_id_fkey"
            columns: ["revisado_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recargas2_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
        ]
      }
      reglas_correo: {
        Row: {
          accion: string
          activo: boolean
          created_at: string
          id: number
          orden: number
          patron: string
          plataforma_id: string
          proveedor_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          accion: string
          activo?: boolean
          created_at?: string
          id?: never
          orden?: number
          patron: string
          plataforma_id: string
          proveedor_id: string
          updated_at?: string
        }
        Update: {
          accion?: string
          activo?: boolean
          created_at?: string
          id?: never
          orden?: number
          patron?: string
          plataforma_id?: string
          proveedor_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "reglas_correo_plataforma_id_fkey"
            columns: ["plataforma_id"]
            isOneToOne: false
            referencedRelation: "plataformas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reglas_correo_proveedor_id_fkey"
            columns: ["proveedor_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
        ]
      }
      retiros: {
        Row: {
          created_at: string
          estado: Database["public"]["Enums"]["recarga_estado"]
          id: number
          monto: number
          revisado_id: string | null
          updated_at: string | null
          usuario_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          estado?: Database["public"]["Enums"]["recarga_estado"]
          id?: number
          monto: number
          revisado_id?: string | null
          updated_at?: string | null
          usuario_id?: string | null
        }
        Update: {
          created_at?: string
          estado?: Database["public"]["Enums"]["recarga_estado"]
          id?: number
          monto?: number
          revisado_id?: string | null
          updated_at?: string | null
          usuario_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "retiros_nueva_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "retiros_revisado_id_fkey"
            columns: ["revisado_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_productos: {
        Row: {
          clave: string | null
          created_at: string
          email: string | null
          estado: Database["public"]["Enums"]["estado"]
          id: number
          perfil: string | null
          pin: string | null
          producto_id: number | null
          proveedor_id: string
          publicado: boolean | null
          soporte_stock_producto: Database["public"]["Enums"]["soporte_stock_producto"]
          tipo: Database["public"]["Enums"]["tipo"]
          url: string | null
        }
        ComputedFields: never
        Insert: {
          clave?: string | null
          created_at?: string
          email?: string | null
          estado?: Database["public"]["Enums"]["estado"]
          id?: number
          perfil?: string | null
          pin?: string | null
          producto_id?: number | null
          proveedor_id: string
          publicado?: boolean | null
          soporte_stock_producto?: Database["public"]["Enums"]["soporte_stock_producto"]
          tipo?: Database["public"]["Enums"]["tipo"]
          url?: string | null
        }
        Update: {
          clave?: string | null
          created_at?: string
          email?: string | null
          estado?: Database["public"]["Enums"]["estado"]
          id?: number
          perfil?: string | null
          pin?: string | null
          producto_id?: number | null
          proveedor_id?: string
          publicado?: boolean | null
          soporte_stock_producto?: Database["public"]["Enums"]["soporte_stock_producto"]
          tipo?: Database["public"]["Enums"]["tipo"]
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "stock_productos_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "productos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_productos_proveedor_id_fkey"
            columns: ["proveedor_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
        ]
      }
      usuarios: {
        Row: {
          apellidos: string
          billetera_id: string | null
          codigo_referido: string | null
          created_at: string | null
          email: string
          estado_habilitado: boolean | null
          id: string
          ip_registro: string | null
          nombres: string
          password: string
          referido_id: string | null
          rol: string
          telefono: string | null
          updated_at: string | null
          usuario: string
        }
        ComputedFields: never
        Insert: {
          apellidos: string
          billetera_id?: string | null
          codigo_referido?: string | null
          created_at?: string | null
          email?: string
          estado_habilitado?: boolean | null
          id?: string
          ip_registro?: string | null
          nombres: string
          password?: string
          referido_id?: string | null
          rol?: string
          telefono?: string | null
          updated_at?: string | null
          usuario?: string
        }
        Update: {
          apellidos?: string
          billetera_id?: string | null
          codigo_referido?: string | null
          created_at?: string | null
          email?: string
          estado_habilitado?: boolean | null
          id?: string
          ip_registro?: string | null
          nombres?: string
          password?: string
          referido_id?: string | null
          rol?: string
          telefono?: string | null
          updated_at?: string | null
          usuario?: string
        }
        Relationships: [
          {
            foreignKeyName: "usuarios_billetera_id_fkey"
            columns: ["billetera_id"]
            isOneToOne: false
            referencedRelation: "billeteras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "usuarios_referido_id_fkey"
            columns: ["referido_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      _get_movimientos_billetera_core: {
        Args: {
          p_estado?: string
          p_fecha_desde?: string
          p_fecha_hasta?: string
          p_page?: number
          p_page_size?: number
          p_subtipo?: string
          p_tipo?: string
          p_usuario_id: string
        }
        Returns: Json
      }
      apply_image_url_updates: { Args: { p_updates: Json }; Returns: number }
      costo_cartel_proveedor: {
        Args: { p_dias: number; p_proveedor_id: string; p_tipo: string }
        Returns: number
      }
      delete_imap_config: { Args: { p_compra_id: number }; Returns: undefined }
      delete_user_smart: { Args: { p_user_id: string }; Returns: Json }
      despublicar_productos_vencidos: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      get_balance_contable: { Args: Record<PropertyKey, never>; Returns: Json }
      get_compras_admin: {
        Args: {
          p_estado?: string
          p_page?: number
          p_page_size?: number
          p_search?: string
        }
        Returns: Json
      }
      get_compras_vendedor: {
        Args: {
          p_estado?: string
          p_page?: number
          p_page_size?: number
          p_search?: string
          p_vendedor_id: string
        }
        Returns: Json
      }
      get_imap_estado_pedidos: {
        Args: { p_compra_ids: number[]; p_proveedor_id: string }
        Returns: {
          compra_id: number
          imap_configurado: boolean
          imap_enabled: boolean
          imap_host: string
          imap_port: number
          imap_ssl: boolean
          imap_usuario: string
          plataforma: string
          stock_producto_id: number
        }[]
      }
      get_movimientos_billetera: {
        Args: {
          p_estado?: string
          p_fecha_desde?: string
          p_fecha_hasta?: string
          p_page?: number
          p_page_size?: number
          p_subtipo?: string
          p_tipo?: string
          p_usuario_id: string
        }
        Returns: Json
      }
      get_movimientos_billetera_admin: {
        Args: {
          p_admin_id?: string
          p_estado?: string
          p_fecha_desde?: string
          p_fecha_hasta?: string
          p_page?: number
          p_page_size?: number
          p_subtipo?: string
          p_tipo?: string
          p_usuario_id: string
        }
        Returns: Json
      }
      get_pedidos_proveedor: {
        Args: {
          p_estados?: string[]
          p_fecha_desde?: string
          p_fecha_hasta?: string
          p_page?: number
          p_page_size?: number
          p_producto_id?: number
          p_proveedor_id?: string
          p_search?: string
          p_sort_by?: string
          p_sort_dir?: string
        }
        Returns: {
          created_at: string
          cuenta_clave: string
          cuenta_email: string
          cuenta_id: number
          cuenta_perfil: string
          cuenta_pin: string
          cuenta_url: string
          dias_restantes: number
          estado: string
          estado_calculado: string
          fecha_expiracion: string
          fecha_inicio: string
          id: number
          monto_reembolso: number
          nombre_cliente: string
          precio: number
          producto_id: number
          producto_nombre: string
          producto_precio_publico: number
          producto_precio_renovacion: number
          producto_tiempo_uso: number
          proveedor_id: string
          renovado: boolean
          soporte_asunto: string
          soporte_mensaje: string
          soporte_respuesta: string
          soporte_stock_producto: string
          stock_producto_id: number
          telefono_cliente: string
          total_count: number
          vendedor_apellidos: string
          vendedor_id: string
          vendedor_nombres: string
          vendedor_telefono: string
          vendedor_usuario: string
        }[]
      }
      get_productos_publicados_por_categoria: {
        Args: { p_categoria_id?: string }
        Returns: {
          categoria_id: string
          condiciones: string
          created_at: string
          descripcion: string
          descripcion_completa: string
          deshabilitar_boton_comprar: boolean
          disponibilidad: Database["public"]["Enums"]["disponibilidad"]
          estado: Database["public"]["Enums"]["estado_publicacion_producto"]
          fecha_expiracion: string
          id: number
          imagen_url: string
          informacion: string
          muestra_disponibilidad_stock: boolean
          nombre: string
          nuevo: boolean
          precio_publico: number
          precio_renovacion: number
          precio_vendedor: number
          proveedor_id: string
          renovable: boolean
          revisado_id: string
          solicitud: string
          stock_de_productos: Json
          stock_disponible_count: number
          tiempo_uso: number
          updated_at: string
        }[]
      }
      get_recargas_admin: {
        Args: {
          p_estado?: string
          p_page?: number
          p_page_size?: number
          p_search?: string
        }
        Returns: Json
      }
      get_retiros_admin: {
        Args: {
          p_estado?: string
          p_page?: number
          p_page_size?: number
          p_search?: string
        }
        Returns: Json
      }
      get_stock_proveedor: {
        Args: {
          p_estado?: string
          p_page?: number
          p_page_size?: number
          p_proveedor_id?: string
          p_publicado?: boolean
          p_search?: string
          p_soporte?: string
          p_sort_by?: string
          p_sort_dir?: string
          p_tipo?: string
        }
        Returns: Json
      }
      get_users_admin: {
        Args: {
          p_page?: number
          p_page_size?: number
          p_roles?: string[]
          p_search?: string
          p_sort_by?: string
          p_sort_dir?: string
        }
        Returns: Json
      }
      guardar_reglas_correo: {
        Args: {
          p_plataforma: string
          p_reglas: Json
          p_stock_producto_id: number
          p_usuario_id: string
        }
        Returns: number
      }
      imap_vault_create_secret: { Args: { p_secret: string }; Returns: string }
      imap_vault_delete_secret: { Args: { p_id: string }; Returns: undefined }
      imap_vault_read_secret: { Args: { p_id: string }; Returns: string }
      increment_billetera_saldo: {
        Args: { amount: number; billetera_id: string }
        Returns: {
          created_at: string
          id: string
          saldo: number
          updated_at: string
          usuario_id: string
        }[]
      }
      jsonb_array_replace: {
        Args: { p_array: Json; p_new: string; p_old: string }
        Returns: Json
      }
      marcar_cuenta_actualizada_revisada: {
        Args: { p_compra_id: number }
        Returns: undefined
      }
      obtener_resumen_categorias: {
        Args: Record<PropertyKey, never>
        Returns: {
          categoria_id: string
          categoria_nombre: string
          imagen_url: string
          total_categorias: number
          total_productos: number
        }[]
      }
      purgar_recargas_retiros: { Args: { p_dias?: number }; Returns: Json }
      registrar_compra: {
        Args: {
          p_idempotency_key: string
          p_nombre_cliente: string
          p_producto_id: number
          p_stock_producto_id?: number
          p_telefono_cliente: string
          p_vendedor_id: string
        }
        Returns: {
          created_at: string
          cuenta_actualizada: boolean
          estado: Database["public"]["Enums"]["compra_estado"] | null
          fecha_expiracion: string | null
          fecha_inicio: string | null
          id: number
          idempotency_key: string | null
          imap_enabled: boolean
          mensaje_notificacion: string | null
          monto_reembolso: number | null
          nombre_cliente: string | null
          precio: number | null
          producto_id: number | null
          proveedor_id: string | null
          renovado: boolean
          revisado_id: string | null
          soporte_asunto: string | null
          soporte_mensaje: string | null
          soporte_respuesta: string | null
          stock_producto_id: number
          telefono_cliente: string | null
          updated_at: string | null
          vendedor_id: string | null
        }
        SetofOptions: {
          from: "*"
          to: "compras"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      reglas_correo_reemplazar: {
        Args: { p_plataforma: string; p_proveedor: string; p_reglas: Json }
        Returns: number
      }
      set_compras_imap_enabled: {
        Args: {
          p_compra_id: number
          p_enabled: boolean
          p_proveedor_id: string
        }
        Returns: boolean
      }
      sincronizar_duracion_cartel_proveedor: {
        Args: { p_usuario_id: string }
        Returns: undefined
      }
      verificar_imap_solicitud: {
        Args: { p_caller_id: string; p_compra_id: number }
        Returns: Json
      }
    }
    Enums: {
      compra_estado:
        | "resuelto"
        | "soporte"
        | "vencido"
        | "pedido"
        | "entregado"
        | "reembolsado"
        | "renovado"
      disponibilidad: "en_stock" | "a_pedido" | "activacion"
      estado: "disponible" | "vendido"
      estado_publicacion_producto:
        | "borrador"
        | "publicado"
        | "pendiente"
        | "oculto"
      recarga_estado: "aprobado" | "rechazado" | "pendiente"
      rol: "admin" | "seller" | "provider" | "registrado"
      roles: "admin" | "provider" | "seller" | "registrado"
      soporte_stock_producto: "vencido" | "soporte" | "activo"
      tipo: "cuenta" | "perfiles" | "combo"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
      compra_estado: [
        "resuelto",
        "soporte",
        "vencido",
        "pedido",
        "entregado",
        "reembolsado",
        "renovado",
      ],
      disponibilidad: ["en_stock", "a_pedido", "activacion"],
      estado: ["disponible", "vendido"],
      estado_publicacion_producto: [
        "borrador",
        "publicado",
        "pendiente",
        "oculto",
      ],
      recarga_estado: ["aprobado", "rechazado", "pendiente"],
      rol: ["admin", "seller", "provider", "registrado"],
      roles: ["admin", "provider", "seller", "registrado"],
      soporte_stock_producto: ["vencido", "soporte", "activo"],
      tipo: ["cuenta", "perfiles", "combo"],
    },
  },
} as const
