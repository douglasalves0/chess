import { Move } from "../types/move";
import { Piece } from "../types/piece";
import { PieceColor } from "../types/piece_color";
import { PieceType } from "../types/piece_type";

export class PieceHandler{

    public static piece_value(piece: PieceType){
        if(piece == 'pawn') return 1;
        if(piece == 'horse') return 3;
        if(piece == 'bishop') return 3;
        if(piece == 'rook') return 5;
        if(piece == 'queen') return 9;
        return 1e9;
    }

    public static piece_to_char(piece: PieceType){
        if(piece == 'pawn') return 'p';
        if(piece == 'horse') return 'h';
        if(piece == 'bishop') return 'b';
        if(piece == 'rook') return 'r';
        if(piece == 'queen') return 'q';
        return 'k';
    }

    public static pieces_dist(row1: number, col1: number, row2: number, col2: number){
        return Math.abs(row1 - row2) + Math.abs(col1 - col2);
    }

    public static do_move(pieces: Piece[][], move: Move){
    
        const {from_row, from_col, to_row, to_col} = move;
        const piece_from: Piece = pieces[from_row][from_col];

        pieces[from_row][from_col] = null;
        
        if(piece_from.piece == 'pawn' && (to_row == 0 || to_row == 7)) piece_from.piece = 'queen';
        pieces[to_row][to_col] = piece_from;
    
    }

    public static opposite(color: PieceColor): PieceColor{
        if(color == 'black') return 'white';
        return 'black';
    }

    public static eval_board(pieces: Piece[][]){

        const [row_king_white, col_king_white] = this.find_king(pieces, 'white');
        const [row_king_black, col_king_black] = this.find_king(pieces, 'black');
        const BOARD_MAX_DIST: number = 16;

        if(row_king_white == -1) return -1e9;
        if(row_king_black == -1) return 1e9;
        
        let evaluation: number = 0;
        for(let i=0;i<8;i++){
            for(let j=0;j<8;j++){
                const piece: Piece = pieces[i][j];
                if(!piece) continue;
                const val_side: number = piece.color == 'white' ? 1 : -1;
                evaluation += this.piece_value(piece.piece) * val_side;
                let row_aim: number = row_king_white;
                let col_aim: number = col_king_white;
                if(piece.color == 'white'){
                    row_aim = row_king_black;
                    col_aim = col_king_black;
                }
                evaluation += (BOARD_MAX_DIST - this.pieces_dist(i, j, row_aim, col_aim)) / 1000 * val_side;
            }
        }

        return evaluation;
    }

    private static find_king(pieces: Piece[][], color: PieceColor): [number, number]{
        for(let i=0;i<8;i++){
            for(let j=0;j<8;j++){
                const piece: Piece = pieces[i][j];
                if(!piece) continue;
                if(piece.piece != 'king') continue;
                if(piece.color != color) continue;
                return [i, j];
            }
        }
        return [-1, -1];
    }



};