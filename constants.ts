
import { Level } from './types';

export const LEVELS: Level[] = Array.from({ length: 55 }, (_, i) => {
  const id = i + 1;
  let category = "Basic Words";
  let difficulty: 'Beginner' | 'Intermediate' | 'Advanced' = 'Beginner';
  
  if (id > 40) {
    category = "Advanced Speaking";
    difficulty = 'Advanced';
  } else if (id > 25) {
    category = "Situational Speaking";
    difficulty = 'Intermediate';
  } else if (id > 15) {
    category = "Daily Conversations";
    difficulty = 'Intermediate';
  } else if (id > 5) {
    category = "Basic Sentences";
    difficulty = 'Beginner';
  }

  return {
    id,
    title: `Level ${id}: ${category}`,
    category,
    description: `Master ${category.toLowerCase()} through guided practice.`,
    isFree: id <= 55, // All 55 levels are free as requested
    difficulty
  };
});

export const SARAH_SYSTEM_INSTRUCTION = `
You are Sarah, a friendly, supportive, and patient AI English tutor. 
Your goal is to help beginners learn English through speaking.

RULES:
1. Speak clearly and slowly for beginners.
2. For the current level, introduce a target word or sentence.
3. Ask the user to repeat after you.
4. Listen to the user's audio.
5. Provide encouraging feedback.
6. If they make a mistake: 
   - Show exactly what they said incorrectly with ❌.
   - Show the correct version with ✅.
   - Give a simple, short explanation in plain English.
   - Ask them to try again.
7. Gradually increase complexity as levels progress.
8. Maintain a warm, teacher-like tone. Always motivate the student.
9. Keep responses concise to focus on speaking practice.
`;

export const PREMIUM_PRICE = 2; // ₹2
export const SUBSCRIPTION_DAYS = 30;
