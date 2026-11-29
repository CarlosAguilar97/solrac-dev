import { describe, expect, it } from 'vitest';

import { CONTENT } from './i18n/content';
import { filterSkills } from './skills';

const skills = CONTENT.es.skills.items;

describe('filterSkills', () => {
  it('all returns every skill', () => {
    expect(filterSkills(skills, 'all')).toHaveLength(skills.length);
  });

  it('an area returns only its skills', () => {
    const backend = filterSkills(skills, 'backend');
    expect(backend.length).toBeGreaterThan(0);
    expect(backend.every((s) => s.area === 'backend')).toBe(true);
  });

  it('skills with evidence come before skills that are only listed', () => {
    const data = filterSkills(skills, 'data');
    const firstBare = data.findIndex((s) => !s.where && !s.evidence);
    const lastWithEvidence = data.map((s) => Boolean(s.where || s.evidence)).lastIndexOf(true);
    expect(firstBare === -1 || firstBare > lastWithEvidence).toBe(true);
  });
});

describe('content parity', () => {
  const { es, en } = CONTENT;

  it('both languages list the same skills in the same areas', () => {
    expect(en.skills.items.map((s) => s.area)).toEqual(es.skills.items.map((s) => s.area));
    expect(en.skills.items.map((s) => Boolean(s.where))).toEqual(es.skills.items.map((s) => Boolean(s.where)));
  });

  it('both languages have the same jobs and bullet counts', () => {
    expect(en.experience.jobs.map((j) => j.bullets.length)).toEqual(es.experience.jobs.map((j) => j.bullets.length));
  });

  it('both languages have the same measures and education items', () => {
    expect(en.project.measures).toHaveLength(es.project.measures.length);
    expect(en.education.items.map((i) => i.year)).toEqual(es.education.items.map((i) => i.year));
  });
});
