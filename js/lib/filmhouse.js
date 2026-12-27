// Which folder holds a film? The first film repository (playxplore/film) is nearly full, so new courses put their films into the second one (playxplore/film2).
// The films of a course begin with the same word. For a new course, add its word here. No imports in this file: the tools use it, too.
const SECOND = ['rain'];
export const house = (id) => (SECOND.includes(String(id).split('-')[0]) ? 'film2' : 'film');
