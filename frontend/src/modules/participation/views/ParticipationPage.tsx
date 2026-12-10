// REACT
import { useState } from 'react';
// COMPONENTS
import { DniLookupForm } from '../components/DniLookupForm';
import { ParticipationResult } from '../components/ParticipationResult';
// TYPES
import type { ParticipationReport } from '../types';

export function ParticipationPage() {
  const [report, setReport] = useState<ParticipationReport | null>(null);

  return (
    <section className="space-y-4">
      <h1 className="text-xl font-semibold">Consulta de participación</h1>
      <p className="text-sm text-slate-600">
        Ingresa un DNI para ver en qué elecciones votó el empleado y por quién.
      </p>
      <DniLookupForm onResult={setReport} />
      {report && <ParticipationResult report={report} />}
    </section>
  );
}