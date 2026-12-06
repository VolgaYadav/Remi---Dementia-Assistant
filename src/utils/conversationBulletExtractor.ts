import { SpeechTranscriptTurn, ConversationBulletPoint, ConversationBulletCategory } from '../types';

export function convertTranscriptsToBulletPoints(
  transcripts: SpeechTranscriptTurn[]
): ConversationBulletPoint[] {
  const bulletPoints: ConversationBulletPoint[] = [];

  transcripts.forEach((turn) => {
    const text = turn.text;
    const lower = text.toLowerCase();
    const speakerName = turn.speaker.replace(/\s*\(.*?\)\s*/g, '').trim();

    // 1. Check for Action Items / Caregiver Follow-ups
    if (
      lower.includes('could we have') ||
      lower.includes('tomorrow') ||
      lower.includes('next sunday') ||
      lower.includes('saturday') ||
      lower.includes('want to help me') ||
      lower.includes('need') ||
      lower.includes('bake') ||
      lower.includes('pick flowers')
    ) {
      let bullet = '';
      let suggestedReminder = undefined;

      if (lower.includes('cinnamon oatmeal') || lower.includes('breakfast tomorrow')) {
        bullet = 'Prepare warm cinnamon oatmeal with milk for tomorrow morning’s breakfast.';
        suggestedReminder = {
          title: 'Prepare Warm Cinnamon Oatmeal with Milk',
          category: 'Food' as const,
          time: '08:30 AM',
          instructions: 'Serve with warm milk and a light sprinkle of cinnamon as requested.',
        };
      } else if (lower.includes('flower') || lower.includes('saturday') || lower.includes('lucas')) {
        bullet = 'Plan Saturday afternoon garden flower-picking session with grandson Lucas.';
        suggestedReminder = {
          title: 'Garden Flower Picking with Lucas',
          category: 'Activity' as const,
          time: '02:00 PM',
          instructions: 'Lucas visiting to help pick front porch flowers and make fresh bouquets.',
        };
      } else if (lower.includes('cookie') || lower.includes('bake')) {
        bullet = 'Schedule baking cinnamon cookies with Lucas when he visits on Sunday.';
        suggestedReminder = {
          title: 'Bake Cinnamon Cookies with Lucas',
          category: 'Activity' as const,
          time: '03:30 PM',
          instructions: 'Make sugar glaze for cinnamon cookies in the kitchen together.',
        };
      } else {
        bullet = `Follow up on request: "${text.length > 80 ? text.slice(0, 80) + '...' : text}"`;
      }

      bulletPoints.push({
        id: `bp-act-${turn.id}`,
        category: 'Action Item',
        bulletText: bullet,
        speaker: speakerName,
        timestamp: turn.timestamp,
        sourceTranscriptId: turn.id,
        verbatimQuote: text,
        urgency: 'high',
        tags: ['Care Action', 'Scheduled Need'],
        isCompleted: false,
        suggestedReminder,
      });
    }

    // 2. Check for Health & Nutrition
    if (
      lower.includes('soup') ||
      lower.includes('oatmeal') ||
      lower.includes('breakfast') ||
      lower.includes('dinner') ||
      lower.includes('lunch') ||
      lower.includes('appetite') ||
      lower.includes('tea') ||
      lower.includes('medicine') ||
      lower.includes('pain') ||
      lower.includes('tired') ||
      lower.includes('sleep')
    ) {
      let bullet = '';
      if (lower.includes('tomato soup was wonderful')) {
        bullet = 'Patient displayed strong appetite and enjoyed the freshly prepared tomato soup for lunch.';
      } else if (lower.includes('cinnamon oatmeal')) {
        bullet = 'Dietary preference logged: Enjoys cinnamon oatmeal paired with warm milk.';
      } else if (lower.includes('tea') || lower.includes('chamomile')) {
        bullet = 'Comfort beverage: Enjoys calming chamomile or herbal tea in the late afternoon.';
      } else {
        bullet = `Nutrition / Health observation: ${text.length > 90 ? text.slice(0, 90) + '...' : text}`;
      }

      bulletPoints.push({
        id: `bp-nut-${turn.id}`,
        category: 'Health & Nutrition',
        bulletText: bullet,
        speaker: speakerName,
        timestamp: turn.timestamp,
        sourceTranscriptId: turn.id,
        verbatimQuote: text,
        urgency: 'medium',
        tags: ['Nutrition', 'Meal Satisfaction'],
      });
    }

    // 3. Check for Preference & Comfort
    if (
      lower.includes('lavender') ||
      lower.includes('sachet') ||
      lower.includes('pillow') ||
      lower.includes('smelled so sweet') ||
      lower.includes('music') ||
      lower.includes('piano') ||
      lower.includes('rose')
    ) {
      let bullet = '';
      if (lower.includes('pillow') || lower.includes('sachet') || lower.includes('lavender')) {
        bullet = 'Sensory comfort aid: Lavender sachets on pillow create calming bedtime aromatherapy.';
      } else if (lower.includes('piano') || lower.includes('music')) {
        bullet = 'Auditory preference: Calming classical piano melodies elicit positive engagement.';
      } else if (lower.includes('rose')) {
        bullet = 'Visual & tactile preference: Loves fresh cut garden roses placed on the breakfast table.';
      } else {
        bullet = `Sensory comfort preference noted: "${text}"`;
      }

      bulletPoints.push({
        id: `bp-pref-${turn.id}`,
        category: 'Preference & Comfort',
        bulletText: bullet,
        speaker: speakerName,
        timestamp: turn.timestamp,
        sourceTranscriptId: turn.id,
        verbatimQuote: text,
        urgency: 'low',
        tags: ['Comfort', 'Sensory Well-being'],
      });
    }

    // 4. Check for Family & Memory Recall
    if (
      lower.includes('thomas') ||
      lower.includes('portland') ||
      lower.includes('planted') ||
      lower.includes('lucas') ||
      lower.includes('seashell') ||
      lower.includes('coast') ||
      lower.includes('album') ||
      lower.includes('years ago') ||
      lower.includes('old house')
    ) {
      let bullet = '';
      if (lower.includes('thomas') && lower.includes('portland')) {
        bullet = 'Reminiscence recall: Recalled planting garden bushes with late husband Thomas at their Portland residence.';
      } else if (lower.includes('seashell') || lower.includes('coast')) {
        bullet = 'Family connection: Joyfully recognized the pink-ridged seashell shared by family from the Oregon coast.';
      } else if (lower.includes('lucas')) {
        bullet = 'Intergenerational bonding: Engaged warmly with grandson Lucas about upcoming weekend visits.';
      } else {
        bullet = `Long-term autobiographical memory recalled: "${text}"`;
      }

      bulletPoints.push({
        id: `bp-mem-${turn.id}`,
        category: 'Family & Memory Recall',
        bulletText: bullet,
        speaker: speakerName,
        timestamp: turn.timestamp,
        sourceTranscriptId: turn.id,
        verbatimQuote: text,
        urgency: 'low',
        tags: ['Reminiscence', 'Family Bonds'],
      });
    }

    // 5. Check for Emotional Well-Being & Clarity
    if (
      turn.detectedEmotions &&
      turn.detectedEmotions.length > 0 &&
      (turn.detectedEmotions.includes('Content') ||
        turn.detectedEmotions.includes('Delighted') ||
        turn.detectedEmotions.includes('Clear Recall') ||
        turn.detectedEmotions.includes('Reflective') ||
        turn.detectedEmotions.includes('Excited'))
    ) {
      const topEmotion = turn.detectedEmotions.join(', ');
      bulletPoints.push({
        id: `bp-emo-${turn.id}`,
        category: 'Emotional Well-Being',
        bulletText: `Mood & cognitive engagement state assessed as "${topEmotion}" during conversation.`,
        speaker: speakerName,
        timestamp: turn.timestamp,
        sourceTranscriptId: turn.id,
        verbatimQuote: text,
        urgency: 'low',
        tags: ['Cognitive State', 'Positive Affect'],
      });
    }
  });

  // Ensure default bullets if transcripts are sparse
  if (bulletPoints.length === 0 && transcripts.length > 0) {
    transcripts.forEach((t) => {
      bulletPoints.push({
        id: `bp-gen-${t.id}`,
        category: 'Safety & Routine',
        bulletText: `Conversation noted: "${t.text}"`,
        speaker: t.speaker,
        timestamp: t.timestamp,
        sourceTranscriptId: t.id,
        verbatimQuote: t.text,
        urgency: 'low',
        tags: ['General Observation'],
      });
    });
  }

  return bulletPoints;
}

export function generateBulletSummaryMarkdown(
  bulletPoints: ConversationBulletPoint[],
  patientName: string = 'Eleanor Vance'
): string {
  const dateStr = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  let md = `# 24/7 Conversation Digest & Bullet Summary\n`;
  md += `**Patient:** ${patientName} | **Generated:** ${dateStr}\n\n`;
  md += `---\n\n`;

  const categories: ConversationBulletCategory[] = [
    'Action Item',
    'Health & Nutrition',
    'Preference & Comfort',
    'Family & Memory Recall',
    'Emotional Well-Being',
    'Safety & Routine',
  ];

  categories.forEach((cat) => {
    const items = bulletPoints.filter((b) => b.category === cat);
    if (items.length > 0) {
      md += `### ${cat} (${items.length})\n`;
      items.forEach((item) => {
        md += `• ${item.bulletText} *[${item.timestamp} - ${item.speaker}]*\n`;
        if (item.verbatimQuote) {
          md += `  > Quote: "${item.verbatimQuote}"\n`;
        }
      });
      md += `\n`;
    }
  });

  return md;
}
