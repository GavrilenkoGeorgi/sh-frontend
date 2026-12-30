import { FC, useEffect, useMemo } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { selectCurrentUser } from '../../../store/slices/authSlice'
import {
  selectActiveGame,
  selectOpponent,
  selectOpponentAway
} from '../../../store/slices/multiplayerSlice'
import { useMultiplayerTurn } from '../../../hooks/useMultiplayerTurn'
import MultiplayerScoreCard from './MultiplayerScoreCard'
import MultiplayerDnDDiceBoard from './MultiplayerDnDDiceBoard'
import type {
  BasicUser,
  MultiplayerGameState,
  MultiplayerPlayerState
} from '../types'
import { SchoolCombinations, GameCombinations } from '../../../types'
import * as styles from './MultiplayerGameBoard.module.sass'
import { setNotification } from '../../../store/slices/notificationSlice'
import { ToastTypes } from '../../../types'
import { useTranslation } from 'react-i18next'

const PREVIEW_OPPONENT: BasicUser = {
  id: 'debug-opponent',
  username: 'John Doe'
}

const createEmptyScoreCard = () => {
  const schoolCard = Object.values(SchoolCombinations).reduce(
    (card, category) => ({ ...card, [category]: null }),
    {} as Record<SchoolCombinations, number | null>
  )

  const gameCard = Object.values(GameCombinations).reduce(
    (card, category) => ({ ...card, [category]: [] }),
    {} as Record<GameCombinations, number[]>
  )

  return { ...schoolCard, ...gameCard }
}

const createEmptyPlayerState = (): MultiplayerPlayerState => ({
  totalScore: 0,
  usedCategories: [],
  scoreCard: createEmptyScoreCard()
})

interface MultiplayerGameBoardProps {
  forcePreview?: boolean
}

const MultiplayerGameBoard: FC<MultiplayerGameBoardProps> = ({
  forcePreview = false
}) => {
  const dispatch = useDispatch()
  const activeGame = useSelector(selectActiveGame)
  const opponent = useSelector(selectOpponent)
  const opponentAway = useSelector(selectOpponentAway)
  const currentUser = useSelector(selectCurrentUser)
  const { t } = useTranslation()

  const previewPlayerId = currentUser?._id ?? 'debug-player'
  const previewGame = useMemo<MultiplayerGameState>(
    () => ({
      gameId: 'debug-game',
      status: 'active',
      player1Id: previewPlayerId,
      player2Id: PREVIEW_OPPONENT.id,
      currentTurnPlayerId: previewPlayerId,
      turnNumber: 1,
      players: {
        [previewPlayerId]: createEmptyPlayerState(),
        [PREVIEW_OPPONENT.id]: createEmptyPlayerState()
      }
    }),
    [previewPlayerId]
  )

  const isPreviewMode = forcePreview && !activeGame
  const gameToRender = isPreviewMode ? previewGame : activeGame
  const opponentToRender = isPreviewMode ? PREVIEW_OPPONENT : opponent

  const myId = currentUser?._id ?? previewPlayerId
  const isMyTurn = gameToRender?.currentTurnPlayerId === myId
  const myState = gameToRender?.players[myId] ?? null

  const {
    dice,
    selectedIndices,
    rollCount,
    selectedCategory,
    previewScores,
    isLocked,
    isInSchoolPhase,
    canSubmit,
    schoolFailed,
    roll,
    selectDie,
    deselectDie,
    reorderSelectedDice,
    selectCategory,
    submitTurn,
    failSchool
  } = useMultiplayerTurn(
    myState,
    isMyTurn,
    isPreviewMode ? null : (gameToRender?.gameId ?? null)
  )

  const opponentState = opponentToRender
    ? gameToRender?.players[opponentToRender.id]
    : undefined

  useEffect(() => {
    if (schoolFailed) {
      dispatch(
        setNotification({
          msg: t('ui.multiplayer.noSchoolCombination'),
          type: ToastTypes.WARNING
        })
      )
    }
  }, [schoolFailed, dispatch, t])

  // all hooks are above, so it's safe to bail out here
  if (
    !gameToRender ||
    !opponentToRender ||
    (!currentUser && !isPreviewMode) ||
    !myState ||
    !opponentState
  ) {
    return null
  }

  return (
    <section className={styles.gameBoard}>
      {opponentAway && (
        <p className={styles.opponentAway} role="status">
          {t('ui.multiplayer.opponentAway')}
        </p>
      )}{' '}
      <MultiplayerScoreCard
        player={{ state: myState, name: `${currentUser?.name ?? 'You'}` }}
        opponent={{ state: opponentState, name: opponentToRender.username }}
        turnControls={{
          isMyTurn,
          canSubmit,
          hasRolled: isMyTurn && rollCount > 0,
          isInSchoolPhase: isMyTurn ? isInSchoolPhase : undefined,
          schoolFailed: isMyTurn ? schoolFailed : undefined,
          previewScores: isMyTurn ? previewScores : undefined,
          selectedCategory,
          onCategorySelect: isMyTurn ? selectCategory : undefined,
          onSubmitTurn: submitTurn,
          onFailSchool: isMyTurn ? failSchool : undefined
        }}
      />
      <div className={styles.diceControlsContainer}>
        <MultiplayerDnDDiceBoard
          dice={isMyTurn ? dice : [0, 0, 0, 0, 0]}
          selectedIndices={isMyTurn ? selectedIndices : []}
          rollCount={isMyTurn ? rollCount : 0}
          isLocked={!isMyTurn || isLocked}
          isMyTurn={isMyTurn}
          selectDie={selectDie}
          deselectDie={deselectDie}
          reorderSelectedDice={reorderSelectedDice}
          roll={roll}
        />
      </div>
    </section>
  )
}

export default MultiplayerGameBoard
