package com.lattice.checkers.learn;

import com.lattice.checkers.score.ScoreTable;
import java.util.List;
import java.util.Objects;

/**
 * Authoritative How to Play copy. UI renders these sections; it does not
 * invent rules or score values.
 */
public final class HowToPlayGuide {

    private HowToPlayGuide() {
    }

    public static List<HowToPlaySection> sections() {
        return sections(ScoreTable.standard());
    }

    public static List<HowToPlaySection> sections(ScoreTable table) {
        Objects.requireNonNull(table, "table");
        return List.of(
                new HowToPlaySection(
                        HowToPlayTopic.GOAL,
                        "Goal",
                        List.of(
                                "Capture all of your opponent's pieces, or leave them with no legal moves.",
                                "The board is 8×8. Each side has 12 pieces.",
                                "Pieces start on the playable squares of the first three rows, numbered 1–32.",
                                "Frogger (green) occupies 1–12 and moves first. Traffic (orange) occupies 21–32."
                        ),
                        HowToPlayDiagram.SETUP
                ),
                new HowToPlaySection(
                        HowToPlayTopic.MOVE,
                        "Move",
                        List.of(
                                "A regular piece moves one square diagonally forward.",
                                "It can only land on an empty playable square.",
                                "Regular pieces cannot normally move backward.",
                                "Squares use standard 1–32 numbers. Example: 11-15."
                        ),
                        HowToPlayDiagram.SLIDE
                ),
                new HowToPlaySection(
                        HowToPlayTopic.JUMP,
                        "Jump",
                        List.of(
                                "If an opponent sits diagonally next to you and the square beyond is empty, jump over them.",
                                "The jumped piece is captured and removed.",
                                "Captures are mandatory — if you can jump, you must.",
                                "Captures are written with x, for example 22x15."
                        ),
                        HowToPlayDiagram.JUMP
                ),
                new HowToPlaySection(
                        HowToPlayTopic.MULTI_JUMP,
                        "Multi-Jump",
                        List.of(
                                "If another capture is available after a jump, keep jumping with the same piece.",
                                "The turn does not end until that jump sequence is finished."
                        ),
                        HowToPlayDiagram.MULTI_JUMP
                ),
                new HowToPlaySection(
                        HowToPlayTopic.KING,
                        "Become a King",
                        List.of(
                                "Reach the opposite end of the board to become a King.",
                                "Kings move and capture diagonally forward and backward.",
                                "Kings have a gold crown. Frogger kings add a double ring. Traffic kings add a hazard bar."
                        ),
                        HowToPlayDiagram.KING
                ),
                new HowToPlaySection(
                        HowToPlayTopic.WIN,
                        "Win the Game",
                        List.of(
                                "You win by capturing every opponent piece.",
                                "Or by leaving the opponent with no legal moves.",
                                "Match Score never decides the winner."
                        ),
                        HowToPlayDiagram.WIN
                ),
                new HowToPlaySection(
                        HowToPlayTopic.DRAW,
                        "Draws",
                        List.of(
                                "Either side may offer a draw. If the other side also offers, the match is drawn.",
                                "A position that appears three times with the same side to move is a draw.",
                                "Forty moves by each side with no capture and no new king is a draw."
                        ),
                        HowToPlayDiagram.WIN
                ),
                new HowToPlaySection(
                        HowToPlayTopic.SCORE,
                        "Score System",
                        List.of(
                                "Frogger is Player One (green). Traffic is Player Two (orange).",
                                "Match Score is arcade points earned during play.",
                                "The highest score does not determine the winner. Checkers rules do.",
                                "A regular capture is +" + table.capture()
                                        + ". A king capture is +" + table.kingCapture()
                                        + ". Becoming a King is +" + table.kingPromotion() + ".",
                                "Multi-jumps can add combo bonuses.",
                                "Arcade score is a bonus metric only."
                        ),
                        HowToPlayDiagram.SCORE
                )
        );
    }
}
