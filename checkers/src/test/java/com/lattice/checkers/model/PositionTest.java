package com.lattice.checkers.model;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;

/**
 * Lightweight Phase 1 smoke tests for model value types.
 * Full rules coverage begins in Phase 4.
 */
class PositionTest {

    @Test
    void darkSquareConvention() {
        assertTrue(new Position(0, 1).isDarkSquare());
        assertFalse(new Position(0, 0).isDarkSquare());
    }

    @Test
    void rejectsOutOfBounds() {
        assertThrows(IllegalArgumentException.class, () -> new Position(-1, 0));
        assertThrows(IllegalArgumentException.class, () -> new Position(0, 8));
    }

    @Test
    void sideOpposite() {
        assertEquals(Side.LIGHT, Side.DARK.opposite());
        assertEquals(Side.DARK, Side.LIGHT.opposite());
    }

    @Test
    void americanNumbersCoverPlayableSquaresOneToThirtyTwo() {
        assertEquals(1, new Position(0, 1).americanNumber());
        assertEquals(4, new Position(0, 7).americanNumber());
        assertEquals(5, new Position(1, 0).americanNumber());
        assertEquals(32, new Position(7, 6).americanNumber());
        for (int n = 1; n <= 32; n++) {
            Position p = Position.fromAmericanNumber(n);
            assertTrue(p.isDarkSquare());
            assertEquals(n, p.americanNumber());
        }
        assertThrows(IllegalArgumentException.class, () -> Position.fromAmericanNumber(0));
        assertThrows(IllegalArgumentException.class, () -> Position.fromAmericanNumber(33));
    }

    @Test
    void americanNotationRoundTripsOpeningSlide() {
        Move move = Move.slide(Position.fromAmericanNumber(11), Position.fromAmericanNumber(15));
        assertEquals("11-15", move.americanNotation());
        assertEquals(move, Move.parseAmerican("11-15"));
        Move jump = Move.jump(Position.fromAmericanNumber(22), Position.fromAmericanNumber(15));
        assertEquals("22x15", jump.americanNotation());
        assertEquals(jump, Move.parseAmerican("22x15K"));
    }
}
