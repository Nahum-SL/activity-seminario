import { z } from "zod";


// Common validation rules
const requiredName = z
  .string()
  .trim()
  .min(1, "Campo obligatorio")
  .max(120, "Máximo 120 caracteres");

// z.object strips unknown keys such as `id`, which the strict API schema would reject.
export const employeeSchema = z.object({
  dni: z.string().regex(/^\d{8}$/, "El DNI debe tener 8 dígitos"),
  firstName: requiredName,
  lastName: requiredName,
  gender: z.enum(["M", "F"], "Selecciona el género"),
  birthDate: z.iso
    .date("Fecha inválida")
    .refine(
      (value) =>
        value >= "1900-01-01" && value < new Date().toLocaleDateString("sv-SE"),
      "Fecha fuera de rango",
    ),
  contractType: z.enum(
    ["DIRECT", "THIRD_PARTY"],
    "Selecciona el tipo de contrato",
  ),
});

// Types needed for the form and API. 
// The API schema is stricter than the form schema, 
// so we use `z.input` and `z.output` to get the correct types.
export type EmployeeInput = z.input<typeof employeeSchema>;
export type EmployeeValues = z.output<typeof employeeSchema>;