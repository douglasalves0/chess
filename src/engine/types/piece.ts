import { PieceColor } from "./piece_color";
import { PieceType } from "./piece_type";

export type Piece = {
    piece: PieceType,
    color: PieceColor
};