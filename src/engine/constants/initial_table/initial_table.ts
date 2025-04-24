import { add_pawns } from "./add_pawns";
import { add_kings_n_queens } from "./add_kings_n_queens";
import { add_others } from "./add_others";
import { Piece } from "../../types/piece";

export const initialTable: Piece[][] = [];
for(let i=0;i<8;i++){
    const l: Piece[] = [];
    for(let j=0;j<8;j++) l.push(null);
    initialTable.push(l);
}

add_pawns(initialTable);
add_kings_n_queens(initialTable);
add_others(initialTable);
