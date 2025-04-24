import { Move } from "../types/move";
import { Piece } from "../types/piece";
import { PieceColor } from "../types/piece_color";
import { PieceHandler } from "./piece_handler";

export class PieceMoveHandler{

    public static piece_inside(row: number, col: number): boolean{
        return row >= 0 && row <= 7 && col >= 0 && col <= 7;
    }

    public static get_moves(pieces: Piece[][], row: number, col: number): Move[]{
        const kind = pieces[row][col].piece;
        switch (kind) {
            case 'pawn':   return this.get_pawn_moves(pieces, row, col);
            case 'horse':  return this.get_knight_moves(pieces, row, col);
            case 'bishop': return this.get_bishop_moves(pieces, row, col);
            case 'rook':   return this.get_rook_moves(pieces, row, col);
            case 'queen':  return this.get_queen_moves(pieces, row, col);
            case 'king':   return this.get_king_moves(pieces, row, col);
            default:       return [];
        }
    }

    public static get_pawn_moves(pieces: Piece[][], row: number, col: number): Move[]{
        const current_color: PieceColor = pieces[row][col].color;
        let delta_y: number = 1;
        if(current_color == 'black') delta_y = -1;
        const left: Piece = this.piece_inside(row + delta_y, col - 1) ? pieces[row + delta_y][col - 1] : null;
        const right: Piece = this.piece_inside(row + delta_y, col + 1) ? pieces[row + delta_y][col + 1] : null;
        const moves: Move[] = [];
        if(left && left.color == PieceHandler.opposite(current_color)) moves.push({ from_col: col, from_row: row, to_col: col - 1, to_row: row + delta_y });
        if(right && right.color == PieceHandler.opposite(current_color)) moves.push({ from_col: col, from_row: row, to_col: col + 1, to_row: row + delta_y });
        if(this.piece_inside(row + delta_y, col) && pieces[row + delta_y][col] == null) moves.push({ from_col: col, from_row: row, to_col: col, to_row: row + delta_y});
        if(row == 1 || row == 6){
            if(this.piece_inside(row + 2*delta_y, col) && pieces[row + delta_y][col] == null && pieces[row + 2*delta_y][col] == null) moves.push({ from_col: col, from_row: row, to_col: col, to_row: row + 2*delta_y});
        }
        return moves;
    }

    public static get_knight_moves(pieces: Piece[][], row: number, col: number): Move[]{
        const delta_x: number[] = [1, 2, 2, 1, -1, -2, -2, -1];
        const delta_y: number[] = [2, 1, -1, -2, -2, -1, 1, 2];
        return this.get_moves_by_deltas(pieces, row, col, delta_x, delta_y);
    }
    
    public static get_king_moves(pieces: Piece[][], row: number, col: number): Move[]{
        const delta_x: number[] = [0, 1, 1, 1, 0, -1, -1, -1];
        const delta_y: number[] = [1, 1, 0, -1, -1, -1, 0, 1];
        return this.get_moves_by_deltas(pieces, row, col, delta_x, delta_y);
    }
    
    public static get_bishop_moves(pieces: Piece[][], row: number, col: number): Move[]{
        let moves: Move[] = [];
        moves = moves.concat(this.get_moves_by_slope(pieces, row, col, 1, 1));
        moves = moves.concat(this.get_moves_by_slope(pieces, row, col, 1, -1));
        moves = moves.concat(this.get_moves_by_slope(pieces, row, col, -1, 1));
        moves = moves.concat(this.get_moves_by_slope(pieces, row, col, -1, -1));
        return moves;
    }

    public static get_rook_moves(pieces: Piece[][], row: number, col: number): Move[]{
        let moves: Move[] = [];
        moves = moves.concat(this.get_moves_by_slope(pieces, row, col, 1, 0));
        moves = moves.concat(this.get_moves_by_slope(pieces, row, col, -1, 0));
        moves = moves.concat(this.get_moves_by_slope(pieces, row, col, 0, 1));
        moves = moves.concat(this.get_moves_by_slope(pieces, row, col, 0, -1));
        return moves;
    }

    public static get_queen_moves(pieces: Piece[][], row: number, col: number): Move[]{
        let moves: Move[] = [];
        moves = moves.concat(this.get_bishop_moves(pieces, row, col));
        moves = moves.concat(this.get_rook_moves(pieces, row, col));
        return moves;
    }

    public static get_moves_by_deltas(pieces: Piece[][], row: number, col: number, dx: number[], dy: number[]): Move[]{
        const moves: Move[] = [];
        for(let i=0;i<8;i++){
            const move: Move = {
                from_row: row,
                from_col: col,
                to_row: row + dy[i],
                to_col: col + dx[i],
            };
            if(!PieceMoveHandler.piece_inside(move.to_row, move.to_col)) continue;
            const destination: Piece = pieces[move.to_row][move.to_col];
            if(destination && destination.color == pieces[row][col].color) continue;
            moves.push(move);
        }
        return moves;
    }

    public static get_moves_by_slope(pieces: Piece[][], row: number, col: number, dx: number, dy: number): Move[]{
        const moves: Move[] = [];
        const begin_row: number = row;
        const begin_col: number = col;
        while(true){
            row += dy;
            col += dx;
            if(!this.piece_inside(row, col)) break;
            const current_piece: Piece | null = pieces[row][col];
            const current_move: Move = {
                from_row: begin_row,
                from_col: begin_col,
                to_row: row,
                to_col: col
            };
            if(current_piece == null){
                moves.push(current_move);
                continue;
            }
            if(current_piece.color == pieces[begin_row][begin_col].color) break;
            moves.push(current_move);
            break;
        }
        return moves;
    }

};