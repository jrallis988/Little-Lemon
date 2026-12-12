package com.lattice.checkers.ui.screens;

import com.lattice.checkers.ai.AIDifficulty;
import com.lattice.checkers.ai.AIProfile;
import com.lattice.checkers.controller.GameController;
import com.lattice.checkers.controller.HintLevel;
import com.lattice.checkers.controller.UserPreferences;
import com.lattice.checkers.model.Faction;
import com.lattice.checkers.model.Piece;
import com.lattice.checkers.model.PieceRank;
import com.lattice.checkers.model.Side;
import com.lattice.checkers.ui.LatticeApplication;
import com.lattice.checkers.ui.components.HowToPlayOverlay;
import com.lattice.checkers.ui.components.PieceView;
import javafx.geometry.Insets;
import javafx.geometry.Pos;
import javafx.scene.control.Button;
import javafx.scene.control.Label;
import javafx.scene.layout.HBox;
import javafx.scene.layout.StackPane;
import javafx.scene.layout.VBox;
import java.util.function.Consumer;

/**
 * New Game — Frogger vs Traffic, Human vs Human or Human vs Computer.
 */
public final class NewGameScreen {

    private final StackPane root;
    private AIDifficulty difficulty = AIDifficulty.defaultDifficulty();
    private boolean computerMatch;
    private boolean humanPlaysFrogger = UserPreferences.get().humanPlaysFrogger();
    private VBox difficultyBlock;
    private Button startComputer;
    private Label youPlay;

    public NewGameScreen() {
        this(null, null, true);
    }

    public NewGameScreen(GameController controller, Consumer<String> onNavigate) {
        this(controller, onNavigate, true);
    }

    public NewGameScreen(GameController controller, Consumer<String> onNavigate, boolean reducedMotion) {
        Label brand = new Label(LatticeApplication.WORDMARK);
        brand.getStyleClass().addAll("arcade-title", "board-wordmark");
        Label title = new Label("NEW GAME");
        title.getStyleClass().add("screen-title");

        Label subtitle = new Label("Frogger vs Traffic. Difficulty and AI styles change the computer — not the rules.");
        subtitle.getStyleClass().add("screen-subtitle");
        subtitle.setWrapText(true);
        subtitle.setAlignment(Pos.CENTER);

        HowToPlayOverlay overlay = new HowToPlayOverlay(null, reducedMotion);

        Label frog = new Label(Faction.FROG.displayName());
        frog.getStyleClass().addAll("hud-faction-name", "home-frog");
        Label traffic = new Label(Faction.TRAFFIC.displayName());
        traffic.getStyleClass().addAll("hud-faction-name", "home-traffic");
        Label vs = new Label("VS");
        vs.getStyleClass().add("home-vs");
        VBox frogCol = new VBox(8, new PieceView(new Piece(Side.DARK, PieceRank.MAN), 36), frog);
        VBox trafficCol = new VBox(8, new PieceView(new Piece(Side.LIGHT, PieceRank.MAN), 36), traffic);
        frogCol.setAlignment(Pos.CENTER);
        trafficCol.setAlignment(Pos.CENTER);
        HBox matchup = new HBox(28, frogCol, vs, trafficCol);
        matchup.setAlignment(Pos.CENTER);
        matchup.getStyleClass().add("matchup-row");

        Button hvh = modeButton("HUMAN VS. HUMAN", "Two players on this machine", true, () -> {
            computerMatch = false;
            refreshDifficulty();
            if (controller != null) {
                controller.startHumanVsHuman("Frogger", "Traffic");
            }
            if (onNavigate != null) {
                onNavigate.accept("game-board");
            }
        });
        Button hvc = modeButton("HUMAN VS. COMPUTER", "Easy · Medium · Hard — same checkers rules", true, () -> {
            computerMatch = true;
            refreshDifficulty();
        });
        Button lab = modeButton("AI VS. AI", "Watch two computer styles on the Crossing", true, () -> {
            if (controller != null) {
                controller.startAiVsAi(AIProfile.STRATEGIST, AIProfile.AGGRESSOR, AIDifficulty.MEDIUM);
            }
            if (onNavigate != null) {
                onNavigate.accept("ai-lab");
            }
        });

        Label sideHeading = new Label("PLAY AS");
        sideHeading.getStyleClass().add("panel-heading");
        Button asFrog = new Button("FROGGER (MOVES FIRST)");
        Button asTraffic = new Button("TRAFFIC");
        asFrog.getStyleClass().add("difficulty-button");
        asTraffic.getStyleClass().add("difficulty-button");
        Runnable paintSide = () -> {
            asFrog.getStyleClass().remove("difficulty-button-selected");
            asTraffic.getStyleClass().remove("difficulty-button-selected");
            (humanPlaysFrogger ? asFrog : asTraffic).getStyleClass().add("difficulty-button-selected");
            youPlay.setText(humanPlaysFrogger
                    ? "You play Frogger. The computer plays Traffic."
                    : "You play Traffic. The computer plays Frogger.");
        };
        asFrog.setOnAction(e -> {
            humanPlaysFrogger = true;
            UserPreferences.get().setHumanPlaysFrogger(true);
            paintSide.run();
        });
        asTraffic.setOnAction(e -> {
            humanPlaysFrogger = false;
            UserPreferences.get().setHumanPlaysFrogger(false);
            paintSide.run();
        });
        HBox sides = new HBox(10, asFrog, asTraffic);
        sides.setAlignment(Pos.CENTER);

        Label hintHeading = new Label("HINT LEVEL");
        hintHeading.getStyleClass().add("panel-heading");
        HBox hints = new HBox(8);
        hints.setAlignment(Pos.CENTER);
        for (HintLevel level : HintLevel.values()) {
            Button button = new Button(level.displayName());
            button.getStyleClass().add("difficulty-button");
            if (level == UserPreferences.get().hintLevel()) {
                button.getStyleClass().add("difficulty-button-selected");
            }
            button.setOnAction(e -> {
                UserPreferences.get().setHintLevel(level);
                hints.getChildren().forEach(node -> node.getStyleClass().remove("difficulty-button-selected"));
                button.getStyleClass().add("difficulty-button-selected");
            });
            hints.getChildren().add(button);
        }
        VBox extras = new VBox(10, sideHeading, sides, hintHeading, hints);
        extras.setAlignment(Pos.CENTER);

        Label choose = new Label("CHOOSE DIFFICULTY");
        choose.getStyleClass().add("panel-heading");
        youPlay = new Label("You play Frogger. The computer plays Traffic.");
        youPlay.getStyleClass().add("muted-copy");
        paintSide.run();
        HBox difficulties = new HBox(10,
                difficultyButton(AIDifficulty.EASY),
                difficultyButton(AIDifficulty.MEDIUM),
                difficultyButton(AIDifficulty.HARD)
        );
        difficulties.setAlignment(Pos.CENTER);
        startComputer = new Button("START MATCH");
        startComputer.getStyleClass().add("primary-cta");
        startComputer.setOnAction(e -> {
            if (controller != null) {
                controller.startHumanVsComputer("You", difficulty, humanPlaysFrogger);
            }
            if (onNavigate != null) {
                onNavigate.accept("game-board");
            }
        });
        difficultyBlock = new VBox(12, choose, youPlay, difficulties, startComputer);
        difficultyBlock.setAlignment(Pos.CENTER);
        difficultyBlock.setVisible(false);
        difficultyBlock.setManaged(false);

        VBox modes = new VBox(12, hvh, hvc, lab, extras, difficultyBlock);
        modes.setAlignment(Pos.CENTER);
        modes.setMaxWidth(480);

        VBox page = new VBox(22, brand, title, subtitle, matchup, modes,
                HowToPlayOverlay.openButton(overlay::show));
        page.setAlignment(Pos.CENTER);
        page.setPadding(new Insets(36, 40, 36, 40));
        page.getStyleClass().addAll("screen-root", "new-game-root");

        root = new StackPane(page, overlay);
        refreshDifficulty();
    }

