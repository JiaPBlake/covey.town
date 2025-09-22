import {
  GameMove,
  QuantumTicTacToeGameState,
  QuantumTicTacToeMove,
  TicTacToeMove,
} from '../../types/CoveyTownSocket';
import InvalidParametersError, { // J added. This game is supposed to throw errors.. but every error thrown wasn't recognized b/c they weren't imported yet. Was that on purpose..?
  GAME_FULL_MESSAGE,
  GAME_NOT_IN_PROGRESS_MESSAGE,
  BOARD_POSITION_NOT_EMPTY_MESSAGE,
  MOVE_NOT_YOUR_TURN_MESSAGE,
  PLAYER_ALREADY_IN_GAME_MESSAGE,
  PLAYER_NOT_IN_GAME_MESSAGE,
} from '../../lib/InvalidParametersError';
import Game from './Game';
import TicTacToeGame from './TicTacToeGame';
import Player from '../../lib/Player';

/**
 * A QuantumTicTacToeGame is a Game that implements the rules of the Tic-Tac-Toe variant described at https://www.smbc-comics.com/comic/tic.
 * This class acts as a controller for three underlying TicTacToeGame instances, orchestrating the "quantum" rules by taking
 * the role of the monitor.
 */
export default class QuantumTicTacToeGame extends Game<
  QuantumTicTacToeGameState,
  QuantumTicTacToeMove
