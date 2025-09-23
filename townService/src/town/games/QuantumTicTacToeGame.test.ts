import { createPlayerForTesting } from '../../TestUtils';
import {
  INVALID_MOVE_MESSAGE,
  GAME_FULL_MESSAGE,
  GAME_NOT_IN_PROGRESS_MESSAGE,
  // BOARD_POSITION_NOT_EMPTY_MESSAGE,
  MOVE_NOT_YOUR_TURN_MESSAGE,
  PLAYER_ALREADY_IN_GAME_MESSAGE,
  PLAYER_NOT_IN_GAME_MESSAGE,
} from '../../lib/InvalidParametersError';
import Player from '../../lib/Player';
import { GameMove, QuantumTicTacToeMove } from '../../types/CoveyTownSocket';
import QuantumTicTacToeGame from './QuantumTicTacToeGame';

// I'm gonna give the Test T#.# numbers (from TTTGame.test.ts) my own definition:
/* T1 will be for the _join  and _leave functions
   -  T1.1 -> _join
   -  T1.2 -> leave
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

      // T[2.1.1] -- Whose piece? Based on turn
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
      // T[2.1.2] -- Making a move -Turn Order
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
      // T[2.1.3] -- Spot occupied
      // J note: normal TTT behavior (SAME PLAYER)
      it('should throw an error if a player tries to play on their own piece', () => {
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
        ).toThrowError(INVALID_MOVE_MESSAGE); // J change: (Quantum specific) in TTT, this USED to be BOARD_POSITION_NOT_EMPTY_MESSAGE
      });

      // T[2.1.4] -- If invalid move, do not close off spot (why would you even do this,, the behavior this is testing is just highly common sense imo)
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

      // -----------------------------------
      // Because the code wants us to throw an error, this section of tests I made is not applicable. (lowkey didn't wrap my head around how errors worked. And so I thought the POINT was to not throw one when O lands on top of X, but I was mistaken)

      // T[2.3.1] --- Superposition
      // J note: QUANTUM DIFFERENCE.  Because this is quantum TTT. If player2 makes a move on, SPECIFICALLY a Player 1 occupied space...
      // It should NOT THROW AN ERROR. It should show the piece on the publically visible board
      /*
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
      // it('should change turn, but not add the move when an invalid move is made', () => {
      //   // X valid
      //   game.applyMove({
      //     gameID: game.id,
      //     playerID: player1.id,
      //     move: {
      //       row: 1,
      //       col: 1,
      //       gamePiece: 'X',
      //       board: 'A',
      //     },
      //   });
      //   expect(game.state.moves).toHaveLength(1);
      //   // O invalid (super-pos). So no error. but state.moves.length === 1
      //   expect(() => {
      //     game.applyMove({
      //       gameID: game.id,
      //       playerID: player2.id,
      //       move: {
      //         row: 1,
      //         col: 1,
      //         gamePiece: 'O',
      //         board: 'A',
      //       },
      //     });
      //   }).not.toThrowError(BOARD_POSITION_NOT_EMPTY_MESSAGE);
      //   expect(game.state.publiclyVisible.A[1][1]).toBe(true);
      //   expect(game.state.moves).toHaveLength(1);

      //   // X valid... state.moves.length SHOULD BE 2 !!!!!
      //   // J bug fix: It's because I didn't *properly* reset this._lostTurn. The reset line was inside of an IF conditional that wasn't triggering
      //   game.applyMove({
      //     gameID: game.id,
      //     playerID: player1.id,
      //     move: {
      //       row: 1,
      //       col: 2,
      //       gamePiece: 'X',
      //       board: 'A',
      //     },
      //   });
      //   expect(game.state.moves).toHaveLength(2);
      // });

      // Matter of fact. J change in thought: New test to replace the above, where the behavior of the moves[] array is in-line with the given code
      // Works. T[2.3.2] (ALT) --- Superposition maintaining turn order in the way they insist.
      it('[T2.3.2] should change turn, AND add the move when an invalid move is made', () => {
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
        // O invalid (super-pos). So no error. And actually increase state.moves[] array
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
        expect(game.state.moves).toHaveLength(2);

        // X valid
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
        expect(game.state.moves).toHaveLength(3);
      }); */

      // ----------------------------------------------------------------
    });

    // J new: I JUST copy/pasted this from TTTGame.test -- as of 5:25PM (coming home from Archery). Gotta sort through this
    describe('when given a valid move', () => {
      let numMoves = 0;
      beforeEach(() => {
        numMoves = 0;
        moves = [];
        game.join(player1);
        game.join(player2);
        expect(game.state.status).toEqual('IN_PROGRESS');
      });
      function makeMoveAndCheckList(
        row: 0 | 1 | 2,
        col: 0 | 1 | 2,
        gamePiece: 'X' | 'O',
        board: 'A' | 'B' | 'C',
        expectedOutcome: 'WIN' | 'TIE' | undefined = undefined,
      ) {
        // So first, the mMove&CheckS function applies the move to my Quantum game
        game.applyMove({
          gameID: game.id,
          playerID: gamePiece === 'X' ? player1.id : player2.id,
          move: {
            row,
            col,
            gamePiece,
            board,
          },
        });
        // Then, it adds the move I just made to my local (for testing purposes) array of moves
        moves.push({ row, col, gamePiece, board });
        // Checks both the length of my game's array AND its contents
        expect(game.state.moves).toHaveLength(++numMoves);
        for (let i = 0; i < numMoves; i++) {
          expect(game.state.moves[i]).toEqual(moves[i]);
        }
        // And then checks the status of the game... HOWEVER.  Quantum doesn't work this way.

        // instead, I should add a feature to check the SUBGAMES' states as well...
      }

      function checkStateOnBoard(
        gamePiece: 'X' | 'O',
        board: 'A' | 'B' | 'C',
        expectedOutcome: 'WIN' | 'TIE' | undefined = undefined,
      ) {
        if (expectedOutcome === 'WIN') {
          // @ts-expect-error - private property
          expect(game._games[board].state.status).toEqual('OVER');
          // Because it's not the status of my QUANTUM game... it's the status of the particular Subgame
          // expect(game.state.status); // commented out bc it's a left over line from copying TTTGame.test.ts

          // @ts-expect-error - private property
          expect(game._games[board].state.winner).toEqual(
            gamePiece === 'X' ? player1.id : player2.id,
          );
        } else if (expectedOutcome === 'TIE') {
          // @ts-expect-error - private property
          expect(game._games[board].state.status).toEqual('OVER');
          // @ts-expect-error - private property
          expect(game._games[board].state.winner).toBeUndefined();
        } else {
          // @ts-expect-error - private property
          expect(game._games[board].state.status).toEqual('IN_PROGRESS');
          // @ts-expect-error - private property
          expect(game._games[board].state.winner).toBeUndefined();
        }
      }
      // Test given to us from the repo:
      it('should place a piece on an empty square', () => {
        makeMove(player1, 'A', 0, 0);
        // @ts-expect-error - private property
        expect(game._games.A._board[0][0]).toBe('X');
        expect(game.state.moves.length).toBe(1);
      });

      it('[T2.1] should add the move to the game state', () => {
        makeMoveAndCheckList(1, 2, 'X', 'A');
      });
      it('[T2.1] should not end the game if the move does not end the game', () => {
        makeMoveAndCheckList(1, 2, 'X', 'A');
        makeMoveAndCheckList(1, 0, 'O', 'A');
        makeMoveAndCheckList(0, 2, 'X', 'A');
        makeMoveAndCheckList(2, 2, 'O', 'A');
        makeMoveAndCheckList(1, 1, 'X', 'A');
        makeMoveAndCheckList(2, 0, 'O', 'A');
      });
      // ^^^ Works
      describe('[T2.2] when the move ends the game [on a single board]', () => {
        // I need to implement Quantum-specific after this. Checking that xScore and oScore are calculated respectively
        describe('it checks for winning conditions (normal TTT)', () => {
          describe('a horizontal win', () => {
            test('x wins', () => {
              makeMoveAndCheckList(0, 0, 'X', 'A');
              makeMoveAndCheckList(1, 0, 'O', 'A');
              makeMoveAndCheckList(0, 1, 'X', 'A');
              makeMoveAndCheckList(1, 1, 'O', 'A');
              makeMoveAndCheckList(0, 2, 'X', 'A');
              checkStateOnBoard('X', 'A', 'WIN');
            });
            test('o wins', () => {
              makeMoveAndCheckList(0, 0, 'X', 'B');
              makeMoveAndCheckList(1, 0, 'O', 'B');
              makeMoveAndCheckList(0, 1, 'X', 'B');
              makeMoveAndCheckList(1, 1, 'O', 'B');
              makeMoveAndCheckList(2, 0, 'X', 'B');
              makeMoveAndCheckList(1, 2, 'O', 'B');
              checkStateOnBoard('O', 'B', 'WIN');
            });
          });
          describe('a vertical win', () => {
            test('x wins', () => {
              makeMoveAndCheckList(0, 0, 'X', 'C');
              makeMoveAndCheckList(0, 1, 'O', 'C');
              makeMoveAndCheckList(1, 0, 'X', 'C');
              makeMoveAndCheckList(1, 1, 'O', 'C');
              makeMoveAndCheckList(2, 0, 'X', 'C');
              checkStateOnBoard('X', 'C', 'WIN');
            });
            test('o wins', () => {
              makeMoveAndCheckList(0, 0, 'X', 'C');
              makeMoveAndCheckList(0, 1, 'O', 'C');
              makeMoveAndCheckList(1, 0, 'X', 'C');
              makeMoveAndCheckList(1, 1, 'O', 'C');
              makeMoveAndCheckList(2, 2, 'X', 'C');
              makeMoveAndCheckList(2, 1, 'O', 'C');
              checkStateOnBoard('O', 'C', 'WIN'); // This actually was failing because I didn't swap the i & 0 in the board[][] indexes for Vertical (column) wins :/ silly me
            });
          });
          describe('a diagonal win', () => {
            test('x wins', () => {
              makeMoveAndCheckList(0, 0, 'X', 'A');
              makeMoveAndCheckList(0, 1, 'O', 'A');
              makeMoveAndCheckList(1, 1, 'X', 'A');
              makeMoveAndCheckList(1, 2, 'O', 'A');
              makeMoveAndCheckList(2, 2, 'X', 'A');
              checkStateOnBoard('X', 'A', 'WIN');
            });
            test('o wins', () => {
              makeMoveAndCheckList(0, 1, 'X', 'A');
              makeMoveAndCheckList(0, 0, 'O', 'A');
              makeMoveAndCheckList(1, 0, 'X', 'A');
              makeMoveAndCheckList(1, 1, 'O', 'A');
              makeMoveAndCheckList(2, 0, 'X', 'A');
              makeMoveAndCheckList(2, 2, 'O', 'A');
              checkStateOnBoard('O', 'A', 'WIN');
            });
            test('other diagonal - x wins', () => {
              makeMoveAndCheckList(0, 2, 'X', 'B');
              makeMoveAndCheckList(0, 1, 'O', 'B');
              makeMoveAndCheckList(1, 1, 'X', 'B');
              makeMoveAndCheckList(1, 2, 'O', 'B');
              makeMoveAndCheckList(2, 0, 'X', 'B');
              checkStateOnBoard('X', 'B', 'WIN');
            });
            test('other diagonal - o wins', () => {
              makeMoveAndCheckList(0, 1, 'X', 'B');
              makeMoveAndCheckList(0, 2, 'O', 'B');
              makeMoveAndCheckList(1, 0, 'X', 'B');
              makeMoveAndCheckList(1, 1, 'O', 'B');
              makeMoveAndCheckList(2, 1, 'X', 'B');
              makeMoveAndCheckList(2, 0, 'O', 'B');
              checkStateOnBoard('O', 'B', 'WIN');
            });
          });
        });
        it('declares a tie if there are no winning conditions but the board is full', () => {
          makeMoveAndCheckList(0, 0, 'X', 'C');
          makeMoveAndCheckList(0, 1, 'O', 'C');
          makeMoveAndCheckList(0, 2, 'X', 'C');
          makeMoveAndCheckList(2, 0, 'O', 'C');
          makeMoveAndCheckList(1, 1, 'X', 'C');
          makeMoveAndCheckList(1, 2, 'O', 'C');
          makeMoveAndCheckList(1, 0, 'X', 'C');
          makeMoveAndCheckList(2, 2, 'O', 'C');
          makeMoveAndCheckList(2, 1, 'X', 'C');
          checkStateOnBoard('X', 'C', 'TIE');
          checkStateOnBoard('O', 'C', 'TIE');
        });
      });
    });

    // J note: I want this section of tests to be all the Quantum related ones (that aren't already up there ^^)
    describe('when the game is in progress [Quantum edition]', () => {
      // Testing code that was given as part of the original repo below:  (I have since repurposed this describe block)
      beforeEach(() => {
        game.join(player1);
        game.join(player2);
        expect(game.state.status).toEqual('IN_PROGRESS');
      });

      describe('scoring and game end', () => {
        // Old function: it('should award a point when a player gets three-in-a-row (X)', () => {
        // });
        // All possible (basic) winning combinations on a single board below for both X & O:
        /* test('should award a point when a player gets three-in-a-row (X - ROW)', () => {
          // X gets a win on board A
          makeMove(player1, 'A', 0, 0); // X
          makeMove(player2, 'B', 0, 0); // O
          makeMove(player1, 'A', 0, 1); // X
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
        test('should award a point when a player gets three-in-a-row (O - ROW)', () => {
          // X gets a win on board A
          makeMove(player1, 'B', 0, 0); // X
          makeMove(player2, 'A', 0, 0); // O
          makeMove(player1, 'B', 0, 1); // X
          makeMove(player2, 'A', 0, 1); // O
          makeMove(player1, 'C', 0, 0); // X
          // @ts-expect-error - private property
          expect(game._games.C._board[0][0]).toBe('X');
          makeMove(player2, 'A', 0, 2); // O -> scores 1 point
          // @ts-expect-error - private property
          expect(game._games.A._board[0][2]).toBe('O');
          expect(interactableUpdateSpy).toHaveBeenCalledTimes(6);
          expect(game.state.xScore).toBe(0);
          expect(game.state.oScore).toBe(1);
        });
        test('should award a point when a player gets three-in-a-row (X - COL)', () => {
          // X gets a win on board A
          makeMove(player1, 'A', 0, 0); // X
          makeMove(player2, 'B', 0, 0); // O
          makeMove(player1, 'A', 1, 0); // X
          makeMove(player2, 'B', 0, 1); // O
          makeMove(player1, 'A', 2, 0); // X -> scores 1 point
          // @ts-expect-error - private property
          expect(game._games.A._board[2][0]).toBe('X');
          expect(interactableUpdateSpy).toHaveBeenCalledTimes(5);
          expect(game.state.xScore).toBe(1);
          expect(game.state.oScore).toBe(0);
        });
        test('should award a point when a player gets three-in-a-row (O - COL)', () => {
          // X gets a win on board A
          makeMove(player1, 'B', 0, 0); // X
          makeMove(player2, 'A', 0, 0); // O
          makeMove(player1, 'B', 1, 0); // X
          makeMove(player2, 'A', 1, 0); // O
          makeMove(player1, 'C', 0, 0); // X
          makeMove(player2, 'A', 2, 0); // O -> scores 1 point
          // @ts-expect-error - private property
          expect(game._games.A._board[2][0]).toBe('O');
          expect(interactableUpdateSpy).toHaveBeenCalledTimes(6);
          expect(game.state.xScore).toBe(0);
          expect(game.state.oScore).toBe(1);
        });
        test('should award a point when a player gets three-in-a-row (X - DIAG \\ )', () => {
          // X gets a win on board A
          makeMove(player1, 'A', 0, 0); // X
          makeMove(player2, 'B', 0, 0); // O
          makeMove(player1, 'A', 1, 1); // X
          makeMove(player2, 'B', 0, 1); // O
          makeMove(player1, 'A', 2, 2); // X -> scores 1 point
          // @ts-expect-error - private property
          expect(game._games.A._board[2][2]).toBe('X');
          expect(interactableUpdateSpy).toHaveBeenCalledTimes(5);
          expect(game.state.xScore).toBe(1);
          expect(game.state.oScore).toBe(0);
        });
        test('should award a point when a player gets three-in-a-row (O - DIAG \\ )', () => {
          // O gets a win on board B
          makeMove(player1, 'A', 0, 0); // X
          makeMove(player2, 'B', 0, 0); // O
          makeMove(player1, 'B', 1, 2); // X
          makeMove(player2, 'B', 1, 1); // O
          makeMove(player1, 'C', 0, 0); // X
          makeMove(player2, 'B', 2, 2); // O -> scores 1 point
          // @ts-expect-error - private property
          expect(game._games.B._board[2][2]).toBe('O');
          expect(interactableUpdateSpy).toHaveBeenCalledTimes(6);
          expect(game.state.xScore).toBe(0);
          expect(game.state.oScore).toBe(1);
        });
        test('should award a point when a player gets three-in-a-row (X - DIAG / )', () => {
          // X gets a win on board A
          makeMove(player1, 'A', 0, 2); // X
          makeMove(player2, 'B', 0, 0); // O
          makeMove(player1, 'A', 1, 1); // X
          makeMove(player2, 'B', 0, 1); // O
          makeMove(player1, 'A', 2, 0); // X -> scores 1 point
          // @ts-expect-error - private property
          expect(game._games.A._board[0][2]).toBe('X');
          expect(interactableUpdateSpy).toHaveBeenCalledTimes(5);
          expect(game.state.xScore).toBe(1);
          expect(game.state.oScore).toBe(0);
        });
        test('should award a point when a player gets three-in-a-row (O - DIAG / )', () => {
          // O gets a win on board B
          makeMove(player1, 'A', 0, 0); // X
          makeMove(player2, 'B', 0, 2); // O
          makeMove(player1, 'B', 1, 2); // X
          makeMove(player2, 'B', 1, 1); // O
          makeMove(player1, 'C', 0, 0); // X
          makeMove(player2, 'B', 2, 0); // O -> scores 1 point
          // @ts-expect-error - private property
          expect(game._games.B._board[2][0]).toBe('O');
          expect(interactableUpdateSpy).toHaveBeenCalledTimes(6);
          expect(game.state.xScore).toBe(0);
          expect(game.state.oScore).toBe(1);
        }); */

        // ----------------------------------------------------------------
        // Quantum-related cases
        // ----------------------------------------------------------------

        it('should not allow moves on a board that has been won', () => {
          // X and O will both go a Column completion on board A. But player O should be stopped
          makeMove(player1, 'A', 0, 0); // X - mC 1
          makeMove(player2, 'A', 0, 2); // O - mC 2
          makeMove(player1, 'A', 1, 0); // X - mC 3
          makeMove(player2, 'A', 1, 2); // O - mC 4
          // @ts-expect-error - private property
          expect(game._games.A.state.status).not.toBe('OVER');
          expect(game.state.xScore).toBe(0);
          // @ts-expect-error - private property
          expect(game._moveCount).toBe(4);

          // I figured it out. It's because when I call TTT's applyMove - TTT's checkForWins turns the game OVER.
          //  So by the time MY check gets to it, it's already OVER. And if I put that So-long-as-NOT-OVER check in QTTT's checkWins (to prohibit double points), it won't increment points at all

          // Final, scoring move
          makeMove(player1, 'A', 2, 0); // X -> scores 1 point
          // @ts-expect-error - private property
          expect(game._xScore).toBe(1);
          expect(game.state.xScore).toBe(1);
          // @ts-expect-error - private property
          expect(game._games.A._board[0][0]).toBe('X');
          // @ts-expect-error - private property
          expect(game._games.A._board[1][0]).toBe('X');
          // @ts-expect-error - private property
          expect(game._games.A._board[2][0]).toBe('X');
          expect(interactableUpdateSpy).toHaveBeenCalledTimes(5);

          // @ts-expect-error - private property
          expect(game._games.A.state.status).toBe('OVER');

          expect(() => makeMove(player2, 'A', 2, 2)).toThrowError(INVALID_MOVE_MESSAGE); // O tries to make a move, but experiences the error
          // @ts-expect-error - private property
          expect(game._xScore).toBe(1);
          expect(game.state.xScore).toBe(1);
          expect(game.state.oScore).toBe(0);
        });

        it('should not award points for the same board twice', () => {
          // Play a game, where X wins board A,  and the rest of the moves are scattered
          makeMove(player1, 'A', 0, 0); // X - mC 1
          makeMove(player2, 'A', 0, 1); // O - mC 2
          makeMove(player1, 'A', 1, 2); // X - mC 3
          makeMove(player2, 'B', 1, 1); // O - mC 4
          makeMove(player1, 'A', 1, 1); // X - mC 5   // so it goes:   X  O  O
          makeMove(player2, 'A', 0, 2); // O - mC 6                    -  X  X
          // Board A should NOT be over by this point.                 -  -  X
          // @ts-expect-error - private property
          expect(game._games.A.state.status).not.toBe('OVER');

          makeMove(player1, 'A', 2, 2); // X - mC 7   // Board A SHOULD now be OVER. Which, in theory -- should no longer award points for that board
          // @ts-expect-error - private property
          expect(game._games.A.state.status).toBe('OVER');
          expect(game.state.xScore).toBe(1);
          makeMove(player2, 'C', 1, 0); // O - mC 8
          // Matter of fact.  Because of test 'should not allow moves on a board that has been won', Trying this next mc 9 should throw an error
          expect(() => makeMove(player1, 'A', 1, 0)).toThrowError(INVALID_MOVE_MESSAGE);
          expect(game.state.xScore).toBe(1); // but the score should not have changed
        });
        //

        it('should not end the game if only one board is over', () => {
          makeMove(player1, 'A', 0, 0); // X
          makeMove(player2, 'B', 0, 2); // O
          makeMove(player1, 'A', 1, 0); // X
          makeMove(player2, 'B', 0, 1); // O
          makeMove(player1, 'A', 2, 0); // X -> scores 1 point on A
          expect(game.state.xScore).toBe(1);
          expect(game.state.oScore).toBe(0);
          expect(game.state.status).toBe('IN_PROGRESS');
          makeMove(player2, 'B', 0, 0); // O -> scores 1 point on B
          expect(game.state.oScore).toBe(1);
          expect(game.state.status).toBe('IN_PROGRESS');
        });
      }); // End of (really big) describe 'scoring and game end'
      describe('when superposition (collision) occurs', () => {
        it('should handle a collision by losing the second players turn', () => {
          expect(game.state.moves).toHaveLength(0);
          makeMove(player1, 'A', 0, 0); // X
          makeMove(player2, 'B', 0, 0); // O
          makeMove(player1, 'A', 0, 1); // X
          // @ts-expect-error - private property
          expect(game._games.A._board[0][1]).toBe('X');
          expect(game.state.moves).toHaveLength(3);
          makeMove(player2, 'A', 0, 1); // O on X's most recent spot
          // @ts-expect-error - private property
          expect(game._games.A._board[0][1]).toBe('X'); // The board should STILL contain X
          expect(game.state.moves).toHaveLength(4);
        });
        test('should update the publicly visible array upon collision', () => {
          expect(game.state.moves).toHaveLength(0);
          makeMove(player1, 'A', 0, 0); // X mC 1
          makeMove(player2, 'A', 0, 0); // O mC 2
          expect(game.state.publiclyVisible.A[0][0]).toBe(true);
          // @ts-expect-error - private property
          expect(game._games.A._board[0][0]).toBe('X');
          expect(game.state.moves).toHaveLength(2);
        });
      }); // end of the PubliclyVisisble describe block
    });
  }); // End of applyMove function.
});
