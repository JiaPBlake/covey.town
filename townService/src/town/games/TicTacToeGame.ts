import InvalidParametersError, {
  GAME_FULL_MESSAGE,
  GAME_NOT_IN_PROGRESS_MESSAGE,
  BOARD_POSITION_NOT_EMPTY_MESSAGE,
  MOVE_NOT_YOUR_TURN_MESSAGE,
  PLAYER_ALREADY_IN_GAME_MESSAGE,
  PLAYER_NOT_IN_GAME_MESSAGE,
} from '../../lib/InvalidParametersError';
import Player from '../../lib/Player';
import { GameMove, TicTacToeGameState, TicTacToeMove } from '../../types/CoveyTownSocket';
import Game from './Game';

/**
 * A TicTacToeGame is a Game that implements the rules of Tic Tac Toe.
 * @see https://en.wikipedia.org/wiki/Tic-tac-toe
 */
export default class TicTacToeGame extends Game<TicTacToeGameState, TicTacToeMove> {
  public turn: 'X' | 'O' | undefined; // J added: For the sake of QuantumTTT, at the helpful suggestion of discord user Ethan V in the 490 server

  public constructor() {
    super({
      moves: [],
      status: 'WAITING_TO_START',
    });
    this.turn = undefined; // J added: Set the turn to be undefined when the game is not in progress
  }

  private get _board() {
    const { moves } = this.state; // Make a constant variable to hold the list of moves (which will be present in the Game's "state" at all times)
    const board = [
      ['', '', ''],
      ['', '', ''],
      ['', '', ''],
    ];
    for (const move of moves) {
      board[move.row][move.col] = move.gamePiece; // Iterate through the moves, and populate the spot, according to said move's Row & Col  with the move's gamePiece (letter)
    }
    return board;
  }

  private _checkForGameEnding() {
    const board = this._board;
    // A game ends when there are 3 in a row
    // Check for 3 in a row or column
    for (let i = 0; i < 3; i++) {
      if (board[i][0] !== '' && board[i][0] === board[i][1] && board[i][0] === board[i][2]) {
        this.state = {
          ...this.state,
          status: 'OVER',
          winner: board[i][0] === 'X' ? this.state.x : this.state.o,
        };
        return;
      }
      if (board[0][i] !== '' && board[0][i] === board[1][i] && board[0][i] === board[2][i]) {
        this.state = {
          ...this.state,
          status: 'OVER',
          winner: board[0][i] === 'X' ? this.state.x : this.state.o,
        };
        return;
      }
    }
    // Check for 3 in a diagonal
    if (board[0][0] !== '' && board[0][0] === board[1][1] && board[0][0] === board[2][2]) {
      this.state = {
        ...this.state,
        status: 'OVER',
        winner: board[0][0] === 'X' ? this.state.x : this.state.o,
      };
      return;
    }
    // Check for 3 in the other diagonal
    if (board[0][2] !== '' && board[0][2] === board[1][1] && board[0][2] === board[2][0]) {
      this.state = {
        ...this.state,
        status: 'OVER',
        winner: board[0][2] === 'X' ? this.state.x : this.state.o,
      };
      return;
    }
    // Check for no more moves
    if (this.state.moves.length === 9) {
      this.state = {
        ...this.state,
        status: 'OVER',
        winner: undefined,
      };
    }
  }

  private _validateMove(move: TicTacToeMove) {
    // A move is valid if the space is empty  J note: this also accounts for if the opposite player is occupying the space
    for (const m of this.state.moves) {
      if (m.col === move.col && m.row === move.row) {
        throw new InvalidParametersError(BOARD_POSITION_NOT_EMPTY_MESSAGE);
      }
    }

    // A move is valid only if game is in progress
    if (this.state.status !== 'IN_PROGRESS') {
      throw new InvalidParametersError(GAME_NOT_IN_PROGRESS_MESSAGE);
    }

    // // A move is only valid if it is the player's turn
    // if (move.gamePiece === 'X' && this.state.moves.length % 2 === 1) {
    //   throw new InvalidParametersError(MOVE_NOT_YOUR_TURN_MESSAGE);
    // } else if (move.gamePiece === 'O' && this.state.moves.length % 2 === 0) {
    //   throw new InvalidParametersError(MOVE_NOT_YOUR_TURN_MESSAGE);
    // }

    // J change: Again, at the lovely & incredibly helpful suggestion of discord user Ethan V in the 490 server:
    if (move.gamePiece !== this.turn) {
      throw new InvalidParametersError(MOVE_NOT_YOUR_TURN_MESSAGE);
    }
    // Especially!!! Because. Thinking about it in the simplest way possible.. If X places on A, and O collides, X gets to move immediately after
    // And O's collided move, most DEFINITELY should not be part of board A's moveList....
  }