    public StackPane getRoot() {
        return root;
    }

    public static String screenId() {
        return "new-game";
    }

    public static String displayName() {
        return "New Game";
    }

    private Button difficultyButton(AIDifficulty value) {
        Label heading = new Label(value.displayName().toUpperCase());
        heading.getStyleClass().add("dest-title");
        Label copy = new Label(value.summary());
        copy.getStyleClass().add("dest-subtitle");
        VBox content = new VBox(4, heading, copy);
        content.setAlignment(Pos.CENTER);
        Button button = new Button();
        button.setGraphic(content);
        button.setUserData(value);
        button.getStyleClass().add("difficulty-button");
        button.setPrefWidth(148);
        button.setOnAction(e -> {
            difficulty = value;
            refreshDifficulty();
        });
        return button;
    }

    private void refreshDifficulty() {
        difficultyBlock.setVisible(computerMatch);
        difficultyBlock.setManaged(computerMatch);
            for (var node : ((HBox) difficultyBlock.getChildren().get(2)).getChildren()) {
            if (node instanceof Button button && button.getUserData() instanceof AIDifficulty value) {
                button.getStyleClass().remove("difficulty-button-selected");
                if (value == difficulty) {
                    button.getStyleClass().add("difficulty-button-selected");
                }
            }
        }
    }

    private static Button modeButton(String title, String detail, boolean enabled, Runnable action) {
        Label heading = new Label(title);
        Label copy = new Label(detail);
        heading.getStyleClass().add("dest-title");
        copy.getStyleClass().add("dest-subtitle");
        VBox content = new VBox(4, heading, copy);
        content.setAlignment(Pos.CENTER_LEFT);
        Button button = new Button();
        button.setGraphic(content);
        button.getStyleClass().add(enabled ? "mode-button" : "mode-button-disabled");
        button.setMaxWidth(Double.MAX_VALUE);
        button.setDisable(!enabled);
        button.setOnAction(e -> action.run());
        return button;
    }
}
