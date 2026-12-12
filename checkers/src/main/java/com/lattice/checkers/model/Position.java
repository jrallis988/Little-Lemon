package com.lattice.checkers.model;

/**
 * Zero-based board coordinate. Row 0 is the top of the board (dark's back rank
 * in the standard initial layout used by Lattice).
 *
 * <p>Phase 1: coordinate contract only — no movement rules.
 */
public record Position(int row, int col) {

    public static final int BOARD_SIZE = 8;

    public Position {
        if (row < 0 || row >= BOARD_SIZE || col < 0 || col >= BOARD_SIZE) {
            throw new IllegalArgumentException(
                    "Position out of bounds: (" + row + ", " + col + ")");
        }
    }

    public boolean isDarkSquare() {
        return (row + col) % 2 == 1;
    }

    public boolean isLightSquare() {
        return !isDarkSquare();
    }

    /**
     * Standard American checkers 1–32 index on playable dark squares,
     * numbered left-to-right, top-to-bottom (Frogger's back rank is 1–4).
     */
    public int americanNumber() {
        if (!isDarkSquare()) {
            throw new IllegalStateException("only playable squares are numbered 1–32: " + this);
        }
        return row * 4 + (col / 2) + 1;
    }

    public static Position fromAmericanNumber(int number) {
        if (number < 1 || number > 32) {
            throw new IllegalArgumentException("American square number must be 1–32: " + number);
        }
        int index = number - 1;
        int row = index / 4;
        int col = (index % 4) * 2 + ((row % 2 == 0) ? 1 : 0);
        return new Position(row, col);
    }
}
