import { type FC } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import cx from 'classnames'

import { type RootState } from '../../store'
import { saveScore } from '../../store/slices/shSlice'
import {
  SaveScorePayload,
  type CanSaveProps,
  SchoolCombinations
} from '../../types'
import { Dice } from './Dice'
import * as styles from './TrainingBoard.module.sass'
import { CountUpScore } from '../../features/multiplayer/components/CountUpScore'

const TrainingBoard: FC = () => {
  const { game } = useSelector((state: RootState) => state.sh)
  const dispatch = useDispatch()

  const save = (id: SaveScorePayload): void => {
    if (game.rollCount > 0) {
      dispatch(saveScore(id))
    }
  }

  const canSave = ({ final, score }: CanSaveProps): boolean => {
    return !final && score != null
  }

  return (
    <div className={styles.training}>
      {Object.values(SchoolCombinations).map((key) => {
        const score = game.school[key].score
        const hasScore = score !== null && score !== undefined

        return (
          <div
            id={key}
            key={key}
            className={cx(styles.qualiResult, {
              [styles.savable]: hasScore && !game.school[key].final,
              [styles.scored]: hasScore
            })}
            onClick={canSave(game.school[key]) ? () => save(key) : undefined}
          >
            <div>
              <span
                className={cx(styles.qualiScore, {
                  [styles.visible]: hasScore,
                  [styles.hidden]: !hasScore
                })}
              >
                {hasScore ? <CountUpScore value={score} /> : '\u00A0'}
              </span>
              <Dice kind={key} />
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default TrainingBoard
