/** Tour 的内置文字。 */
export interface TourText {
  back: string
  next: string
  done: string
  skip: string
  close: string
  stepCount: (current: number, total: number) => string
}

export function useTourText(): TourText {
  return {
    back: 'Back',
    next: 'Next',
    done: 'Done',
    skip: 'Skip',
    close: 'Close tour',
    stepCount: (current, total) => `${current} of ${total}`,
  }
}
