// TYPES
import type { ElectionPhase } from '../types';

// Mapping of election phases to their corresponding labels and CSS classes for styling
export const PHASES: Record<ElectionPhase, { label: string; className: string }> = {
  DRAFT: { label: 'Borrador', className: 'bg-slate-200 text-slate-700' },
  SCHEDULED: { label: 'Programada', className: 'bg-blue-100 text-blue-800' },
  OPEN: { label: 'Abierta', className: 'bg-green-100 text-green-800' },
  CLOSED: { label: 'Cerrada', className: 'bg-amber-100 text-amber-800' },
  CANCELLED: { label: 'Anulada', className: 'bg-red-100 text-red-800' },
};