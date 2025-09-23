import _ from 'lodash';
import {
  GameArea,
  GameStatus,
  QuantumTicTacToeGameState,
  QuantumTicTacToeMove,
  TicTacToeGridPosition,
} from '../../types/CoveyTownSocket';
import PlayerController from '../PlayerController';
import GameAreaController, {
  GameEventTypes,
  NO_GAME_IN_PROGRESS_ERROR,
  PLAYER_NOT_IN_GAME_ERROR,
} from './GameAreaController';

export type TicTacToeCell = 'X' | 'O' | undefined;
export type QuantumTicTacToeEvents = GameEventTypes & {
  boardChanged: (board: {
    A: TicTacToeCell[][];
    B: TicTacToeCell[][];
    C: TicTacToeCell[][];
  }) => void;
  turnChanged: (isOurTurn: boolean) => void;
};

/**
 * This class is responsible for managing the state of the Quantum Tic Tac Toe game, and for sending commands to the server
 */
export default class QuantumTicTacToeAreaController extends GameAreaController<
  QuantumTicTacToeGameState,
  QuantumTicTacToeEvents
> {
  protected _boards: { A: TicTacToeCell[][]; B: TicTacToeCell[][]; C: TicTacToeCell[][] } = {
    A: [
      [undefined, undefined, undefined],
      [undefined, undefined, undefined],
      [undefined, undefined, undefined],
    ],
    B: [
      [undefined, undefined, undefined],
      [undefined, undefined, undefined],
      [undefined, undefined, undefined],
    ],
    C: [
      [undefined, undefined, undefined],
      [undefined, undefined, undefined],
      [undefined, undefined, undefined],
    ],
  };

  get boards(): { A: TicTacToeCell[][]; B: TicTacToeCell[][]; C: TicTacToeCell[][] } {
    return this._boards;
  }

  get x(): PlayerController | undefined {
    const x = this._model.game?.state.x;
    if (x) {
      return this.occupants.find(eachOccupant => eachOccupant.id === x);
    }
    return undefined;
  }

  get o(): PlayerController | undefined {
    const o = this._model.game?.state.o;
    if (o) {
      return this.occupants.find(eachOccupant => eachOccupant.id === o);
    }
    return undefined;
  }

  get xScore(): number {
    return this._model.game?.state.xScore || 0;
  }

  get oScore(): number {
    return this._model.game?.state.oScore || 0;
  }

  get moveCount(): number {
    return this._model.game?.state.moves.length || 0;
  }

  get winner(): PlayerController | undefined {
    const winner = this._model.game?.state.winner;
    if (winner) {
      return this.occupants.find(eachOccupant => eachOccupant.id === winner);
    }
    return undefined;
  }

  get whoseTurn(): PlayerController | undefined {
    if (this.status !== 'IN_PROGRESS') {
      return undefined;
    } // J note: WAIT nono this should work. Because a QUANTUM game's .moveCount --- ..wait this is a different variable entirely
    if (this.moveCount % 2 === 0) {
      return this.x;
    }
    return this.o;
  }

  get isOurTurn(): boolean {
    return this.whoseTurn?.id === this._townController.ourPlayer.id; // J note: If whoseTurn's ID (assuming we have one that's not undefined) matches our player's ID: a.k.a it's that player's turn
  }

  get isPlayer(): boolean {
    return this._model.game?.players.includes(this._townController.ourPlayer.id) || false;
  }

  get gamePiece(): 'X' | 'O' {
    if (this.x?.id === this._townController.ourPlayer.id) {
      return 'X';
    } else if (this.o?.id === this._townController.ourPlayer.id) {
      return 'O';
    }
    throw new Error(PLAYER_NOT_IN_GAME_ERROR);
  }

  get status(): GameStatus {
    return this._model.game?.state.status || 'WAITING_TO_START';
  }

  public isActive(): boolean {
    return this.status !== 'OVER' && this.status !== 'WAITING_TO_START';
  }

  /**   Comment Block copy/pasted from TicTacToe Area Controller.ts  so I don't have to keep going back and forth
   * Updates the internal state of this TicTacToeAreaController to match the new model.
   *
   * Calls super._updateFrom, which updates the occupants of this game area and
   * other common properties (including this._model).
   *
   * If the board has changed, emits a 'boardChanged' event with the new board. If the board has not changed,
   *  does not emit the event.
   *
   * If the turn has changed, emits a 'turnChanged' event with true if it is our turn, and false otherwise.
   * If the turn has not changed, does not emit the event.
   */
  protected _updateFrom(newModel: GameArea<QuantumTicTacToeGameState>): void {
    // Is it our turn currently?
    const wasOurTurn = this.whoseTurn?.id === this._townController.ourPlayer.id;
    // Find out, 'cause we're about to update the game state:
    // This line was given (at the very top):
    super._updateFrom(newModel);
    // TODO: implement the rest of this

    // newState bc it's the new state of the game after,, inputs and whatever else methinks
    const newState = newModel.game;
    if (newState) {
      // The point of this block in TTT  is to make a new, fresh board, and POPULATE IT with the moves
      // -- Just previously updated ! hence why we needed to read the newState --
      // FROM the newState.state.moves  array

      //  So.. LITERALLY just copy the above code for instantiating the private variable when creating the new one:
      const newBoards: { A: TicTacToeCell[][]; B: TicTacToeCell[][]; C: TicTacToeCell[][] } = {
        A: [
          [undefined, undefined, undefined],
          [undefined, undefined, undefined],
          [undefined, undefined, undefined],
        ],
        B: [
          [undefined, undefined, undefined],
          [undefined, undefined, undefined],
          [undefined, undefined, undefined],
        ],
        C: [
          [undefined, undefined, undefined],
          [undefined, undefined, undefined],
          [undefined, undefined, undefined],
        ],
      };
      // iterate through the Game's moves array, and for every move in there, populate the proper board in newBoards
      // But!! Keep in mind that this is responsible for all the.. showing of boards. SO!
      //   just because a move is in the internal moveList doesn't mean we should add it to the _boards state.
      for (const m of newState.state.moves) {
        // IF the move is in a publiclyVisible spot, definitely add it
        if (m.board === 'B' && newState?.state.publiclyVisible.B[m.row][m.col] === true) {
          // It DOES reach here. It CAN read the newState's publiclyVisible array.
          newBoards.B[m.row][m.col] = m.gamePiece;
          this._boards.B[m.row][m.col] = newBoards.B[m.row][m.col];
          if (this._model.game?.state.publiclyVisible.B) {
            this._model.game.state.publiclyVisible.B[1][1] = true; // SO this is directly responsible for the est on like 391
          } else {
            // throw new Error(PLAYER_NOT_IN_GAME_ERROR);
            // THIS ERROR IS NOT THROWN.  WHICH MEANS I TAKE THE IF. WHICH MEANS SOMETHING ELSE IS RESETTING IT
          }
        } else {
          // If the move is X, AND our player is playing X, go ahead and add it
          // or, if the move is O AND our player is playing O, go ahead and show it
          if (
            (this.x?.id === this._townController.ourPlayer.id && m.gamePiece === 'X') ||
            (this.o?.id === this._townController.ourPlayer.id && m.gamePiece === 'O')
          ) {
            if (m.board === 'A') {
              newBoards.A[m.row][m.col] = m.gamePiece;
            } else if (m.board === 'B') {
              newBoards.B[m.row][m.col] = m.gamePiece;
            } else {
              newBoards.C[m.row][m.col] = m.gamePiece;
            }
          }
        }
      }

      //  PUBLICLY VISIBLE IS SET BY THIS POINT !!!
      // if (this._model.game?.state.publiclyVisible.B) {
      //   this._model.game.state.publiclyVisible.B[1][1] = true; // SO this is directly responsible for the est on like 391
      //   throw new Error(NO_GAME_IN_PROGRESS_ERROR);
      // } else {
      //   throw new Error(PLAYER_NOT_IN_GAME_ERROR);
      // }
      // if the boards are not equal, set THIS _boards to it
      if (!_.isEqual(newBoards, this._boards)) {
        this._boards.A = newBoards.A;
        this._boards.B = newBoards.B;
        this._boards.C = newBoards.C;
        this.emit('boardChanged', this._boards);
      }
      // if (!_.isEqual(newState?.state.publiclyVisible, this.)) {
      //   this._boards.A = newBoards.A;
      //   this._boards.B = newBoards.B;
      //   this._boards.C = newBoards.C;
      //   this.emit('boardChanged', this._boards);
      // }

      // Ok.  So THIS function isn't responsible for changing the value of the game state's publiclyVisible array (or any part of the game state, mind you)
      // Figure out what exactly they want with publiclyVisible.  Because it might be more involved than what you have (ffs O only made ONE move how the hell is that public :|)
    }

    // Oh. okay wait this funciton isn't that bad. It's legit just: "Did the board change?" & "Did the turn change?"
    const isOurTurn = this.whoseTurn?.id === this._townController.ourPlayer.id;
    if (wasOurTurn != isOurTurn) this.emit('turnChanged', isOurTurn);
  }

  public async makeMove(
    board: 'A' | 'B' | 'C',
    row: TicTacToeGridPosition,
    col: TicTacToeGridPosition,
  ) {
    const instanceID = this._instanceID;
    if (!instanceID || this.status !== 'IN_PROGRESS') {
      throw new Error(NO_GAME_IN_PROGRESS_ERROR);
    }
    const move: QuantumTicTacToeMove = {
      gamePiece: this.gamePiece,
      board,
      row,
      col,
    };
    await this._townController.sendInteractableCommand(this.id, {
      type: 'GameMove',
      gameID: instanceID,
      move,
    });
  }
}
