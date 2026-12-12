package com.lattice.checkers.controller;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.lattice.checkers.history.MatchArchive;
import com.lattice.checkers.history.MatchSummary;
import com.lattice.checkers.model.GameStatus;
import com.lattice.checkers.model.Move;
import com.lattice.checkers.model.Position;
import com.lattice.checkers.model.Side;
import java.util.List;
import org.junit.jupiter.api.Test;

class GameControllerDrawTest {

    @Test
    void mutualDrawOfferEndsTheMatchWithoutAWinner() {
        GameController controller = new GameController();
        controller.startHumanVsHuman("Frogger", "Traffic");
        controller.offerDraw(Side.DARK);
        assertEquals(GameStatus.IN_PROGRESS, controller.state().orElseThrow().status());
        controller.offerDraw(Side.LIGHT);
        assertEquals(GameStatus.DRAW_AGREED, controller.state().orElseThrow().status());
        assertEquals("Draw — Mutual Agreement", controller.statusText());
        assertTrue(controller.state().orElseThrow().status().isTerminal());
    }

    @Test
    void americanOpeningMoveAppearsOnTheTape() {
        GameController controller = new GameController();
        controller.startHumanVsHuman("Frogger", "Traffic");
        controller.applyMove(Move.slide(Position.fromAmericanNumber(11), Position.fromAmericanNumber(15)));
        assertEquals(List.of("1. 11-15"), controller.americanTape());
    }

    @Test
    void archivedMatchReloadsTheSameTape() {
        GameController controller = new GameController();
        controller.startHumanVsHuman("Frogger", "Traffic");
        controller.applyMove(Move.slide(Position.fromAmericanNumber(11), Position.fromAmericanNumber(15)));
        controller.resign(Side.LIGHT);
        MatchSummary saved = MatchArchive.list().getFirst();
        GameController replay = new GameController();
        replay.loadArchive(saved);
        assertEquals(controller.americanTape(), replay.americanTape());
        assertEquals(GameStatus.RESIGNED_LIGHT, replay.state().orElseThrow().status());
    }
}
