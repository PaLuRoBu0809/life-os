-- E8 · Tablas que PowerSync baja a los teléfonos (ADR 0017).
-- Cada tabla sincronizada nueva se agrega en su migración: alter publication powersync add table.
-- El rol con el que se conecta PowerSync tiene contraseña y no va aquí: docs/integraciones.md.

create publication powersync for table
  public.perfil,
  public.area_config,
  public.config_avisos,
  public.dia,
  public.bloque,
  public.aviso;
