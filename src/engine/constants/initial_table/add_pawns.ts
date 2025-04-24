import { Piece } from "../../types/piece";

export function add_pawns(initialTable: Piece[][]): void{
    for(let i=0;i<8;i++){
        for(let j=0;j<2;j++){
            initialTable[j*5+1][i] = {
                piece: 'pawn',
                color: j > 0 ? 'black' : 'white'
            };
        }
    }
};