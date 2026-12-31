import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type {
  BasicUser,
  GameEndedPayload,
  MultiplayerGameState,
  MultiplayerPlayerState,
  OnlineUser,
  PresenceOnlineUsersPayload
} from '../../features/multiplayer/types'
import { GameCombinations } from '../../types'

interface MultiplayerState {
  socketConnected: boolean
  onlineUsers: OnlineUser[]
  lastError: string | null
  activeGame: MultiplayerGameState | null
  opponent: BasicUser | null
  opponentAway: boolean
  gameEndResult: GameEndedPayload | null
}

const initialState: MultiplayerState = {
  socketConnected: false,
  onlineUsers: [],
  lastError: null,
  activeGame: null,
  opponent: null,
  opponentAway: false,
  gameEndResult: null
}

// the server sends null for game categories without saves, the UI expects empty arrays
// TODO: (SH-34) the cleaner long-term fix is for the backend to initialise those categories as [].
const normalizeGameState = (
  gameState: MultiplayerGameState
): MultiplayerGameState => ({
  ...gameState,
  players: Object.fromEntries(
    Object.entries(gameState.players).map(
      ([playerId, player]): [string, MultiplayerPlayerState] => {
        const scoreCard = { ...player.scoreCard }
        Object.values(GameCombinations).forEach((category) => {
          scoreCard[category] = player.scoreCard[category] ?? []
        })
        return [playerId, { ...player, scoreCard }]
      }
    )
  )
})

const multiplayerSlice = createSlice({
  name: 'multiplayer',
  initialState,
  reducers: {
    setSocketConnected: (state, action: PayloadAction<boolean>) => {
      state.socketConnected = action.payload
    },
    setSocketDisconnected: (state) => {
      state.socketConnected = false
      state.onlineUsers = []
    },
    setOnlineUsers: (
      state,
      action: PayloadAction<PresenceOnlineUsersPayload['users']>
    ) => {
      state.onlineUsers = action.payload
    },
    setMultiplayerError: (state, action: PayloadAction<string | null>) => {
      state.lastError = action.payload
    },
    setActiveGame: (
      state,
      action: PayloadAction<{
        gameState: MultiplayerGameState
        opponent: BasicUser
      }>
    ) => {
      state.activeGame = normalizeGameState(action.payload.gameState)
      state.opponent = action.payload.opponent
    },
    updateGameState: (state, action: PayloadAction<MultiplayerGameState>) => {
      state.activeGame = normalizeGameState(action.payload)
    },
    setOpponentAway: (state, action: PayloadAction<boolean>) => {
      state.opponentAway = action.payload
    },
    setGameEnded: (state, action: PayloadAction<GameEndedPayload>) => {
      state.gameEndResult = action.payload
      state.opponentAway = false
    },
    clearGameEnd: (state) => {
      state.gameEndResult = null
      state.activeGame = null
      state.opponent = null
      state.opponentAway = false
    },
    clearActiveGame: (state) => {
      state.activeGame = null
      state.opponent = null
      state.opponentAway = false
    },
    resetMultiplayerState: () => initialState
  }
})

export const {
  setSocketConnected,
  setSocketDisconnected,
  setOnlineUsers,
  setMultiplayerError,
  setActiveGame,
  updateGameState,
  setOpponentAway,
  setGameEnded,
  clearGameEnd,
  clearActiveGame,
  resetMultiplayerState
} = multiplayerSlice.actions

// selectors
export const selectSocketConnected = (state: {
  multiplayer: MultiplayerState
}) => state.multiplayer.socketConnected
export const selectOnlineUsers = (state: { multiplayer: MultiplayerState }) =>
  state.multiplayer.onlineUsers
export const selectMultiplayerError = (state: {
  multiplayer: MultiplayerState
}) => state.multiplayer.lastError
export const selectActiveGame = (state: { multiplayer: MultiplayerState }) =>
  state.multiplayer.activeGame
export const selectOpponent = (state: { multiplayer: MultiplayerState }) =>
  state.multiplayer.opponent
export const selectOpponentAway = (state: { multiplayer: MultiplayerState }) =>
  state.multiplayer.opponentAway
export const selectGameEndResult = (state: { multiplayer: MultiplayerState }) =>
  state.multiplayer.gameEndResult

export default multiplayerSlice.reducer
