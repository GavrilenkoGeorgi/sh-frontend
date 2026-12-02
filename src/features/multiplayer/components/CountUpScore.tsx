import { FC } from 'react'
import CountUp from 'react-countup'

interface CountUpScoreProps {
  value: number
  className?: string
}

// counts up from zero on mount, and from the previously shown value when it changes
export const CountUpScore: FC<CountUpScoreProps> = ({ value, className }) => (
  <CountUp
    end={value}
    duration={0.8}
    preserveValue={true}
    className={className}
  />
)
