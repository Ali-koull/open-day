export function computeOrientationResults(answers = [], questionnaireData, departments = [], programs = []) {
  const departmentScores = {};
  const programScores = {};

  const questions = questionnaireData?.questions || [];
  const answerMap = new Map(answers.map((answer) => [answer.questionId, answer.optionIds || []]));

  for (const question of questions) {
    const selected = answerMap.get(question.id) || [];
    for (const option of question.options || []) {
      if (!selected.includes(option.id)) continue;
      for (const [key, weight] of Object.entries(option.weights || {})) {
        const numeric = Number(weight) || 0;
        if (departments.some((department) => department.slug === key)) {
          departmentScores[key] = (departmentScores[key] || 0) + numeric;
        } else {
          programScores[key] = (programScores[key] || 0) + numeric;
        }
      }
    }
  }

  const maxDepartmentScore = Math.max(1, ...Object.values(departmentScores));

  const rankedDepartments = departments
    .map((department) => {
      const rawScore = departmentScores[department.slug] || 0;
      return {
        department,
        rawScore,
        score: Math.round((rawScore / maxDepartmentScore) * 100),
      };
    })
    .filter((entry) => entry.rawScore > 0)
    .sort((a, b) => b.rawScore - a.rawScore);

  const rankedPrograms = [];
  for (const entry of rankedDepartments) {
    const departmentPrograms = programs
      .filter(
        (program) =>
          program.department === entry.department.slug &&
          program.status === "published",
      )
      .map((program) => ({
        program,
        score: Math.round(
          (entry.score + Math.min(100, (programScores[program.slug] || 0) * 25)) / 2,
        ),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);
    rankedPrograms.push(...departmentPrograms);
  }

  return {
    departments: rankedDepartments.slice(0, 5),
    programs: rankedPrograms.slice(0, 6),
    answered: answers.length,
  };
}

export const ORIENTATION_RESULT_KEY = "odp_orientation_result";
