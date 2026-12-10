import { z } from 'zod';
// UTIL
import { formatDni } from '../../shared/utils/formatDni.js';

/**
 * Validate
 */
export const lookupSchema = z.strictObject({
  dni: formatDni,
});