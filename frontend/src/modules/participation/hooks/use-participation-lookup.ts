import { useMutation } from '@tanstack/react-query';
// API
import { lookupParticipation } from '../api/participation.api';

// A mutation keeps who-voted-for-whom out of the shared query cache.
export const useParticipationLookup = () => useMutation({ mutationFn: lookupParticipation });