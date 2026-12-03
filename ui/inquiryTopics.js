// Stable category/topic identities used by routes and stored notes. No view dependencies.
export const EXPLORE_LEGACY={
 "01|走っている間のきつさ": {"id":"running-effort","main":"A1","default":false},
 "01|距離・時間・ペース": {
  "id": "distance-time-pace",
  "main": "A1",
  "default": true
 },
 "01|自分が感じた疲れ": {
  "id": "felt-fatigue",
  "main": "B1",
  "default": true
 },
 "01|過去の走りとの比較": {
  "id": "saved-comparison",
  "main": "A2",
  "default": true
 },
 "01|気付きと次の確認": {
  "id": "voluntary-reflection",
  "main": "D2",
  "default": true
 },
 "02|姿勢と走る動作": {
  "id": "body-posture",
  "main": "B2",
  "default": false
 },
 "02|足・膝・股関節": {
  "id": "body-movement",
  "main": "B2",
  "default": true
 },
 "02|体幹と腕の動き": {
  "id": "body-upper",
  "main": "B2",
  "default": false
 },
 "02|12部位の参考値の見方": {
  "id": "reference-reading",
  "main": "A3",
  "default": true
 },
 "03|上り坂・下り坂": {
  "id": "slope-running",
  "main": "C1",
  "default": true
 },
 "03|路面": {
  "id": "course-surface",
  "main": "C1",
  "default": false
 },
 "03|気温・天候": {
  "id": "course-weather",
  "main": "C2",
  "default": true
 },
 "03|屋外・室内": {
  "id": "course-location",
  "main": "C2",
  "default": false
 },
 "04|疲れの感じ方": {
  "id": "fatigue-reading",
  "main": "B1",
  "default": false
 },
 "04|筋肉痛・違和感": {
  "id": "recovery-discomfort",
  "main": "B3",
  "default": true
 },
 "04|休養と回復": {
  "id": "recovery-rest",
  "main": "C4",
  "default": true
 },
 "04|疲れを考える視点": {
  "id": "recovery-context",
  "main": "B1",
  "default": false
 },
 "05|食事・水分": {
  "id": "life-food",
  "main": "C3",
  "default": false
 },
 "05|日々のコンディション": {
  "id": "life-daily",
  "main": "C3",
  "default": true
 },
 "05|睡眠": {
  "id": "sleep-recovery",
  "main": "C3",
  "default": false
 },
 "06|ウォームアップ": {
  "id": "practice-warmup",
  "main": "C4",
  "default": false
 },
 "06|走行中の対応": {
  "id": "practice-during",
  "main": "C4",
  "default": false
 },
 "06|クールダウン・ストレッチ": {
  "id": "practice-after",
  "main": "C4",
  "default": false
 },
 "06|無理をしない判断": {
  "id": "practice-boundaries",
  "main": "C4",
  "default": false
 },
 "07|走る目的": {
  "id": "goal-meaning",
  "main": "D1",
  "default": true
 },
 "07|目標との付き合い方": {
  "id": "goal-choices",
  "main": "D1",
  "default": false
 },
 "07|楽しみ方": {
  "id": "goal-enjoyment",
  "main": "D1",
  "default": false
 },
 "07|自分に合う記録の使い方": {
  "id": "personal-record-use",
  "main": "D2",
  "default": false
 }
};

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
const archivedTitles=Object.freeze({
  "fatigue-reading": [
    "疲れの感じ方",
    "Understanding fatigue"
  ],
  "personal-record-use": [
    "自分に合う記録の使い方",
    "Using records in my own way"
  ],
  "body-upper": [
    "体幹と腕の動き",
    "Torso and arm movement"
  ],
  "life-daily": [
    "日々のコンディション",
    "Daily condition"
  ],
  "practice-warmup": [
    "ウォームアップ",
    "Preparing to run"
  ],
  "practice-after": [
    "クールダウン・ストレッチ",
    "After the run"
  ],
  "goal-choices": [
    "目標との付き合い方",
    "Working with goals"
  ],
  "goal-enjoyment": [
    "楽しみ方",
    "Enjoying running"
  ]
});
export const currentTopicId=id=>typeof id==='string'&&Object.hasOwn(integratedTopics,id)?integratedTopics[id]:id;
export const archivedTopicTitle=(id,lang)=>Object.hasOwn(archivedTitles,id)?archivedTitles[id][lang]:null;
