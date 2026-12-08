// ATOMIC COMPONENTS
import { Button } from '@/shared/components/ui/Button';
// TYPES
import type { Candidate } from '@/modules/candidates';

export function CandidateChoice({
  candidate,
  onSelect,
}: {
  candidate: Candidate;
  onSelect: () => void;
}) {
  return (
    <article className="flex flex-col justify-between gap-3 rounded-lg border border-slate-200 bg-white p-4">
      <div className="space-y-2">
        <h2 className="font-semibold">{candidate.name}</h2>
        <p className="text-sm italic text-slate-600">“{candidate.slogan}”</p>
        <ul className="list-disc space-y-1 pl-5 text-sm">
          {candidate.proposals.map((proposal, index) => (
            <li key={index}>{proposal}</li>
          ))}
        </ul>
      </div>
      <Button onClick={onSelect}>Votar por este candidato</Button>
    </article>
  );
}