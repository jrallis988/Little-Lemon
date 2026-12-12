package com.lattice.checkers.controller;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;

class HintLevelTest {

    @Test
    void tournamentHidesEveryHint() {
        assertFalse(HintLevel.TOURNAMENT.showDestinations(true));
        assertFalse(HintLevel.TOURNAMENT.showForcedOrigins());
    }

    @Test
    void mandatoryOnlyShowsDestinationsWhenAJumpIsForced() {
        assertTrue(HintLevel.MANDATORY_ONLY.showDestinations(true));
        assertFalse(HintLevel.MANDATORY_ONLY.showDestinations(false));
        assertTrue(HintLevel.MANDATORY_ONLY.showForcedOrigins());
    }

    @Test
    void fullHintsAlwaysShowDestinations() {
        assertTrue(HintLevel.FULL.showDestinations(false));
        assertTrue(HintLevel.FULL.showForcedOrigins());
    }
}