  private _applyMove(move: TicTacToeMove): void {
    this.state = {
      ...this.state, // To maintain everything else from the previous state
      moves: [...this.state.moves, move], // Ohh, nono. Yeah I getchu. update moves array to be: EVERYTHING it alr had + new "move"
    };
    // J note: Once the move is applied. I should update the turn order
    if (this.turn === 'X') {
      this.turn = 'O';
    } else if (this.turn === 'O') {
      this.turn = 'X';
    }

    this._checkForGameEnding();
  }

  /*
   * Applies a player's move to the game.
   * Uses the player's ID to determine which game piece they are using (ignores move.gamePiece)
   * Validates the move before applying it. If the move is invalid, throws an InvalidParametersError with
   * the error message specified below.
   * A move is invalid if:
   *    - The move is out of bounds (not in the 3x3 grid - use MOVE_OUT_OF_BOUNDS_MESSAGE)
   *    - The move is on a space that is already occupied (use BOARD_POSITION_NOT_EMPTY_MESSAGE)
   *    - The move is not the player's turn (MOVE_NOT_YOUR_TURN_MESSAGE)
   *    - The game is not in progress (GAME_NOT_IN_PROGRESS_MESSAGE)
   *
   * If the move is valid, applies the move to the game and updates the game state.
   *
   * If the move ends the game, updates the game's state.
   * If the move results in a tie, updates the game's state to set the status to OVER and sets winner to undefined.
   * If the move results in a win, updates the game's state to set the status to OVER and sets the winner to the player who made the move.
   * A player wins if they have 3 in a row (horizontally, vertically, or diagonally).
   *
   * @param move The move to apply to the game
   * @throws InvalidParametersError if the move is invalid
   */
  public applyMove(move: GameMove<TicTacToeMove>): void {
    let gamePiece: 'X' | 'O';
    if (move.playerID === this.state.x) {
      gamePiece = 'X';
    } else {
      gamePiece = 'O';
    }
    const cleanMove = {
      gamePiece,
      col: move.move.col,
      row: move.move.row,
    };
    this._validateMove(cleanMove);
    this._applyMove(cleanMove);
  }

  /**
   * Adds a player to the game.
   * Updates the game's state to reflect the new player.
   * If the game is now full (has two players), updates the game's state to set the status to IN_PROGRESS.
   *
   * @param player The player to join the game
   * @throws InvalidParametersError if the player is already in the game (PLAYER_ALREADY_IN_GAME_MESSAGE)
   *  or the game is full (GAME_FULL_MESSAGE)
   */
  protected _join(player: Player): void {
    if (this.state.x === player.id || this.state.o === player.id) {
      throw new InvalidParametersError(PLAYER_ALREADY_IN_GAME_MESSAGE);
    }
    if (!this.state.x) {
      this.state = {
        ...this.state,
        x: player.id,
      };
      this.turn = undefined; // J added: Set the turn to be undefined when the game is not in progress
    } else if (!this.state.o) {
      this.state = {
        ...this.state,
        o: player.id,
      };
    } else {
      throw new InvalidParametersError(GAME_FULL_MESSAGE);
    }
    if (this.state.x && this.state.o) {
      this.state = {
        ...this.state,
        status: 'IN_PROGRESS',
      };
      this.turn = 'X'; // Set the turn as soon as the game starts
    }
  }

  /**
   * Removes a player from the game.
   * Updates the game's state to reflect the player leaving.
   * If the game has two players in it at the time of call to this method,
   *   updates the game's status to OVER and sets the winner to the other player.
   * If the game does not yet have two players in it at the time of call to this method,
   *   updates the game's status to WAITING_TO_START.
   *
   * @param player The player to remove from the game
   * @throws InvalidParametersError if the player is not in the game (PLAYER_NOT_IN_GAME_MESSAGE)
   */
  protected _leave(player: Player): void {
    if (this.state.x !== player.id && this.state.o !== player.id) {
      throw new InvalidParametersError(PLAYER_NOT_IN_GAME_MESSAGE);
    }
    // Handles case where the game has not started yet
    if (this.state.o === undefined) {
      this.state = {
        moves: [],
        status: 'WAITING_TO_START',
      };
      this.turn = undefined; // J added: Set the turn to be undefined when the game is not in progress
      return;
    }
    if (this.state.x === player.id) {
      this.state = {
        ...this.state,
        status: 'OVER',
        winner: this.state.o,
      };
    } else {
      this.state = {
        ...this.state,
        status: 'OVER',
        winner: this.state.x,
      };
    }
    this.turn = undefined; // J added: Set the turn to be undefined when the game is not in progress
  }
}
