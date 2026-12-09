// Preserve the existing read-only topic equivalence used by evidence views.
const integratedTopics=Object.freeze({
  "fatigue-reading": "felt-fatigue",
  "personal-record-use": "voluntary-reflection",
  "body-upper": "body-posture",
  "life-daily": "recovery-context",
  "practice-warmup": "practice-during",
  "practice-after": "practice-during",
  "goal-choices": "goal-meaning",
  "goal-enjoyment": "goal-meaning"
});
export const currentTopicId=id=>typeof id==='string'&&Object.hasOwn(integratedTopics,id)?integratedTopics[id]:id;
