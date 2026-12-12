package com.lattice.checkers.history;

import com.lattice.checkers.model.GameStatus;
import java.time.Instant;
import java.util.List;
import java.util.Objects;

/**
 * One finished match stored for Match History.
 */
public record MatchSummary(
        String id,
        Instant startedAt,
        String mode,
        String darkName,
        String lightName,
        GameStatus result,
        int moveCount,
        List<String> americanMoves
) {
    public MatchSummary {
        Objects.requireNonNull(id);
        Objects.requireNonNull(startedAt);
        Objects.requireNonNull(mode);
        Objects.requireNonNull(darkName);
        Objects.requireNonNull(lightName);
        Objects.requireNonNull(result);
        americanMoves = List.copyOf(Objects.requireNonNull(americanMoves));
    }

    public String resultLabel() {
        return switch (result) {
            case DARK_WINS, RESIGNED_LIGHT -> "Frogger wins";
            case LIGHT_WINS, RESIGNED_DARK -> "Traffic wins";
            case DRAW_AGREED -> "Draw (agreed)";
            case DRAW_REPETITION -> "Draw (threefold)";
            case DRAW_FORTY_MOVE -> "Draw (40-move)";
            default -> result.name();
        };
    }
}
