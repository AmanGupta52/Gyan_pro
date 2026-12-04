import { z } from 'zod';

const optionSchema = z.object({
  id: z.string().min(1),
  text: z.string().min(1),
});

const TYPED_TYPES = ['text_answer', 'fill_blank'];

const baseQuestionSchema = z.object({
  text: z.string().min(3, 'Question text must be at least 3 characters'),
  type: z.enum(['single_choice', 'multiple_correct', 'true_false', 'image_question', 'text_answer', 'fill_blank']),
  // Typed-answer questions have no options; the type-specific rule is enforced in the refinement below
  options: z.array(optionSchema).default([]),
  // For typed-answer questions this is the list of accepted answers
  correctAnswers: z.array(z.string().trim().min(1).max(200)).min(1, 'At least one correct answer must be provided').max(20),
  explanation: z.string().optional(),
  subjectId: z.string().min(1, 'Subject is required'),
  difficulty: z.enum(['easy', 'medium', 'hard', 'expert']),
  educationLevel: z.string().min(1, 'Education level category is required'),
  points: z.number().int().positive().optional(),
  timeLimit: z.number().int().min(5).max(300).optional(),
  image: z.string().optional(),
  status: z.enum(['draft', 'published']).optional(),
  tags: z.array(z.string()).optional(),
});

export const createQuestionSchema = baseQuestionSchema.superRefine((q, ctx) => {
  if (TYPED_TYPES.includes(q.type)) {
    if (q.options.length > 0) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['options'], message: 'Typed-answer questions do not use options' });
    }
    if (q.type === 'fill_blank' && !q.text.includes('____')) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['text'], message: 'Write the blank as ____ in the question text' });
    }
  } else if (q.options.length < 2) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['options'], message: 'At least 2 options are required' });
  }
});

export const updateQuestionSchema = baseQuestionSchema.partial();
