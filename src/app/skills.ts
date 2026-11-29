import { Area, Skill } from './i18n/content';

export const AREAS: readonly Area[] = ['all', 'backend', 'frontend', 'data', 'devops', 'other'];

/** Skills of one area (or all), those with evidence first, keeping the CV order otherwise. */
export function filterSkills(skills: readonly Skill[], area: Area): Skill[] {
  const inArea = area === 'all' ? [...skills] : skills.filter((skill) => skill.area === area);
  const hasEvidence = (skill: Skill) => Boolean(skill.where || skill.evidence);
  return [...inArea.filter(hasEvidence), ...inArea.filter((skill) => !hasEvidence(skill))];
}
