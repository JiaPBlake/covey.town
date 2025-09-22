import { createPlayerForTesting } from '../../TestUtils';
import {
  GAME_FULL_MESSAGE,
  GAME_NOT_IN_PROGRESS_MESSAGE,
  BOARD_POSITION_NOT_EMPTY_MESSAGE,
  MOVE_NOT_YOUR_TURN_MESSAGE,
  PLAYER_ALREADY_IN_GAME_MESSAGE,
  PLAYER_NOT_IN_GAME_MESSAGE,
} from '../../lib/InvalidParametersError';
import Player from '../../lib/Player';
import { GameMove, QuantumTicTacToeMove } from '../../types/CoveyTownSocket';
import QuantumTicTacToeGame from './QuantumTicTacToeGame';

// I'm gonna give the Test T#.# numbers (from TTTGame.test.ts) my own definition:
/* T1 will be for the _join  and _leave functions
   -  T1.1
   -  T1.2
 * T2 will be for the applyMove() function
   -  T2.0 will be for when the game is not in progress
   -  T2.1 will be for positive (accepted) behavior
   -  T2.2 will be for error-throwing functionalities; Any form of invalid move:
      - Trying to move when the Game is NOT in progress (before, after);
      - Spot is not empty
      - Not your turn
      - etc.
  * T3 will be for Quantum movement
 */

