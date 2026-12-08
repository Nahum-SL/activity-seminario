import { apiClient } from '@/shared/lib/api-client';
// TYPES
import type { ElectionInput } from '../schemas/election.schema';
import type { Election, ElectionAction } from '../types';

/**
 * Obtiene las elecciones disponibles
 * @param signal 
 * @returns 
 */
export const getElections = (signal?: AbortSignal) =>
  apiClient<Election[]>('/elections', { signal });

/**
 * Guarda una nueva eleccion o actualiza una existente
 * @param param
 * @returns
 */
export const saveElection = ({ id, input }: { id?: number; input: ElectionInput }) =>
  apiClient<Election>(id ? `/elections/${id}` : '/elections', {
    method: id ? 'PUT' : 'POST',
    body: input,
  });

  /**
   * Cambia el estado de la eleccion, ya sea publicandola o cancelandola (`publish` o `cancel`)
   * @param param
   * @returns 
   */
export const runElectionAction = ({ id, action }: { id: number; action: ElectionAction }) =>
  apiClient<Election>(`/elections/${id}/${action}`, { method: 'POST' });

/**
 * La pagina necesita saber la informacion de la eleccion para mostrarla, por eso se hace un getElection
 * @param id 
 * @param signal 
 * @returns 
 */
export const getElection = (id: number, signal?: AbortSignal) =>
  apiClient<Election>(`/elections/${id}`, { signal });