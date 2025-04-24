import { initialTable } from "./constants/initial_table/initial_table";
import { PieceHandler } from "./handler/piece_handler";
import { PieceMoveHandler } from "./handler/piece_move_handler";
import { Move } from "./types/move";
import { Piece } from "./types/piece";
import { PieceColor } from "./types/piece_color";

export class Chess{

    public history: Piece[][][] = [];
    private moves_played: number = 0;
    private moves_limit: number = 1e8;

    constructor(pieces?: Piece[][]){
        if(pieces) this.history.push(pieces);
        else this.history.push(structuredClone(initialTable));
    }

    public clear(pieces?: Piece[][]){
        this.history = [];
        if(pieces) this.history.push(pieces);
        else this.history.push(structuredClone(initialTable));
    }

    public print(){
        const k = this.history.length - 1;
        this.out(this.history[k]);
    }

    public status(){
        return this.history[this.history.length-1];
    }

    private out(pieces: Piece[][]){
        for(let i=7;i>=0;i--){
            for(let j=0;j<8;j++){
                if(pieces[i][j] == null) process.stdout.write("-");
                else process.stdout.write(PieceHandler.piece_to_char(pieces[i][j].piece));
            }
            console.log("");
        }
    }

    public undo(){
        if(this.history.length == 1) throw new Error('Cannot undo a move when no move was made');
        this.history.pop();
    }
    
    public play(move: Move){

        const row1 = move.from_row;
        const col1 = move.from_col;
        const row2 = move.to_row;
        const col2 = move.to_col;

        const turns: number = this.history.length - 1;
        let current_color: PieceColor = 'white';
        let next_color: PieceColor = PieceHandler.opposite(current_color);
        if(turns % 2 == 1) [current_color, next_color] = [next_color, current_color]; 

        const pieces_status: Piece[][] = structuredClone(this.history[turns]);

        const piece_to: Piece | null = pieces_status[row2][col2];

        if(pieces_status[row1][col1] == null) throw new Error(`No piece at (${row1}, ${col1})`);
        if(piece_to != null && piece_to.color != next_color) throw new Error(`Move not possible`);

        const possible_moves: Move[] = PieceMoveHandler.get_moves(pieces_status, row1, col1);
        let move_done: Move = undefined;
        for(let i:number=0;i<possible_moves.length;i++){
            const move = possible_moves[i];
            if(move.to_row != row2 || move.to_col != col2) continue;
            move_done = move;
            break;
        }
        if(!move_done) throw new Error("Move not possible");

        PieceHandler.do_move(pieces_status, move_done);
        this.history.push(pieces_status);

    }

    public better_move(): [number, Move]{
        this.moves_played = 0;
        const color_turn: PieceColor = this.history.length % 2 == 0 ? 'black' : 'white';
        let [val, move] = this.better(
            structuredClone(this.history[this.history.length-1]), 
            color_turn, 
            color_turn,
            0, 
            3
        );
        if(color_turn == 'black') val = -val;
        return [val, move];
        move = null;
    }

    private better(pieces: Piece[][], turn_color: PieceColor, start_color: PieceColor, depth: number, max_depth: number): [number, Move]{
        this.moves_played += 1;
        const cur_eval: number = PieceHandler.eval_board(pieces);
        if(Math.abs(cur_eval) == 1e9){
            return [
                (turn_color == 'black' ? -1 : 1) * cur_eval, 
                null
            ];
        }
        if(this.moves_played >= this.moves_limit || depth > max_depth){
            return [
                (turn_color == 'black' ? -1 : 1) * cur_eval, 
                null
            ];
        }

        let best_move: Move = null;
        let worst_eval: number = 1e10;
        for(let i=0;i<8;i++){
            for(let j=0;j<8;j++){
                const piece: Piece = pieces[i][j];
                if(piece == null) continue;
                if(piece.color != turn_color) continue;

                const moves: Move[] = PieceMoveHandler.get_moves(pieces, i, j);
                const last_piece: Piece = structuredClone(pieces[i][j]);
                
                for(let k=0;k<moves.length;k++){
                    const move: Move = moves[k];
                    const dest_piece: Piece = structuredClone(pieces[move.to_row][move.to_col]);
                    PieceHandler.do_move(pieces, move);
                    const [candidate_val] = this.better(
                        pieces, 
                        PieceHandler.opposite(turn_color), 
                        start_color,
                        depth + 1, 
                        max_depth
                    );
                    pieces[move.from_row][move.from_col] = last_piece;
                    pieces[move.to_row][move.to_col] = dest_piece;
                    if(candidate_val < worst_eval){
                        worst_eval = candidate_val;
                        best_move = moves[k];
                    }
                }
            }
        }
        return [-worst_eval, best_move];
    }

};