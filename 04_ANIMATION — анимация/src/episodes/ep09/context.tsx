import { createContext, useContext } from 'react';
import { TIMELINE, type Timeline } from './timeline';

// Кадры берут тайминг серии из контекста: так его можно подменить без правки самих кадров
export const TimelineContext = createContext<Timeline>(TIMELINE);

export function useTimeline(): Timeline {
  return useContext(TimelineContext);
}
