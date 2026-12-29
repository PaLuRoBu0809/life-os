// scripts/powersync-local.mjs — servicio de PowerSync junto al Supabase local (ADR 0017). Necesita Docker.
// Uso: node scripts/powersync-local.mjs iniciar | parar
// PROYECTO_SUPABASE (por defecto life-os) y PUERTO_POWERSYNC (por defecto 55480) apuntan a otra instancia.
import { execFileSync } from 'node:child_process';
import path from 'node:path';

const IMAGEN = 'journeyapps/powersync-service:1.32.4';
const proyecto = process.env.PROYECTO_SUPABASE ?? 'life-os';
const puerto = process.env.PUERTO_POWERSYNC ?? '55480';
const contenedor = `powersync_${proyecto}`;
const base = `supabase_db_${proyecto}`;
const direccion = `http://127.0.0.1:${puerto}`;
const CLAVE = 'solo-para-local';

const docker = (...args) => execFileSync('docker', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const sql = (bd, texto) => docker('exec', base, 'psql', '-v', 'ON_ERROR_STOP=1', '-U', 'postgres', '-d', bd, '-tAc', texto).trim();

function parar() {
  try {
    docker('rm', '-f', contenedor);
  } catch {
    // No estaba encendido.
  }
}

async function iniciar() {
  parar();
  sql('postgres', `do $$ begin
    if not exists (select from pg_roles where rolname = 'powersync_role') then
      create role powersync_role with replication bypassrls login;
    end if;
  end $$;
  alter role powersync_role password '${CLAVE}';
  grant select on all tables in schema public to powersync_role;`);
  // Lo que guarda el servicio se puede rehacer: se empieza limpio para no arrastrar una base anterior.
  sql('postgres', `select pg_drop_replication_slot(slot_name) from pg_replication_slots where slot_name like 'powersync%' and not active`);
  sql('postgres', 'drop database if exists powersync_almacen with (force)');
  sql('postgres', 'create database powersync_almacen');
  sql('postgres', 'grant all on database powersync_almacen to powersync_role');
  sql('powersync_almacen', 'grant all on schema public to powersync_role');

  const uri = (bd) => `postgresql://powersync_role:${CLAVE}@${base}:5432/${bd}`;
  docker(
    'run', '-d', '--name', contenedor, '--network', `supabase_network_${proyecto}`, '-p', `127.0.0.1:${puerto}:8080`,
    '-v', `${path.resolve(import.meta.dirname, '../supabase/powersync')}:/config:ro`,
    '-e', 'POWERSYNC_CONFIG_PATH=/config/service.yaml',
    '-e', `PS_ORIGEN=${uri('postgres')}`,
    '-e', `PS_ALMACEN=${uri('powersync_almacen')}`,
    '-e', `PS_LLAVES=http://supabase_kong_${proyecto}:8000/auth/v1/.well-known/jwks.json`,
    IMAGEN, 'start', '-r', 'unified',
  );
  for (let intento = 0; intento < 60; intento++) {
    if (docker('logs', contenedor).includes('Activated new replication stream')) return console.log(direccion);
    if (docker('inspect', '-f', '{{.State.Running}}', contenedor).trim() !== 'true') break;
    await new Promise((seguir) => setTimeout(seguir, 1000));
  }
  console.error(docker('logs', '--tail', '40', contenedor));
  throw new Error('PowerSync no arrancó.');
}

const orden = process.argv[2];
if (orden === 'iniciar') await iniciar();
else if (orden === 'parar') parar();
else {
  console.error('Uso: node scripts/powersync-local.mjs iniciar | parar');
  process.exit(1);
}
