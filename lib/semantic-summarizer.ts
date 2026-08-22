import { MainIdea, SummaryLength, SummaryResult } from "./types";

// Common English stopwords
const STOP_WORDS = new Set([
  "a", "about", "above", "after", "again", "against", "all", "am", "an", "and",
  "any", "are", "aren't", "as", "at", "be", "because", "been", "before", "being",
  "below", "between", "both", "but", "by", "can't", "cannot", "could", "couldn't",
  "did", "didn't", "do", "does", "doesn't", "doing", "don't", "down", "during",
  "each", "few", "for", "from", "further", "had", "hadn't", "has", "hasn't",
  "have", "haven't", "having", "he", "he'd", "he'll", "he's", "her", "here",
  "here's", "hers", "herself", "him", "himself", "his", "how", "how's", "i",
  "i'd", "i'll", "i'm", "i've", "if", "in", "into", "is", "isn't", "it", "it's",
  "its", "itself", "let's", "me", "more", "most", "mustn't", "my", "myself",
  "no", "nor", "not", "of", "off", "on", "once", "only", "or", "other", "ought",
  "our", "ours", "ourselves", "out", "over", "own", "same", "shan't", "she",
  "she'd", "she'll", "she's", "should", "shouldn't", "so", "some", "such",
  "than", "that", "that's", "the", "their", "theirs", "them", "themselves",
  "then", "there", "there's", "these", "they", "they'd", "they'll", "they're",
  "they've", "this", "those", "through", "to", "too", "under", "until", "up",
  "very", "was", "wasn't", "we", "we'd", "we'll", "we're", "we've", "were",
  "weren't", "what", "what's", "when", "when's", "where", "where's", "which",
  "while", "who", "who's", "whom", "why", "why's", "with", "won't", "would",
  "wouldn't", "you", "you'd", "you'll", "you're", "you've", "your", "yours",
  "yourself", "yourselves", "also", "just", "like", "even", "often", "use",
  "used", "using", "first", "second", "well", "one", "two", "three"
]);

