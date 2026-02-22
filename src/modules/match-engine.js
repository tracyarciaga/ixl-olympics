import { samplePrograms } from "../data/programs.js";

const BUDGET_LABEL = {
  low: "Under $4k",
  mid: "$4k-$6k",
  high: "$6k+",
};

const DURATION_LABEL = {
  short: "2-4 weeks",
  medium: "1-2 months",
  long: "Semester",
};

const STYLE_LABEL = {
  cohort: "Cohort-focused",
  independent: "Independent",
  hybrid: "Hybrid",
};

const CAREER_LABEL = {
  ai: "AI & Technology",
  health: "Healthcare",
  sustainability: "Sustainability",
  language: "Language Learning",
  culture: "Cultural Immersion",
};

function scoreField(match, weight) {
  return match ? weight : 0;
}

function confidenceLabel(score) {
  if (score >= 88) return "High confidence";
  if (score >= 74) return "Medium confidence";
  return "Low confidence";
}

function choiceRole(index) {
  if (index === 0) return "Top match for you";
  if (index === 1) return "Best for Career Boost";
  if (index === 2) return "Best for Cultural Immersion";
  return "Best Value";
}

function buildReasons(program, profile, breakdown) {
  const reasons = [];

  if (breakdown.careerMatch) {
    reasons.push(`Matches your goal in ${CAREER_LABEL[profile.career] || "career growth"}.`);
  }
  if (breakdown.budgetMatch) {
    reasons.push(`Fits your budget preference (${BUDGET_LABEL[profile.budget]}).`);
  }
  if (breakdown.durationMatch) {
    reasons.push(`Aligns with your timeline (${DURATION_LABEL[profile.duration]}).`);
  }
  if (breakdown.styleMatch) {
    reasons.push(`Supports your preferred travel style (${STYLE_LABEL[profile.style]}).`);
  }
  if (breakdown.locationMatch) {
    reasons.push(`Matches your location preference for ${program.location}.`);
  }

  if (reasons.length < 3) {
    reasons.push(program.reasonTemplate);
  }

  return reasons.slice(0, 5);
}

export function rankPrograms(profile) {
  const ranked = samplePrograms
    .map((program) => {
      const breakdown = {
        careerMatch: program.career === profile.career,
        budgetMatch: program.budget === profile.budget,
        durationMatch: program.duration === profile.duration,
        styleMatch: program.style === profile.style,
        locationMatch: profile.location === "any" || program.locationKey === profile.location,
      };

      const weightedScore =
        program.baseFit +
        scoreField(breakdown.careerMatch, 13) +
        scoreField(breakdown.budgetMatch, 10) +
        scoreField(breakdown.durationMatch, 8) +
        scoreField(breakdown.styleMatch, 7) +
        scoreField(breakdown.locationMatch, 6);

      const fit = Math.max(40, Math.min(99, weightedScore));
      const reasons = buildReasons(program, profile, breakdown);

      return {
        id: program.id,
        title: program.title,
        location: program.location,
        locationKey: program.locationKey,
        estimatedCost: program.estimatedCost,
        budget: program.budget,
        duration: program.duration,
        durationLabel: program.durationLabel || DURATION_LABEL[program.duration],
        style: program.style,
        styleLabel: STYLE_LABEL[program.style] || program.style,
        outcomes: program.outcomes,
        fit,
        confidence: confidenceLabel(fit),
        reasons,
        reason: reasons.join(" "),
      };
    })
    .sort((a, b) => b.fit - a.fit)
    .slice(0, 5)
    .map((program, index) => ({
      ...program,
      roleLabel: choiceRole(index),
    }));

  const confidence = ranked.length
    ? Math.round(ranked.reduce((sum, program) => sum + program.fit, 0) / ranked.length)
    : 0;

  return { ranked, confidence };
}

