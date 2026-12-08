import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merges class names using clsx and tailwind-merge.
 * @param inputs 
 * @returns 
 */
export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));
