import { Piece } from "../../types/piece";
import { PieceColor } from "../../types/piece_color";

export function add_others(initialTable: Piece[][]): void{
    for(let i=0;i<2;i++){
        const color: PieceColor = i > 0 ? 'black' : 'white';
        const row: number = i * 7;
        for(let j=0;j<2;j++){
            initialTable[row][0 + j * 7] = {
                piece: 'rook',
                color: color
            };
            initialTable[row][1 + j * 5] = {
                piece: 'horse',
                color: color
            };
            initialTable[row][2 + j * 3] = {
                piece: 'bishop',
                color: color
            };
        }
        
    }
};