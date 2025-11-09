import { z } from 'zod';

// Common validation schemas
export const idSchema = z.string().cuid();
export const emailSchema = z.string().email();
export const passwordSchema = z.string().min(6, 'Password must be at least 6 characters');

// Pagination schema
export const paginationSchema = z.object({
  page: z.string().transform(Number).pipe(z.number().min(1)).default('1'),
  limit: z.string().transform(Number).pipe(z.number().min(1).max(100)).default('10'),
});

// Date range schema
export const dateRangeSchema = z.object({
  dateFrom: z.string().datetime().optional(),
  dateTo: z.string().datetime().optional(),
});

// File upload validation
export const imageFileSchema = z.object({
  mimetype: z.string().regex(/^image\/(jpeg|png|gif|webp)$/, 'Only image files are allowed'),
  size: z.number().max(2 * 1024 * 1024, 'File size must be less than 2MB'),
});

// User schemas
export const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: emailSchema,
  password: passwordSchema,
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Password is required'),
});

export const updateProfileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').optional(),
  email: emailSchema.optional(),
  password: passwordSchema.optional(),
});

// Animal schemas
export const createAnimalSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  breedId: idSchema,
  sex: z.enum(['male', 'female']),
  birthDate: z.string().datetime().optional(),
  father: z.string().optional(),
  mother: z.string().optional(),
  progeny: z.string().optional(),
});

export const updateAnimalSchema = createAnimalSchema.partial();

export const animalFiltersSchema = z.object({
  breedId: idSchema.optional(),
  sex: z.enum(['male', 'female']).optional(),
  search: z.string().optional(),
});

// Treatment schemas
export const createTreatmentSchema = z.object({
  animalId: idSchema,
  treatmentTypeId: idSchema,
  date: z.string().datetime(),
  notes: z.string().optional(),
});

// Schema específico para tratamentos aplicados a todos os animais
export const createTreatmentAllAnimalsSchema = z.object({
  treatmentTypeId: idSchema,
  date: z.string().datetime(),
  notes: z.string().optional(),
});

export const updateTreatmentSchema = createTreatmentSchema.partial().omit({ animalId: true });

export const treatmentFiltersSchema = z.object({
  animalId: idSchema.optional(),
  treatmentTypeId: idSchema.optional(),
}).merge(dateRangeSchema);

// Reproduction schemas
export const createReproductionSchema = z.object({
  animalId: idSchema,
  reproductionTypeId: idSchema,
  date: z.string().datetime(),
  stallion: z.string().optional(),
  mare: z.string().optional(),
  expectedDate: z.string().datetime().optional(),
  actualDate: z.string().datetime().optional(),
  notes: z.string().optional(),
});

export const updateReproductionSchema = createReproductionSchema.partial().omit({ animalId: true });

export const reproductionFiltersSchema = z.object({
  animalId: idSchema.optional(),
  reproductionTypeId: idSchema.optional(),
}).merge(dateRangeSchema);

// Award schemas
export const createAwardSchema = z.object({
  animalId: idSchema,
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  date: z.string().datetime(),
  position: z.string().optional(),
  location: z.string().optional(),
});

export const updateAwardSchema = createAwardSchema.partial().omit({ animalId: true });

export const awardFiltersSchema = z.object({
  animalId: idSchema.optional(),
}).merge(dateRangeSchema);

// Finance schemas
export const createFinanceEntrySchema = z.object({
  type: z.enum(['income', 'expense']),
  amount: z.number().positive('Amount must be positive'),
  description: z.string().min(1, 'Description is required'),
  date: z.string().datetime(),
});

export const updateFinanceEntrySchema = createFinanceEntrySchema.partial();

export const financeFiltersSchema = z.object({
  type: z.enum(['income', 'expense']).optional(),
}).merge(dateRangeSchema);

// Device token schema
export const deviceTokenSchema = z.object({
  token: z.string().min(1, 'Token is required'),
});
