import { BookOpen, Brain, Dumbbell, GraduationCap, Heart, HeartPulse, Rocket, Wallet, type LucideIcon } from 'lucide-react';
import type { ColorDeArea, IconoDeArea } from '../domain/area.ts';

export const ICONO: Readonly<Record<IconoDeArea, { readonly Icono: LucideIcon; readonly nombre: string }>> = {
  SALUD: { Icono: HeartPulse, nombre: 'Salud' },
  FUERZA: { Icono: Dumbbell, nombre: 'Fuerza' },
  LECTURA: { Icono: BookOpen, nombre: 'Lectura' },
  MENTE: { Icono: Brain, nombre: 'Mente' },
  PROYECTO: { Icono: Rocket, nombre: 'Proyecto' },
  ESTUDIO: { Icono: GraduationCap, nombre: 'Estudio' },
  DINERO: { Icono: Wallet, nombre: 'Dinero' },
  CORAZON: { Icono: Heart, nombre: 'Corazón' },
};

// Tonos con contraste suficiente para un ícono blanco encima (ADR 0009).
export const COLOR: Readonly<Record<ColorDeArea, { readonly hex: string; readonly nombre: string }>> = {
  VERDE: { hex: '#11804f', nombre: 'Verde' },
  AZUL: { hex: '#2563eb', nombre: 'Azul' },
  NARANJA: { hex: '#c2410c', nombre: 'Naranja' },
  MORADO: { hex: '#7c3aed', nombre: 'Morado' },
  ROSA: { hex: '#be185d', nombre: 'Rosa' },
  AMARILLO: { hex: '#a16207', nombre: 'Amarillo' },
};
