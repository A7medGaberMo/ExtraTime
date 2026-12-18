import { internalMutation } from '../_generated/server';
import { v } from 'convex/values';
import questionsData from '../../data/bank/questions.json';

type BankOption = { id: string; text: { en: string; ar: string } };

function stripTimeAnchorEn(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/^as of december 2026,\s*/i, '');
}

function stripTimeAnchorAr(text: string): string {
  return text.trim().replace(/^حتى ديسمبر 2026،\s*/, '');
}

function sameOptions(a: BankOption[], b: BankOption[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (
      a[i].id !== b[i].id ||
      a[i].text.en !== b[i].text.en ||
      a[i].text.ar !== b[i].text.ar
    ) {
      return false;
    }
  }
  return true;
}

function isSameBankDoc(
  existingDoc: {
    question: { en: string; ar: string };
    options: BankOption[];
    correctId: string;
    type: 'mcq' | 'tf';
    category?: string;
    difficulty: 'easy' | 'medium' | 'hard';
    isActive: boolean;
  },
  nextDoc: {
    question: { en: string; ar: string };
    options: BankOption[];
    correctId: string;
    type: 'mcq' | 'tf';
    category?: string;
    difficulty: 'easy' | 'medium' | 'hard';
    isActive: boolean;
  }
): boolean {
  return (
    existingDoc.question.en === nextDoc.question.en &&
    existingDoc.question.ar === nextDoc.question.ar &&
    existingDoc.correctId === nextDoc.correctId &&
    existingDoc.type === nextDoc.type &&
    (existingDoc.category ?? undefined) === (nextDoc.category ?? undefined) &&
    existingDoc.difficulty === nextDoc.difficulty &&
    existingDoc.isActive === nextDoc.isActive &&
    sameOptions(existingDoc.options, nextDoc.options)
  );
}

export const seedBankQuestions = internalMutation({
  args: {
    dryRun: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const dryRun = args.dryRun ?? false;
    const existing = await ctx.db.query('bankQuestions').collect();
    const matchedIds = new Set<string>();

    const byExactEn = new Map<string, (typeof existing)[number]>();
    const byAnchorFreeEn = new Map<string, (typeof existing)[number]>();
    const byAnchorFreeAr = new Map<string, (typeof existing)[number]>();

    for (const doc of existing) {
      const enKey = doc.question.en.trim().toLowerCase();
      if (!byExactEn.has(enKey)) byExactEn.set(enKey, doc);
      const baseEn = stripTimeAnchorEn(doc.question.en);
      if (!byAnchorFreeEn.has(baseEn)) byAnchorFreeEn.set(baseEn, doc);
      const baseAr = stripTimeAnchorAr(doc.question.ar);
      if (!byAnchorFreeAr.has(baseAr)) byAnchorFreeAr.set(baseAr, doc);
    }

    let inserted = 0;
    let updated = 0;
    let skippedUnchanged = 0;

    for (const q of questionsData) {
      const exactKey = q.question.en.trim().toLowerCase();
      const baseEnKey = stripTimeAnchorEn(q.question.en);
      const baseArKey = stripTimeAnchorAr(q.question.ar);

      let existingDoc = byExactEn.get(exactKey);
      if (!existingDoc || matchedIds.has(existingDoc._id)) {
        const candidateEn = byAnchorFreeEn.get(baseEnKey);
        if (candidateEn && !matchedIds.has(candidateEn._id)) {
          existingDoc = candidateEn;
        } else {
          const candidateAr = byAnchorFreeAr.get(baseArKey);
          existingDoc = candidateAr && !matchedIds.has(candidateAr._id) ? candidateAr : undefined;
        }
      }

      const doc = {
        question: q.question,
        options: q.options as BankOption[],
        correctId: q.correctId,
        type: q.type as 'mcq' | 'tf',
        category: q.category,
        difficulty: q.difficulty as 'easy' | 'medium' | 'hard',
        isActive: true,
        randomKey: existingDoc?.randomKey ?? Math.random(),
      };

      if (existingDoc) {
        matchedIds.add(existingDoc._id);
        if (isSameBankDoc(existingDoc, doc)) {
          skippedUnchanged++;
        } else {
          if (!dryRun) {
            await ctx.db.patch(existingDoc._id, doc);
          }
          updated++;
        }
      } else {
        if (!dryRun) {
          await ctx.db.insert('bankQuestions', doc);
        }
        inserted++;
      }
    }

    // Clean up existing DB records not matched by any surviving/new question
    let deleted = 0;
    for (const dbQ of existing) {
      if (!matchedIds.has(dbQ._id)) {
        if (!dryRun) {
          await ctx.db.delete(dbQ._id);
        }
        deleted++;
      }
    }

    return {
      dryRun,
      total: questionsData.length,
      reads: existing.length,
      writes: updated + inserted + deleted,
      skippedUnchanged,
      updated,
      inserted,
      deleted,
    };
  },
});

/**
 * Seeds ONLY NEW bank questions without updating or deleting existing records.
 */
export const seedNewBankQuestionsOnly = internalMutation({
  args: {
    questions: v.optional(
      v.array(
        v.object({
          question: v.object({ en: v.string(), ar: v.string() }),
          options: v.array(
            v.object({
              id: v.string(),
              text: v.object({ en: v.string(), ar: v.string() }),
            })
          ),
          correctId: v.string(),
          type: v.union(v.literal('mcq'), v.literal('tf')),
          category: v.optional(v.string()),
          difficulty: v.union(v.literal('easy'), v.literal('medium'), v.literal('hard')),
          isActive: v.optional(v.boolean()),
        })
      )
    ),
  },
  handler: async (ctx, args) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const listToSeed = args.questions ?? (questionsData as any[]);
    const existing = await ctx.db.query('bankQuestions').collect();
    const existingSet = new Set(existing.map((q) => q.question.en.trim().toLowerCase()));

    let inserted = 0;
    let skipped = 0;

    for (const q of listToSeed) {
      const key = q.question.en.trim().toLowerCase();
      if (existingSet.has(key)) {
        skipped++;
        continue;
      }

      const doc = {
        question: q.question,
        options: q.options as { id: string; text: { en: string; ar: string } }[],
        correctId: q.correctId,
        type: q.type as 'mcq' | 'tf',
        category: q.category,
        difficulty: q.difficulty as 'easy' | 'medium' | 'hard',
        isActive: q.isActive ?? true,
        randomKey: Math.random(),
      };

      await ctx.db.insert('bankQuestions', doc);
      existingSet.add(key);
      inserted++;
    }

    // Explicitly guarantee no deletions of existing database records
    return { totalReceived: listToSeed.length, inserted, skipped };
  },
});


export const clearBankQuestions = internalMutation({
  args: {},
  handler: async (ctx) => {
    const all = await ctx.db.query('bankQuestions').collect();
    for (const q of all) {
      await ctx.db.delete(q._id);
    }
    return { deleted: all.length };
  },
});