function cleanWord(w: string): string {
  return w.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function tokenizeSentences(text: string): string[] {
  // Normalize linebreaks and whitespace
  const normalized = text
    .replace(/\r\n/g, "\n")
    .replace(/\t/g, " ")
    .replace(/\n{3,}/g, "\n\n");

  // Split by sentence boundaries (periods, question marks, exclamation marks followed by space or newline)
  const rawSentences = normalized.split(/(?<=[.?!])\s+(?=[A-Z0-9"'])/);

  return rawSentences
    .map((s) => s.trim().replace(/\s+/g, " "))
    .filter((s) => {
      if (s.length < 20) return false;
      const words = s.split(/\s+/);
      // Filter out short bullet markers or noise
      return words.length >= 5 && words.length <= 100;
    });
}

function calculateWordFrequencies(sentences: string[]): Map<string, number> {
  const freqs = new Map<string, number>();
  for (const sentence of sentences) {
    const words = sentence.split(/\s+/);
    for (const raw of words) {
      const w = cleanWord(raw);
      if (w.length > 2 && !STOP_WORDS.has(w)) {
        freqs.set(w, (freqs.get(w) || 0) + 1);
      }
    }
  }
  return freqs;
}

interface ScoredSentence {
  text: string;
  originalIndex: number;
  score: number;
  wordCount: number;
  keywords: string[];
}

export function generateSemanticSummary(
  text: string,
  length: SummaryLength = "medium"
): SummaryResult {
  const originalWords = text.trim().split(/\s+/).filter(Boolean);
  const originalWordCount = originalWords.length;
  const sentences = tokenizeSentences(text);

  if (sentences.length === 0) {
    return {
      summary: text.slice(0, 300) || "No extractable text found in document.",
      keyPoints: ["No significant text content detected in document."],
      mainIdeas: [
        {
          title: "General Overview",
          description: "The document contains minimal or unformatted text content.",
          category: "Overview",
        },
      ],
      length,
      engine: "semantic-nlp",
      originalWordCount,
      summaryWordCount: 0,
      compressionRatio: 0,
      readingTimeMinutes: 1,
      generatedAt: new Date().toISOString(),
    };
  }

  const wordFreqs = calculateWordFrequencies(sentences);
  const maxFreq = Math.max(...Array.from(wordFreqs.values()), 1);

  // Score sentences using TF-IDF, Position, Length and Keyword centrality
  const scoredSentences: ScoredSentence[] = sentences.map((sent, index) => {
    const words = sent.split(/\s+/);
    const validWords = words
      .map(cleanWord)
      .filter((w) => w.length > 2 && !STOP_WORDS.has(w));

    // Frequency score
    let freqScore = 0;
    const sentKeywords: string[] = [];
    for (const w of validWords) {
      const count = wordFreqs.get(w) || 0;
      freqScore += count / maxFreq;
      if (count > 1 && !sentKeywords.includes(w)) {
        sentKeywords.push(w);
      }
    }
    const avgWordScore = validWords.length > 0 ? freqScore / validWords.length : 0;

    // Position weighting (Lead sentences and conclusion sentences get a boost)
    let positionScore = 1.0;
    const relativePos = index / sentences.length;
    if (index === 0) positionScore = 1.6;
    else if (index < 3) positionScore = 1.35;
    else if (relativePos > 0.85) positionScore = 1.25;

    // Length penalty for too short or overly verbose sentences
    let lengthMultiplier = 1.0;
    if (words.length < 8) lengthMultiplier = 0.7;
    else if (words.length > 45) lengthMultiplier = 0.85;

    const totalScore = avgWordScore * positionScore * lengthMultiplier;

    return {
      text: sent,
      originalIndex: index,
      score: totalScore,
      wordCount: words.length,
      keywords: sentKeywords,
    };
  });

  // Determine target sentence counts based on requested summary length
  let targetSummarySentences: number;
  let targetKeyPoints: number;
  let targetMainIdeas: number;

  switch (length) {
    case "short":
      targetSummarySentences = Math.min(3, Math.max(2, Math.floor(sentences.length * 0.15)));
      targetKeyPoints = Math.min(4, Math.max(3, Math.floor(sentences.length * 0.2)));
      targetMainIdeas = 3;
      break;
    case "long":
      targetSummarySentences = Math.min(10, Math.max(6, Math.floor(sentences.length * 0.45)));
      targetKeyPoints = Math.min(8, Math.max(5, Math.floor(sentences.length * 0.35)));
      targetMainIdeas = 5;
      break;
    case "medium":
    default:
      targetSummarySentences = Math.min(6, Math.max(3, Math.floor(sentences.length * 0.25)));
      targetKeyPoints = Math.min(6, Math.max(4, Math.floor(sentences.length * 0.25)));
      targetMainIdeas = 4;
      break;
  }

  // Sort by score descending to find top sentences
  const sortedByScore = [...scoredSentences].sort((a, b) => b.score - a.score);

  // Pick top sentences while avoiding excessive overlap
  const selectedForSummary: ScoredSentence[] = [];
  for (const s of sortedByScore) {
    if (selectedForSummary.length >= targetSummarySentences) break;

    // Check similarity with already picked sentences
    const isRedundant = selectedForSummary.some((existing) => {
      const sharedWords = s.keywords.filter((kw) => existing.keywords.includes(kw));
      return sharedWords.length >= 4 && Math.abs(s.originalIndex - existing.originalIndex) <= 1;
    });

    if (!isRedundant) {
      selectedForSummary.push(s);
    }
  }

  // Reorder summary sentences chronologically for narrative flow
  selectedForSummary.sort((a, b) => a.originalIndex - b.originalIndex);

  // Group into readable paragraphs (2-3 sentences per paragraph)
  const paragraphChunks: string[] = [];
  let currentChunk: string[] = [];

  selectedForSummary.forEach((item, idx) => {
    currentChunk.push(item.text);
    if (currentChunk.length >= 2 || idx === selectedForSummary.length - 1) {
      paragraphChunks.push(currentChunk.join(" "));
      currentChunk = [];
    }
  });

  const formattedSummary = paragraphChunks.join("\n\n");

  // Extract Key Points
  const keyPointCandidates = [...scoredSentences]
    .filter((s) => s.wordCount >= 8 && s.wordCount <= 35)
    .sort((a, b) => b.score - a.score);

  const keyPoints: string[] = [];
  for (const item of keyPointCandidates) {
    if (keyPoints.length >= targetKeyPoints) break;
    // Clean lead-in artifacts
    let cleanPoint = item.text.replace(/^(however|furthermore|moreover|in addition|also|therefore|thus),?\s*/i, "");
    cleanPoint = cleanPoint.charAt(0).toUpperCase() + cleanPoint.slice(1);
    if (!keyPoints.some((p) => p.slice(0, 30) === cleanPoint.slice(0, 30))) {
      keyPoints.push(cleanPoint);
    }
  }

  // Extract Main Ideas by clustering top keywords
  const topKeywords = Array.from(wordFreqs.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 15)
    .map(([w]) => w);

  const mainIdeas: MainIdea[] = [];
  const usedKeywords = new Set<string>();

  for (const kw of topKeywords) {
    if (mainIdeas.length >= targetMainIdeas) break;
    if (usedKeywords.has(kw)) continue;

    // Find best sentence discussing this keyword
    const matchingSentence = scoredSentences.find(
      (s) => s.keywords.includes(kw) && s.wordCount >= 10
    );

    if (matchingSentence) {
      usedKeywords.add(kw);
      const title = kw.charAt(0).toUpperCase() + kw.slice(1);
      
      // Category derivation
      let category = "Core Theme";
      if (mainIdeas.length === 0) category = "Primary Focus";
      else if (mainIdeas.length === 1) category = "Key Mechanism";
      else if (mainIdeas.length === 2) category = "Key Outcome";
      else category = "Strategic Factor";

      mainIdeas.push({
        title: `${title} & Context`,
        description: matchingSentence.text,
        category,
      });
    }
  }

  // Fallback main ideas if text is too sparse
  if (mainIdeas.length === 0) {
    mainIdeas.push({
      title: "Core Subject Matter",
      description: sentences[0] || "Overview of primary document contents.",
      category: "Primary Focus",
    });
  }

  const summaryWords = formattedSummary.trim().split(/\s+/).filter(Boolean);
  const summaryWordCount = summaryWords.length;
  const compressionRatio =
    originalWordCount > 0
      ? Math.round(((originalWordCount - summaryWordCount) / originalWordCount) * 100)
      : 0;

  const readingTimeMinutes = Math.max(1, Math.ceil(summaryWordCount / 200));

  return {
    summary: formattedSummary,
    keyPoints: keyPoints.length > 0 ? keyPoints : [sentences[0]],
    mainIdeas,
    length,
    engine: "semantic-nlp",
    originalWordCount,
    summaryWordCount,
    compressionRatio: Math.max(0, compressionRatio),
    readingTimeMinutes,
    generatedAt: new Date().toISOString(),
  };
}
