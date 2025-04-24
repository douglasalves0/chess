import { Piece } from "../../types/piece";
import { PieceColor } from "../../types/piece_color";

export function add_kings_n_queens(initialTable: Piece[][]): void{
    for(let i=0;i<2;i++){
        const color: PieceColor = i > 0 ? 'black' : 'white';
        initialTable[i*7][3] = {
            piece: 'king',
            color: color
        };
        initialTable[i*7][4] = {
            piece: 'queen',
            color: color
        };
    }
};