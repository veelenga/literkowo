import { regionOf, type Region } from '../../course/catalog';
import { courseFor } from '../../course/course';
import type { Profile } from '../../profiles/Profile';

export function regionOfPlayer(profile: Profile): Region {
  const course = courseFor(profile.wordLanguage);
  return regionOf(course.current(profile) ?? course.levels[course.levels.length - 1]);
}
