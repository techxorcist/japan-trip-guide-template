const sectionLabels = {
  behavioral: 'Behavioral',
  practical: 'Practical',
  regional: 'Regional',
  insight: 'Local Insight',
  general: 'General Discussion',
};

export function formatShareContext(dateKey, sectionKey, briefingData, existingEntries) {
  const lines = [];

  lines.push('# Briefing Thread Context');
  lines.push(`**Date:** ${dateKey}`);
  if (briefingData?.title) {
    lines.push(`**Briefing:** ${briefingData.title}`);
  }
  lines.push(`**Section:** ${sectionLabels[sectionKey] || sectionKey}`);
  lines.push('');

  // Include original briefing content for context
  if (briefingData) {
    if (sectionKey === 'insight' && briefingData.insight) {
      lines.push('## Original Briefing');
      lines.push(briefingData.insight);
      lines.push('');
    } else if (sectionKey === 'general') {
      // For general threads, include all sections
      for (const [key, label] of Object.entries(sectionLabels)) {
        if (key === 'general') continue;
        const content = key === 'insight' ? briefingData.insight : briefingData[key];
        if (!content) continue;
        lines.push(`### ${label}`);
        if (Array.isArray(content)) {
          content.forEach(item => lines.push(`- ${item}`));
        } else {
          lines.push(content);
        }
        lines.push('');
      }
    } else if (Array.isArray(briefingData[sectionKey])) {
      lines.push('## Original Briefing');
      briefingData[sectionKey].forEach(item => lines.push(`- ${item}`));
      lines.push('');
    }
  }

  // Include existing thread history
  if (existingEntries?.length) {
    lines.push('## Thread History');
    for (const entry of existingEntries) {
      const date = entry.timestamp
        ? new Date(entry.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
        : '';
      lines.push(`**${entry.author}**${date ? ` (${date})` : ''}:`);
      lines.push(entry.content);
      lines.push('');
    }
  }

  lines.push('---');
  lines.push('*Continue the discussion. When done, generate a Thread Artifact and save it to `threads/inbox/` in the repo.*');

  return lines.join('\n') + '\n\n';
}
