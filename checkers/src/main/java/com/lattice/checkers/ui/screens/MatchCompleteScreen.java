package com.lattice.checkers.ui.screens;

import com.lattice.checkers.controller.GameController;
import com.lattice.checkers.model.GameStatus;
import com.lattice.checkers.model.Piece;
import com.lattice.checkers.model.PieceRank;
import com.lattice.checkers.model.Side;
import com.lattice.checkers.score.ScoreState;
import com.lattice.checkers.ui.LatticeApplication;
import com.lattice.checkers.ui.components.PieceView;
import javafx.geometry.Insets;
import javafx.geometry.Pos;
import javafx.scene.control.Button;
import javafx.scene.control.Label;
import javafx.scene.layout.HBox;
import javafx.scene.layout.VBox;
import java.util.function.Consumer;

/**
 * Post-match summary from real GameState and ScoreState. Score never decides the winner.
 */
public final class MatchCompleteScreen {

    private final VBox root;

    public MatchCompleteScreen() {
        this(null, null);
    }

    public MatchCompleteScreen(GameController controller, Consumer<String> onNavigate) {
        String headline = "MATCH COMPLETE";
        Side winner = null;
        int scoreValue = 0;
        int captures = 0;
        int kings = 0;
        int combo = 0;
        int moves = 0;
        if (controller != null && controller.state().isPresent()) {
            headline = controller.statusText().toUpperCase();
            winner = winningSide(controller.state().get().status());
            ScoreState scores = controller.scoreState();
            Side reported = winner != null ? winner : Side.DARK;
            scoreValue = scores.score(reported);
            captures = scores.captures(reported);
            kings = scores.kingsCreated(reported);
            combo = scores.bestCombo(reported);
            moves = scores.moves(reported);
        }

        Label title = new Label(headline);
        title.getStyleClass().add("arcade-title");
        if (winner == Side.LIGHT) {
            title.getStyleClass().add("home-traffic");
        } else {
            title.getStyleClass().add("home-frog");
        }

        VBox identity = new VBox(10);
        identity.setAlignment(Pos.CENTER);
        Label brand = new Label(LatticeApplication.WORDMARK);
        brand.getStyleClass().addAll("arcade-kicker");
        identity.getChildren().add(brand);
        if (winner != null) {
            identity.getChildren().add(new PieceView(new Piece(winner, PieceRank.KING), 32));
        }
        identity.getChildren().add(title);

        Label score = new Label(String.format("%,d", scoreValue));
        score.getStyleClass().add("hud-score");
        if (winner == Side.LIGHT) {
            score.getStyleClass().add("home-traffic");
        } else {
            score.getStyleClass().add("home-frog");
        }
        Label caption = new Label("BONUS ARCADE SCORE");
        caption.getStyleClass().add("hud-caption");
        VBox arcade = new VBox(2, caption, score);
        arcade.setAlignment(Pos.CENTER);
        arcade.getStyleClass().add("arcade-score-badge");

        int totalMoves = moves;
        int totalCaptures = captures;
        int totalKings = kings;
        int totalCombo = combo;
        String duration = "0:00";
        if (controller != null) {
            var scores = controller.scoreState();
            totalMoves = scores.moves(Side.DARK) + scores.moves(Side.LIGHT);
            totalCaptures = scores.captures(Side.DARK) + scores.captures(Side.LIGHT);
            totalKings = scores.kingsCreated(Side.DARK) + scores.kingsCreated(Side.LIGHT);
            totalCombo = Math.max(scores.bestCombo(Side.DARK), scores.bestCombo(Side.LIGHT));
            duration = controller.matchClock();
        }
        String comboLabel = totalCombo >= 3 ? "TRIPLE JUMP" : totalCombo == 2 ? "DOUBLE JUMP" : totalCombo + " JUMP";
        HBox stats = new HBox(12,
                ScreenStub.panel("TOTAL MOVES", String.valueOf(totalMoves)),
                ScreenStub.panel("CAPTURES", String.valueOf(totalCaptures)),
                ScreenStub.panel("MULTI-JUMP COMBOS", comboLabel),
                ScreenStub.panel("KINGS CROWNED", String.valueOf(totalKings)),
                ScreenStub.panel("DURATION", duration)
        );
        stats.setAlignment(Pos.CENTER);

        Button again = new Button("PLAY AGAIN (SWAP SIDES)");
        again.getStyleClass().add("primary-cta");
        again.setOnAction(e -> {
            if (controller != null) {
                controller.playAgainSwapSides();
            }
            if (onNavigate != null) {
                onNavigate.accept("game-board");
            }
        });
        Button analysis = new Button("ANALYZE MATCH");
        analysis.getStyleClass().add("action-button");
        analysis.setOnAction(e -> {
            if (onNavigate != null) {
                onNavigate.accept("match-analysis");
            }
        });
        Button newGame = new Button("NEW GAME");
        newGame.getStyleClass().add("action-button");
        newGame.setOnAction(e -> {
            if (onNavigate != null) {
                onNavigate.accept("new-game");
            }
        });
        Button home = new Button("HOME");
        home.getStyleClass().add("action-button");
        home.setOnAction(e -> {
            if (onNavigate != null) {
                onNavigate.accept("home");
            }
        });
        HBox actions = new HBox(10, again, analysis, newGame, home);
        actions.setAlignment(Pos.CENTER);

        Label note = ScreenStub.muted("Winner is decided by checkers rules. Arcade score is a bonus metric only.");
        note.setAlignment(Pos.CENTER);

        root = new VBox(16, identity, stats, arcade, actions, note);
        root.setAlignment(Pos.CENTER);
        root.setPadding(new Insets(36, 40, 36, 40));
        root.getStyleClass().addAll("screen-root", "match-complete-root");
    }

    public VBox getRoot() {
        return root;
    }

    public static String screenId() {
        return "match-complete";
    }

    public static String displayName() {
        return "Match Complete";
    }

    private static Side winningSide(GameStatus status) {
        return switch (status) {
            case DARK_WINS, RESIGNED_LIGHT -> Side.DARK;
            case LIGHT_WINS, RESIGNED_DARK -> Side.LIGHT;
            default -> null;
        };
    }
}
