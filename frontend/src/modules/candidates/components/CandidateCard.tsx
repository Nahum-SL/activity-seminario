// ATOMIC COMPONENT
import { Button } from '@/shared/components/ui/Button';
// TYPES
import type { Candidate } from '../types';

// Props for the CandidateCard component, including candidate data and action handlers.
interface CandidateCardProps {
  candidate: Candidate;
  editable: boolean;
  onEdit: () => void;
  onDelete: () => void;
}

export function CandidateCard({ candidate, editable, onEdit, onDelete }: CandidateCardProps) {
  return (
    <article className="space-y-2 rounded-lg border border-slate-200 bg-white p-4">
      <h2 className="font-semibold">{candidate.name}</h2>
      <p className="text-sm italic text-slate-600">“{candidate.slogan}”</p>
      <ul className="list-disc space-y-1 pl-5 text-sm">
        {candidate.proposals.map((proposal, index) => (
          <li key={index}>{proposal}</li>
        ))}
      </ul>
      {editable && (
        <div className="flex gap-2 pt-2">
          <Button variant="secondary" onClick={onEdit}>
            Editar
          </Button>
          <Button variant="danger" onClick={onDelete}>
            Eliminar
          </Button>
        </div>
      )}
    </article>
  );
}