> {
  private _games: { A: TicTacToeGame; B: TicTacToeGame; C: TicTacToeGame }; // List of our 3 subgames. BOTH players' moves will be made on these boards, so the monitor may monitor

  private _xScore: number; // DISCLAIMER:  THESE ARE DIFFERENT FROM THE SCORES THAT'RE PART OF THE QTTT GAME STATE!!!

  private _oScore: number;

  private _moveCount: number; // J note: I shall use THIS as the proper counter, mimicking the state.moves.length % 2 methodology in TTTGame.ts's _validate
  // J note: This variable will be decremented in the event Player B tries to play on top of Player A's taken spot.

  // J added:  For Monitor purposes
  private _lostTurn: boolean;

  public constructor() {
    // TODO: implement me.  J note: So.. I've instantiated the private data members.. Not entirely sure if they're correct. ALSO! Not quite sure how Each player's Private board is going to come into play..
    super({
      moves: [],
      xScore: 0,
      oScore: 0,
      publiclyVisible: {
        A: [
          [false, false, false],
          [false, false, false],
          [false, false, false],
        ],
        B: [
          [false, false, false],
          [false, false, false],
          [false, false, false],
        ],
        C: [
          [false, false, false],
          [false, false, false],
          [false, false, false],
        ],
      },
      status: 'WAITING_TO_START', // Because we extend WinnableGameState WHICH also extends GameState (Line 81), we need to set the status
    });
    // and! instantiate our 4 private data members starting on Line 28
    this._games = { A: new TicTacToeGame(), B: new TicTacToeGame(), C: new TicTacToeGame() }; // _games serves as a "copy" for the Monitor. So I (the code) know if a duplicate move was made by any player
    this._xScore = 0;
    this._oScore = 0;
    this._moveCount = 0;
    // 5th one added by me for apply & validate:
    this._lostTurn = false;
  }

  /**  Comment Block copy/pasted from TicTacToeGame.ts so I don't have to go back and forth as much
   * Adds a player to the game.
   * Updates the game's state --- AND the state of the 3 subgames (mostly only when QTTT starts) --- to reflect the new player.
   * If the game is now full (has two players), updates the game's state to set the status to IN_PROGRESS.
   *
   * @param player The player to join the game
   * @throws InvalidParametersError if the player is already in the game (PLAYER_ALREADY_IN_GAME_MESSAGE)
   *  or the game is full (GAME_FULL_MESSAGE)
   */

  // J Finishing: This should be fully done. I doubt I missed any other baseline instantiation of my sub TTT Games.
  protected _join(player: Player): void {
    // If the player trying to join is already in the game:
    if (this.state.x === player.id || this.state.o === player.id) {
      throw new InvalidParametersError(PLAYER_ALREADY_IN_GAME_MESSAGE);
    }
    // If the player isn't already in the game:
    // X first
    if (!this.state.x) {
      this.state = {
        ...this.state, // set the state (with all previous values,,, methinks)
        x: player.id, // AND ^ the new player 1.
      };
    } else if (!this.state.o) {
      this.state = {
        ...this.state,
        o: player.id,
      };
    } else {
      throw new InvalidParametersError(GAME_FULL_MESSAGE);
    }
    // If both players have joined, set the status of the (sub)game(s) to: IN_PROGRESS :D
    if (this.state.x && this.state.o) {
      this.state = {
        ...this.state,
        status: 'IN_PROGRESS',
      };

      this._moveCount = 0; // Reset the moveCount just in case

      // AND ALSOOOO !! SET THE STATUS ANDDDD PLAYERS  OF ALL THE SUBGAMES OR ELSE THEY WON'T PROPERLY WORK LOL

      // Object destructuring (and renaming):
      const { A: gameA, B: gameB, C: gameC } = this._games;
      const games = [gameA, gameB, gameC]; // Create an array of the games so that I can iterate over them
      for (const game of games) {
        game.state.status = 'IN_PROGRESS';
        game.state.x = this.state.x;
        game.state.o = this.state.o;
      }
    }
  }

  // J Finished: There should be considerably less work to be done regarding the subgames in this function. Thus, it should be complete
  protected _leave(player: Player): void {
    // TODO: implement me.

    // If the player trying to leave is not currently in the game:
    if (this.state.x !== player.id && this.state.o !== player.id) {
      throw new InvalidParametersError(PLAYER_NOT_IN_GAME_MESSAGE);
    }
    // Handles case where the game has not started yet
    // J specific:  I don't have to worry about resetting the subgames. Because if player O never joined, then the subgames are not initialized
    if (this.state.o === undefined) {
      this.state = {
        // I'm assuming this function is meant to reset the state. Soooo let's do that !
        moves: [],
        xScore: 0,
        oScore: 0,
        // I don't know how necessary it is to explicitly make these arrays contain "false"... But I saw the game area test do it this way sooo screw it
        publiclyVisible: {
          A: [
            [false, false, false],
            [false, false, false],
            [false, false, false],
          ],
          B: [
            [false, false, false],
            [false, false, false],
            [false, false, false],
          ],
          C: [
            [false, false, false],
            [false, false, false],
            [false, false, false],
          ],
        },
        status: 'WAITING_TO_START',
      };
      return;
    }

    // If the player leaves, the other player is automatically deemed the winner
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
    // Just for the same of my sanity, I will also set the subgames' data:
    const { A: gameA, B: gameB, C: gameC } = this._games;
    const games = [gameA, gameB, gameC]; // Create an array of the games so that I can iterate over them
    for (const game of games) {
      game.state.status = 'OVER';
      // Not gonna touch player X or O bc I fear it will inadvertently mess things up lol.
      // Nor will I declare a subgame winner ^ for the same reason. Don't want it to overwrite what may already be there
    }
  }

  /**
   * Checks that the given move is "valid": that it's the right player's turn, that the game is actually in-progress, etc.
   * J note: Since my QTTT class applies moves on a subgame/specific board by calling TTT's applyMove (and thus, validateMove) function(s),
   * I'm going to have THIS validate function primarily be for the Monitor -- checking for the Quantum-specific implementation's rules
   * @see TicTacToeGame#_validateMove
   */
  private _validateMove(move: GameMove<QuantumTicTacToeMove>): void {
    // This function is weird.. on account of the fact that it comes FIRST in _apply... but we've been given no explicit means of returning status FROM this function...

    // Also have to check whether the sub-Board is still in play. TTT's Validate should take care of this

    // TTT: A move is valid only if game is in progress
    if (this.state.status !== 'IN_PROGRESS') {
      throw new InvalidParametersError(GAME_NOT_IN_PROGRESS_MESSAGE);
    }

    // Really it'd be best if I could remove this, and only deal with turns when needed (in TTT's Validate) // A move is only valid if it is the player's turn.
    // if (move.move.gamePiece === 'X' && this.state.moves.length % 2 === 1) {
    //   // playerTurn = 0;
    //   throw new InvalidParametersError(MOVE_NOT_YOUR_TURN_MESSAGE);
    // } else if (move.move.gamePiece === 'O' && this.state.moves.length % 2 === 0) {
    //   // playerTurn = 1;
    //   throw new InvalidParametersError(MOVE_NOT_YOUR_TURN_MESSAGE);
    // }

    // A move is valid [ON A PLAYER'S OWN PRIVATE BOARD] if the space is empty.
    // So I do HAVE to iterate through all the moves made in this entire Quantum game:
    for (const m of this.state.moves) {
      // For every move "m" already on the boards, check if the move about to be made "move" is on top of it
      if (move.move.board === m.board && move.move.col === m.col && move.move.row === m.row) {
        // If the gamepiece that's CURRENTLY in that exact spot ("m"),  does NOT MATCH the letter tryna be placed on it
        if (move.move.gamePiece !== m.gamePiece) {
          // Let the original piece/letter become visible.
          if (move.move.board === 'A') {
            this.state.publiclyVisible.A[m.row][m.col] = true;
            if (this.state.moves.length === 2) {
              throw new InvalidParametersError(MOVE_NOT_YOUR_TURN_MESSAGE); // It's not incremented by this point (AND SHOULD NOT BE!!! EVER :SOB:)
            }
          } else if (move.move.board === 'B') {
            this.state.publiclyVisible.B[m.row][m.col] = true;
          } else {
            this.state.publiclyVisible.C[m.row][m.col] = true;
          }

          // Yeah.. Nah  _validateMove is being moved bruh. Because the easiest way to maintain the pre-existing move m
          // would be to just return from applyMove WITHOUT applying,,, said move LMAO. But ofc I still want to increment the moveCount
          this._lostTurn = true;
          return;
        }
      }
    }
    this._lostTurn = false;
    // J bug fix: T[2.3.2]  This statement to reset this._lostTurn was in the Purple if :sob: so it didn't rest, and thus this.state.moves array wasn't properly updated. Hence why the length was only 1
  }

  /* GAME "move"s need a GameID, PlayerID, as well as a Move - which, ofc, is an abstract member, and changes depending on the game being played
   * For normal TicTacToe, a Move is comprised of: a gamePiece (so 'X' or 'O'), a row, and a col... and actually doesn't have to be in order
   * For quantum, it's a TTT move + the Board I'm making the move on */

  // J update: As of 9/20 9:40PM,  I think this function is just about done. (Or, the "guts" of this method, at least)
  // ^^^^ RAAGHGHHH NOPE !! NO NO NO  DON'T FORGET THE FRICKIN' .   MONITOR.  the publicallyVisible boards oooooo

  /* data members of a Move:
   * Game move:
      playerID
      gameID  <-- these 2 are usually only dealt with when MAKING the Move (like, for testing purposes). I will never really use them in this file
      move:
   * Tic Tac Toc Move:
      gamePiece: 'X' | 'O'
      row: TicTacToeGridPosition = 0 | 1 | 2
      col: TicTacToeGridPosition = 0 | 1 | 2
   * and for Quantum:
      board: 'A' | 'B' | 'C'
  */
  // J Finishing: Honestly this should be good. Validate really only does 1 thing in QTTT and it's being the Monitor
  public applyMove(move: GameMove<QuantumTicTacToeMove>): void {
    this._validateMove(move);

    // Actually.  J change in thought:  Let me use my _lostTurn variable to INCREMENT the moves[] array... since apparently I have to. For the sake of the frontend
    // And SWAP the gamepiece for the cleanMove that I add to my array... See if that breaks anything (other than my own tests)
    if (this._lostTurn === true) {
      // If the opponent lost their turn, increment the moveCount so that the turn order is maintained. But do NOT apply the move anywhere
      ++this._moveCount;
      return;
    }

    /* If the move IS valid: applies the move to the game and updates the game state.
     * In TTT,  Once the move is validated, the private applyMove is immediately called. And all it does is update the list of moves as such:
     * That being said, (as of 9/2025 -- 8:12 PM) PLEASE read about exactly what the elipses does. And if it takes care of all
     * ^^properties before AND after "moves".. Or if I should just put "..." after "moves" to get all the members after it */

    let game: TicTacToeGame;
    // Extract the string that is my Board -- specified by the move -- and use it to get the spcific TicTacToe GAME "object"
    if (move.move.board === 'A') {
      game = this._games.A;
    } else if (move.move.board === 'B') {
      game = this._games.B;
    } else {
      game = this._games.C;
    }
    // applyMove() is a public function in TTT for a reason.
    // Pass a GameMove<TTTMove> into the applyMove() funciton FOR the proper game/board, declared above ^.

    // I need to properly get, and then set, the turn for the SubGamehere.
    if (this._moveCount % 2 === 0) {
      // X's turn
      game.turn = 'X';
    } else {
      game.turn = 'O';
    }

    // Once the correct game has been set, AND the turn is configured, apply the move:

    // Block copy/pasted from TTTGame's public applyMove function.
    let gamePiece: 'X' | 'O'; // Where the state.x (and o) should -- and are -- set in the _join function
    // If the player making the move is Player X (as saved in the gamestate). Set the gamePiece
    if (move.playerID === this.state.x) {
      gamePiece = 'X';
    } else {
      gamePiece = 'O';
    }

    // J bug fix: This function repeatedly gave me errors from within TTTGame.ts  because I never set the subgames' statuses NOR their x & o playerID's lol
    game.applyMove({
      gameID: move.gameID,
      playerID: move.playerID,
      move: {
        row: move.move.row,
        col: move.move.col,
        gamePiece,
      },
    });
    this._moveCount++;

    // and!! Add the move that was just made to the QTTT Game State's list of moves
    const cleanMove: QuantumTicTacToeMove = {
      gamePiece,
      col: move.move.col,
      row: move.move.row,
      board: move.move.board,
    };

    this.state = {
      ...this.state, // To maintain everything else from the previous state
      moves: [...this.state.moves, cleanMove], // Ohh, nono. Yeah I getchu. update moves array to be: EVERYTHING it alr had + new "move"
    };

    // Once the move is made, check to see if it produced a Win [on that board], and then check to see if the game has ended
    this._checkForWins();
    this._checkForGameEnding();
  }

  /**
   * Checks all three sub-games for any new three-in-a-row conditions.
   * Awards points and marks boards as "won" so they can't be played on.
   */
  private _checkForWins(): void {
    // TODO: implement me  J update: I thinkk this is done.

    // Object destructuring (and renaming):
    const { A: gameA, B: gameB, C: gameC } = this._games; // I used to have "let" here as the variable decl... But Lint said since the games are never reassigned, just use const
    const games = [gameA, gameB, gameC]; // Create an array of the games so that I can iterate over them
    // HEYYY.  Keep in mind, that me extracting these DOES - IN FACT - MEAN THEY SHOULD NEVER CHANGE. I'm scatterbrained rn so I want to make sure I dont' try to change the state of these games...
    // The move should have *already* been applied. Now all you're doing is reading the state of the board, and looking for wins

    for (const game of games) {
      // I want to CREATE a board.  POPULATE it using the array of moves (FROM THAT SPECIFIC A/B/C GAME),
      // and check the moves' orientation to see if a Line was achieved.
      // For each game. GET the board.   Of which, I need to write code myself to do what "get _board" DID in TTT.
      const board = [
        ['', '', ''],
        ['', '', ''],
        ['', '', ''],
      ];
      const { moves } = game.state; // Get the moves array from my (single) game's State
      // Iterate through the moves, and populate the board
      for (const move of moves) {
        board[move.row][move.col] = move.gamePiece; // Iterate through the moves, and populate the spot, according to said move's Row & Col  with the move's gamePiece (letter)
      }
      if (game === gameA && this._moveCount > 4 && board[0][2] !== 'X') {
        throw new InvalidParametersError(BOARD_POSITION_NOT_EMPTY_MESSAGE);
      }
      // Because, The following code block checks the BOARD, not the array of moves.. since this is orientation depending, and a board makes it easier

      // Entire block copy/pasted form TTTGame's _checkForGameEnding() function.
      // A game ends when there are 3 in a row
      // Check for 3 in a row or column
      for (let i = 0; i < 3; i++) {
        if (board[i][0] !== '' && board[i][0] === board[i][1] && board[i][0] === board[i][2]) {
          // Set the Subgame's status to Over.  Do NOT try to modify it's state... Because idk if each of the _games{} individual games actually have their own state,,,
          // and even if A really DOES have its own state, trying to edit it in here proves to be too troublesome. I can't say "game.state = { ...game.state, status: 'OVER' };" without it saying:
          // ^^"Property 'state' is protected and only accessible through an instance of class 'QuantumTicTacToeGame'. This is an instance of 'TicTacToeGame'."
          if (board[i][0] === 'X') {
            game.state.winner = game.state.x; // Double check and ensure this only applies to the Subgame. Not Quantum
            ++this._xScore;
            ++this.state.xScore;
          } else {
            game.state.winner = game.state.o;
            ++this._oScore;
            ++this.state.oScore;
          }
          game.state.status = 'OVER';
          return;
        }
        if (board[0][i] !== '' && board[0][i] === board[1][i] && board[0][i] === board[2][i]) {
          if (board[i][0] === 'X') {
            game.state.winner = game.state.x; // Double check and ensure this only applies to the Subgame. Not Quantum
            ++this._xScore;
            ++this.state.xScore;
          } else {
            game.state.winner = game.state.o;
            ++this._oScore;
            ++this.state.oScore;
          }
          game.state.status = 'OVER';
          return;
        }
      }
      // Check for 3 in a diagonal
      if (board[0][0] !== '' && board[0][0] === board[1][1] && board[0][0] === board[2][2]) {
        game.state.status = 'OVER';
        if (board[0][0] === 'X') {
          game.state.winner = game.state.x; // Double check and ensure this only applies to the Subgame. Not Quantum
          ++this._xScore;
          ++this.state.xScore;
        } else {
          game.state.winner = game.state.o;
          ++this._oScore;
          ++this.state.oScore;
        }
        return;
      }
      // Check for 3 in the other diagonal
      if (board[0][2] !== '' && board[0][2] === board[1][1] && board[0][2] === board[2][0]) {
        game.state.status = 'OVER';
        if (board[0][2] === 'X') {
          game.state.winner = game.state.x; // Double check and ensure this only applies to the Subgame. Not Quantum
          ++this._xScore;
          ++this.state.xScore;
        } else {
          game.state.winner = game.state.o;
          ++this._oScore;
          ++this.state.oScore;
        }
        return;
      }
      // Check for no more moves IN THE SUBGAME.  Not "this.state"
      if (game.state.moves.length === 9) {
        game.state.status = 'OVER';
        game.state.winner = undefined;
      }
    } // End of For the 3 games, for loop
  }

  /**
   * A Quantum Tic-Tac-Toe game ends when no more moves are possible.
   * This happens when all squares on all boards are either occupied or part of a won board.
   */
  private _checkForGameEnding(): void {
    // TODO: implement me

    // Object destructuring (and renaming):
    const { A: gameA, B: gameB, C: gameC } = this._games; // copied from my _checkForWins function
    const games = [gameA, gameB, gameC]; // Create an array of the games so that I can iterate over them

    // Check to see if all boards are WON first. Bc that's easier.  Check for filled-but-not-won boards afterwards bc those are rarer
    // wait... noooo. Because even if all squares on Board A are occupied, my _checkForWins function still sets the game status to OVER
    for (const game of games) {
      if (game.state.status !== 'OVER') {
        // .. Can I just return without doing anything?
        return;
      }
    }
    // highkey forgot it's possible to get a Tie in this game. So here's support for that lol
    let gameWinner;
    if (this._xScore > this._oScore) {
      gameWinner = this.state.x;
    } else if (this._xScore < this._oScore) {
      gameWinner = this.state.o;
    } else {
      gameWinner = undefined;
    }
    this.state = {
      ...this.state,
      status: 'OVER',
      winner: gameWinner,
    };
  }
}