describe('QuantumTicTacToeGame', () => {
  let game: QuantumTicTacToeGame;
  let player1: Player;
  let player2: Player;
  // J added:
  let interactableUpdateSpy: jest.SpyInstance;

  beforeEach(() => {
    game = new QuantumTicTacToeGame();
    player1 = createPlayerForTesting();
    player2 = createPlayerForTesting();

    // J added:
    // @ts-expect-error - private property
    interactableUpdateSpy = jest.spyOn(game, '_checkForWins');
  });

  describe('_join', () => {
    // J added: copied the test block for _join as well :3  (I started with _leave) and I am elated to know all of these work as well!
    describe('[T1.1] _join', () => {
      it('should throw an error if the player is already in the game', () => {
        game.join(player1);
        expect(() => game.join(player1)).toThrowError(PLAYER_ALREADY_IN_GAME_MESSAGE);
        game.join(player2);
        expect(() => game.join(player2)).toThrowError(PLAYER_ALREADY_IN_GAME_MESSAGE);
      });
      it('should throw an error if the game is full', () => {
        const player3 = createPlayerForTesting();
        game.join(player1);
        game.join(player2);

        expect(() => game.join(player3)).toThrowError(GAME_FULL_MESSAGE);
      });
      describe('When the player can be added', () => {
        it('makes the first player X and initializes the state with status WAITING_TO_START', () => {
          game.join(player1);
          expect(game.state.x).toEqual(player1.id);
          expect(game.state.o).toBeUndefined();
          expect(game.state.moves).toHaveLength(0);
          expect(game.state.status).toEqual('WAITING_TO_START');
          expect(game.state.winner).toBeUndefined();
        });
        describe('When the second player joins', () => {
          beforeEach(() => {
            game.join(player1);
            game.join(player2);
          });
          it('makes the second player O', () => {
            expect(game.state.x).toEqual(player1.id);
            expect(game.state.o).toEqual(player2.id);
          });
          it('sets the game status to IN_PROGRESS', () => {
            expect(game.state.status).toEqual('IN_PROGRESS');
            expect(game.state.winner).toBeUndefined();
            expect(game.state.moves).toHaveLength(0);
          });
        });
      });
    });

    // Testing code that was given as part of the original repo below:
    it('should add the first player as X', () => {
      game.join(player1);
      expect(game.state.x).toBe(player1.id);
      expect(game.state.o).toBeUndefined();
      expect(game.state.status).toBe('WAITING_TO_START');
    });
  });

  describe('_leave', () => {
    // J added: uhhh copied the test block for _leave from TTTGame.test  teehee. My code passes all these so far!! So at least I didn't break any basic code :)
    describe('[T1.2] _leave', () => {
      it('should throw an error if the player is not in the game', () => {
        expect(() => game.leave(createPlayerForTesting())).toThrowError(PLAYER_NOT_IN_GAME_MESSAGE);
        // TODO weaker test suite only does one of these - above or below  J note: This one is stronggg so it tests both possibilities !
        const player = createPlayerForTesting();
        game.join(player);
        expect(() => game.leave(createPlayerForTesting())).toThrowError(PLAYER_NOT_IN_GAME_MESSAGE);
      });
      describe('when the player is in the game', () => {
        describe('when the game is in progress, it should set the game status to OVER and declare the other player the winner', () => {
          test('when x leaves', () => {
            game.join(player1);
            game.join(player2);
            expect(game.state.x).toEqual(player1.id);
            expect(game.state.o).toEqual(player2.id);

            game.leave(player1);

            expect(game.state.status).toEqual('OVER');
            expect(game.state.winner).toEqual(player2.id);
            expect(game.state.moves).toHaveLength(0);

            expect(game.state.x).toEqual(player1.id);
            expect(game.state.o).toEqual(player2.id);
          });
          test('when o leaves', () => {
            game.join(player1);
            game.join(player2);
            expect(game.state.x).toEqual(player1.id);
            expect(game.state.o).toEqual(player2.id);

            game.leave(player2);

            expect(game.state.status).toEqual('OVER');
            expect(game.state.winner).toEqual(player1.id);
            expect(game.state.moves).toHaveLength(0);

            expect(game.state.x).toEqual(player1.id);
            expect(game.state.o).toEqual(player2.id);
          });
        });
        it('when the game is not in progress, it should set the game status to WAITING_TO_START and remove the player', () => {
          game.join(player1);
          expect(game.state.x).toEqual(player1.id);
          expect(game.state.o).toBeUndefined();
          expect(game.state.status).toEqual('WAITING_TO_START');
          expect(game.state.winner).toBeUndefined();
          game.leave(player1);
          expect(game.state.x).toBeUndefined();
          expect(game.state.o).toBeUndefined();
          expect(game.state.status).toEqual('WAITING_TO_START');
          expect(game.state.winner).toBeUndefined();
        });
      });
    });

    // Testing code that was given as part of the original repo below:
    describe('when two players are in the game', () => {
      beforeEach(() => {
        game.join(player1);
        game.join(player2);
      });

      it('should set the game to OVER and declare the other player the winner', () => {
        game.leave(player1);
        expect(game.state.status).toBe('OVER');
        expect(game.state.winner).toBe(player2.id);
      });
    });
  });

  describe('applyMove', () => {
    let moves: QuantumTicTacToeMove[] = []; // For: describe: when given a valid move
    // The makeMove function that was given to us in this test suite: For simply syntax making moves for testing purposes
    // DISCLAIMER: CALLS game.applyMove FOR YOU!!!
    const makeMove = (player: Player, board: 'A' | 'B' | 'C', row: 0 | 1 | 2, col: 0 | 1 | 2) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const move: GameMove<any> = {
        playerID: player.id,
        gameID: game.id,
        move: { board, row, col },
      };
      game.applyMove(move);
    };

    // J test added:
    describe('[T2.0] when the game is not in progress ', () => {
      it('should throw an error if a move is attempted', () => {
        game.join(player1);
        expect(() => makeMove(player1, 'A', 0, 0)).toThrowError(GAME_NOT_IN_PROGRESS_MESSAGE);
      });
    });

    // J test added:
    describe('[T2.1] when the game is in progress', () => {
      beforeEach(() => {
        game.join(player1); // This line and the next were part of the test suite given to us
        game.join(player2);
        expect(game.state.status).toEqual('IN_PROGRESS');
      });

      // J test added:  [T2.1.0]
      it('should begin with an empty move array', () => {
        expect(game.state.moves.length).toBe(0);
      });

      // !!! --- Test (I don't feel like writing)
      // The Publicly visible boards should all be false,, but I highkey don't wanna write code to test that :sob:
      //

      // T[2.2.1] -- Whose piece? Based on turn
      // J note:  What this means is that regardless of the letter entered as the gamePiece.. if Player 1 moves on their turn, it SHOULD be set to an 'X'
      it('should rely on the player ID to determine whose turn it is', () => {
        // Not making use of the makeMove function, because the point of this test is: Feeding in mismatching Player & gamePiece
        expect(() =>
          game.applyMove({
            gameID: game.id,
            playerID: player2.id,
            move: {
              row: 0,
              col: 0,
              gamePiece: 'X',
              board: 'A',
            },
          }),
        ).toThrowError(MOVE_NOT_YOUR_TURN_MESSAGE);
        expect(() =>
          game.applyMove({
            gameID: game.id,
            playerID: player1.id,
            move: {
              row: 0,
              col: 0,
              gamePiece: 'O',
              board: 'A',
            },
          }),
        ).not.toThrowError(MOVE_NOT_YOUR_TURN_MESSAGE);
      });
      // T[2.2.2] -- Making a move -Turn Order
      it('should throw an error if the move is out of turn for the player ID', () => {
        expect(() =>
          game.applyMove({
            gameID: game.id,
            playerID: player2.id,
            move: {
              row: 0,
              col: 0,
              gamePiece: 'X',
              board: 'A',
            },
          }),
        ).toThrowError(MOVE_NOT_YOUR_TURN_MESSAGE);
        makeMove(player1, 'A', 0, 0);
        // This line should proceed with no errors. (It does.)
        expect(() => makeMove(player1, 'A', 0, 1)).toThrowError(MOVE_NOT_YOUR_TURN_MESSAGE);
        // Following comment copy/pasted from TTTGame.test:
        // TODO this is a tricky one - the weaker test suite doesn't check that the player 2's move is out of turn after their first move
        makeMove(player2, 'A', 0, 2);
        expect(() => makeMove(player2, 'A', 2, 1)).toThrowError(MOVE_NOT_YOUR_TURN_MESSAGE);
      });
      // T[2.2.3] -- Spot occupied
      // J note: normal TTT behavior (SAME PLAYER)
      it('should throw an error if the move is on an occupied space [same player]', () => {
        const row = 0;
        const col = 0;
        game.applyMove({
          gameID: game.id,
          playerID: player1.id,
          move: {
            row,
            col,
            gamePiece: 'X',
            board: 'A',
          },
        });
        expect(() =>
          game.applyMove({
            gameID: game.id,
            playerID: player1.id,
            move: {
              row,
              col,
              gamePiece: 'X',
              board: 'A',
            },
          }),
        ).toThrowError(BOARD_POSITION_NOT_EMPTY_MESSAGE);
      });

      // T[2.2.4] -- If invalid move, do not close off spot (why would you even do this,, the behavior this is testing is just highly common sense imo)
      it('should not prevent the reuse of a space after an invalid move on it', () => {
        // woah .  hold on I'm gonna keep the big block here instead of replacing it with makeMove,,
        // because I just peeped the syntax is slightly weird (peep the extra set of yellow {} ), and it intruiges me.
        expect(() => {
          // O tries to move first.
          game.applyMove({
            gameID: game.id,
            playerID: player2.id,
            move: {
              row: 1,
              col: 1,
              gamePiece: 'O',
              board: 'A',
            },
          });
        }).toThrowError(MOVE_NOT_YOUR_TURN_MESSAGE);
        // But regardless, after throwing the error, X should be able to place on that same spot
        makeMove(player1, 'A', 1, 1);
      });

      // T[2.3.1] --- Superposition
      // J note: QUANTUM DIFFERENCE.  Because this is quantum TTT. If player2 makes a move on, SPECIFICALLY a Player 1 occupied space...
      // It should NOT THROW AN ERROR. It should show the piece on the publically visible board
      it('should NOT throw an error if Player2 makes a move on a Player1 taken space', () => {
        const row = 0;
        const col = 0;
        game.applyMove({
          gameID: game.id,
          playerID: player1.id,
          move: {
            row,
            col,
            gamePiece: 'X',
            board: 'A',
          },
        });
        expect(() =>
          game.applyMove({
            gameID: game.id,
            playerID: player2.id,
            move: {
              row,
              col,
              gamePiece: 'O',
              board: 'A',
            },
          }),
        ).not.toThrowError(BOARD_POSITION_NOT_EMPTY_MESSAGE);
        // instead of throwing the error, the spot on the Public Board should be Visible (true)
        expect(game.state.publiclyVisible.A[row][col]).toBe(true);
      });
      // T[2.3.2] --- Superposition maintaining turn order / state.moves array
      // J note: QUANTUM DIFFERENCE: Here, by "invalid move", it means overlapping. But that's not how it works in Quantum. It SHOULD change whose turn it is
      it('should change whose turn it is, but not add the move when an invalid move is made', () => {
        // X valid
        game.applyMove({
          gameID: game.id,
          playerID: player1.id,
          move: {
            row: 1,
            col: 1,
            gamePiece: 'X',
            board: 'A',
          },
        });
        expect(game.state.moves).toHaveLength(1);
        // O invalid (super-pos). So no error. but state.moves.length === 1
        expect(() => {
          game.applyMove({
            gameID: game.id,
            playerID: player2.id,
            move: {
              row: 1,
              col: 1,
              gamePiece: 'O',
              board: 'A',
            },
          });
        }).not.toThrowError(BOARD_POSITION_NOT_EMPTY_MESSAGE);
        expect(game.state.publiclyVisible.A[1][1]).toBe(true);
        expect(game.state.moves).toHaveLength(1);

        // X valid... state.moves.length SHOULD BE 2 !!!!!
        // J bug fix: It's because I didn't *properly* reset this._lostTurn. The reset line was inside of an IF conditional that wasn't triggering
        game.applyMove({
          gameID: game.id,
          playerID: player1.id,
          move: {
            row: 1,
            col: 2,
            gamePiece: 'X',
            board: 'A',
          },
        });
        expect(game.state.moves).toHaveLength(2);
      });
    });

    // J new: I JUST copy/pasted this from TTTGame.test -- as of 5:25PM (coming home from Archery). Gotta sort through this
    describe('when given a valid move', () => {
      let numMoves = 0;
      beforeEach(() => {
        player1 = createPlayerForTesting();
        player2 = createPlayerForTesting();
        numMoves = 0;
        moves = [];
        game.join(player1);
        game.join(player2);
        expect(game.state.status).toEqual('IN_PROGRESS');
      });
      function makeMoveAndCheckState(
        row: 0 | 1 | 2,
        col: 0 | 1 | 2,
        gamePiece: 'X' | 'O',
        expectedOutcome: 'WIN' | 'TIE' | undefined = undefined,
      ) {
        game.applyMove({
          gameID: game.id,
          playerID: gamePiece === 'X' ? player1.id : player2.id,
          move: {
            row,
            col,
            gamePiece,
          },
        });
        moves.push({ row, col, gamePiece });
        expect(game.state.moves).toHaveLength(++numMoves);
        for (let i = 0; i < numMoves; i++) {
          expect(game.state.moves[i]).toEqual(moves[i]);
        }
        if (expectedOutcome === 'WIN') {
          expect(game.state.status).toEqual('OVER');
          expect(game.state.winner).toEqual(gamePiece === 'X' ? player1.id : player2.id);
        } else if (expectedOutcome === 'TIE') {
          expect(game.state.status).toEqual('OVER');
          expect(game.state.winner).toBeUndefined();
        } else {
          expect(game.state.status).toEqual('IN_PROGRESS');
          expect(game.state.winner).toBeUndefined();
        }
      }
      it('[T2.1] should add the move to the game state', () => {
        makeMoveAndCheckState(1, 2, 'X');
      });
      it('[T2.1] should not end the game if the move does not end the game', () => {
        makeMoveAndCheckState(1, 2, 'X');
        makeMoveAndCheckState(1, 0, 'O');
        makeMoveAndCheckState(0, 2, 'X');
        makeMoveAndCheckState(2, 2, 'O');
        makeMoveAndCheckState(1, 1, 'X');
        makeMoveAndCheckState(2, 0, 'O');
      });
      // describe('[T2.3] when the move ends the game', () => {
      //   describe('it checks for winning conditions', () => {
      //     describe('a horizontal win', () => {
      //       test('x wins', () => {
      //         makeMoveAndCheckState(0, 0, 'X');
      //         makeMoveAndCheckState(1, 0, 'O');
      //         makeMoveAndCheckState(0, 1, 'X');
      //         makeMoveAndCheckState(1, 1, 'O');
      //         makeMoveAndCheckState(0, 2, 'X', 'WIN');
      //       });
      //       test('o wins', () => {
      //         makeMoveAndCheckState(0, 0, 'X');
      //         makeMoveAndCheckState(1, 0, 'O');
      //         makeMoveAndCheckState(0, 1, 'X');
      //         makeMoveAndCheckState(1, 1, 'O');
      //         makeMoveAndCheckState(2, 0, 'X');
      //         makeMoveAndCheckState(1, 2, 'O', 'WIN');
      //       });
      //     });
      //     describe('a vertical win', () => {
      //       test('x wins', () => {
      //         makeMoveAndCheckState(0, 0, 'X');
      //         makeMoveAndCheckState(0, 1, 'O');
      //         makeMoveAndCheckState(1, 0, 'X');
      //         makeMoveAndCheckState(1, 1, 'O');
      //         makeMoveAndCheckState(2, 0, 'X', 'WIN');
      //       });
      //       test('o wins', () => {
      //         makeMoveAndCheckState(0, 0, 'X');
      //         makeMoveAndCheckState(0, 1, 'O');
      //         makeMoveAndCheckState(1, 0, 'X');
      //         makeMoveAndCheckState(1, 1, 'O');
      //         makeMoveAndCheckState(2, 2, 'X');
      //         makeMoveAndCheckState(2, 1, 'O', 'WIN');
      //       });
      //     });
      //     describe('a diagonal win', () => {
      //       test('x wins', () => {
      //         makeMoveAndCheckState(0, 0, 'X');
      //         makeMoveAndCheckState(0, 1, 'O');
      //         makeMoveAndCheckState(1, 1, 'X');
      //         makeMoveAndCheckState(1, 2, 'O');
      //         makeMoveAndCheckState(2, 2, 'X', 'WIN');
      //       });
      //       test('o wins', () => {
      //         makeMoveAndCheckState(0, 1, 'X');
      //         makeMoveAndCheckState(0, 0, 'O');
      //         makeMoveAndCheckState(1, 0, 'X');
      //         makeMoveAndCheckState(1, 1, 'O');
      //         makeMoveAndCheckState(2, 0, 'X');
      //         makeMoveAndCheckState(2, 2, 'O', 'WIN');
      //       });
      //       test('other diagonal - x wins', () => {
      //         makeMoveAndCheckState(0, 2, 'X');
      //         makeMoveAndCheckState(0, 1, 'O');
      //         makeMoveAndCheckState(1, 1, 'X');
      //         makeMoveAndCheckState(1, 2, 'O');
      //         makeMoveAndCheckState(2, 0, 'X', 'WIN');
      //       });
      //       test('other diagonal - o wins', () => {
      //         makeMoveAndCheckState(0, 1, 'X');
      //         makeMoveAndCheckState(0, 2, 'O');
      //         makeMoveAndCheckState(1, 0, 'X');
      //         makeMoveAndCheckState(1, 1, 'O');
      //         makeMoveAndCheckState(2, 1, 'X');
      //         makeMoveAndCheckState(2, 0, 'O', 'WIN');
      //       });
      //     });
      //   });
      //   it('declares a tie if there are no winning conditions but the board is full', () => {
      //     makeMoveAndCheckState(0, 0, 'X');
      //     makeMoveAndCheckState(0, 1, 'O');
      //     makeMoveAndCheckState(0, 2, 'X');
      //     makeMoveAndCheckState(2, 0, 'O');
      //     makeMoveAndCheckState(1, 1, 'X');
      //     makeMoveAndCheckState(1, 2, 'O');
      //     makeMoveAndCheckState(1, 0, 'X');
      //     makeMoveAndCheckState(2, 2, 'O');
      //     makeMoveAndCheckState(2, 1, 'X', 'TIE');
      //   });
      // });
    });

    // J note: Please organize this :) thanks
    describe('when the game is in progress part 2', () => {
      // Testing code that was given as part of the original repo below:
      beforeEach(() => {
        game.join(player1); // This line and the next were part of the test suite given to us
        game.join(player2);
      });
      // **Be sure to remove this once you organize everything lmfao

      // J note: I wanna add this under the describe 'when given a valid move' to keep all positive (valid) behaviors in one spot
      it('should place a piece on an empty square', () => {
        makeMove(player1, 'A', 0, 0);
        // @ts-expect-error - private property
        expect(game._games.A._board[0][0]).toBe('X');
        expect(game.state.moves.length).toBe(1);
      });

      describe('scoring and game end', () => {
        it('should award a point when a player gets three-in-a-row', () => {
          // X gets a win on board A
          makeMove(player1, 'A', 0, 0); // X
          // @ts-expect-error - private property
          expect(game._games.A._board[0][0]).toBe('X');
          makeMove(player2, 'B', 0, 0); // O
          // @ts-expect-error - private property
          expect(game._games.B._board[0][0]).toBe('O');
          makeMove(player1, 'A', 0, 1); // X
          // @ts-expect-error - private property
          expect(game._games.A._board[0][1]).toBe('X');
          makeMove(player2, 'B', 0, 1); // O
          // @ts-expect-error - private property
          expect(game._games.B._board[0][1]).toBe('O');
          makeMove(player1, 'A', 0, 2); // X -> scores 1 point
          // @ts-expect-error - private property
          expect(game._games.A._board[0][2]).toBe('X');
          expect(interactableUpdateSpy).toHaveBeenCalledTimes(5);
          expect(game.state.xScore).toBe(1);
          expect(game.state.oScore).toBe(0);
        });
      });
    });
  }); // End of applyMove function.
});
