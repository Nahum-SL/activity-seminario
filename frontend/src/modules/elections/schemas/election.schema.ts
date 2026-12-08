import { z } from 'zod';

// Helper function to create a text schema with required validation and max length
const text = (max: number) =>
  z.string().trim().min(1, 'Campo obligatorio').max(max, `Máximo ${max} caracteres`);

// Common validation rules
const date = z.iso.date('Fecha inválida');
const time = z.iso.time({ precision: -1, error: 'Hora inválida' }); // HH:mm

// Helper function to get the current date and time in Lima timezone 
// formatted as 'sv-SE' (YYYY-MM-DD HH:mm)
const limaNow = () =>
  new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'America/Lima',
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date());

// Election schema with validation rules
export const electionSchema = z
  .object({
    title: text(150),
    objective: text(2000),
    votingDate: date,
    startTime: time,
    endTime: time,
    periodStart: date,
    periodEnd: date,
  })
  .refine((v) => v.endTime > v.startTime, {
    path: ['endTime'],
    message: 'Debe ser posterior a la hora de inicio',
  })
  .refine((v) => `${v.votingDate} ${v.endTime}` > limaNow(), {
    path: ['votingDate'],
    message: 'La votación no puede estar en el pasado',
  })
  .refine((v) => v.periodEnd >= v.periodStart, {
    path: ['periodEnd'],
    message: 'No puede ser anterior al inicio del periodo',
  });

// Types needed for the form and API.
export type ElectionInput = z.input<typeof electionSchema>;
export type ElectionValues = z.output<typeof electionSchema>;