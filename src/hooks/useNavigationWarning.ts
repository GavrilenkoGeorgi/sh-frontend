import { useBlocker, type Blocker } from 'react-router'

// blocks route changes while shouldBlock is true, query-only changes are allowed
export const useNavigationWarning = (shouldBlock: boolean): Blocker =>
  useBlocker(
    ({ currentLocation, nextLocation }) =>
      shouldBlock && currentLocation.pathname !== nextLocation.pathname
  )
