package com.lattice.checkers.ui.screens;

import com.lattice.checkers.controller.GameController;
import com.lattice.checkers.model.Side;
import com.lattice.checkers.ui.LatticeApplication;
import javafx.geometry.Insets;
import javafx.geometry.Pos;
import javafx.scene.Node;
import javafx.scene.control.Button;
import javafx.scene.control.Label;
import javafx.scene.control.ScrollPane;
import javafx.scene.layout.GridPane;
import javafx.scene.layout.VBox;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Consumer;
import java.util.function.Supplier;

/**
 * Phase 1 preview: all planned screens as tiles so they can be reviewed at once.
 */
public final class ScreenGallery {

    private final ScrollPane root;

    public ScreenGallery(Consumer<String> onOpenScreen) {
        Label brand = new Label(LatticeApplication.WORDMARK);
        brand.getStyleClass().add("brand-small");

        Label heading = new Label("Screen previews");
        heading.getStyleClass().add("screen-title");

        Label note = new Label(
                "Playable American checkers. Game Board is the arcade Crossing world. Analysis replays the match. AI Lab watches two computers.");
        note.getStyleClass().add("tagline");
        note.setWrapText(true);

        GridPane grid = new GridPane();
        grid.setHgap(14);
        grid.setVgap(14);
        grid.getStyleClass().add("gallery-grid");

        List<TileSpec> tiles = List.of(
                new TileSpec(HomeScreen.screenId(), "Home", "New Game · History · AI Lab · Settings", "Desktop"),
                new TileSpec(NewGameScreen.screenId(), "New Game", "Mode · side · difficulty · hints", "Desktop"),
                new TileSpec(GameBoardScreen.screenId(), "Game Board", "Crossing board · 1–32 tape", "Desktop"),
                new TileSpec(HowToPlayScreen.screenId(), "How to Play", "American checkers guide", "Help"),
                new TileSpec(MatchCompleteScreen.screenId(), "Match Complete", "Result · arcade bonus", "Desktop"),
                new TileSpec(MatchAnalysisScreen.screenId(), "Match Analysis", "Replay · What If", "Desktop"),
                new TileSpec(AiLabScreen.screenId(), "AI Lab", "Watch two computers", "Desktop"),
                new TileSpec(MatchHistoryScreen.screenId(), "Match History", "Saved games & branches", "Desktop"),
                new TileSpec(SettingsScreen.screenId(), "Settings", "Numbers, hints, contrast", "Desktop")
        );

        int index = 0;
        for (TileSpec tile : tiles) {
            Label name = new Label(tile.title());
            name.getStyleClass().add("panel-heading");

            Label summary = new Label(tile.summary());
            summary.getStyleClass().add("muted-copy");
            summary.setWrapText(true);

            Label phase = new Label(tile.phase());
            phase.getStyleClass().add("phase-note");

            Button open = new Button("Open");
            open.getStyleClass().add("gallery-open");
            open.setOnAction(e -> onOpenScreen.accept(tile.id()));

            VBox card = new VBox(10, name, summary, phase, open);
            card.setAlignment(Pos.TOP_LEFT);
            card.getStyleClass().add("gallery-tile");
            card.setPadding(new Insets(16));
            card.setPrefWidth(280);
            card.setPrefHeight(150);

            grid.add(card, index % 3, index / 3);
            index++;
        }

        VBox content = new VBox(18, brand, heading, note, grid);
        content.setPadding(new Insets(28, 32, 36, 32));
        content.getStyleClass().addAll("screen-root", "gallery-root");

        root = new ScrollPane(content);
        root.setFitToWidth(true);
        root.setFitToHeight(true);
        root.getStyleClass().add("gallery-scroll");
    }

    public ScrollPane getRoot() {
        return root;
    }

    public static Map<String, Supplier<Node>> screenFactories() {
        Map<String, Supplier<Node>> map = new LinkedHashMap<>();
        GameController live = new GameController();
        live.startHumanVsHuman("Frogger", "Traffic");
        GameController finished = new GameController();
        finished.startHumanVsHuman("Frogger", "Traffic");
        var opening = finished.rulesEngine().legalMoves(finished.state().orElseThrow());
        if (!opening.isEmpty()) {
            finished.applyMove(opening.getFirst());
            var reply = finished.rulesEngine().legalMoves(finished.state().orElseThrow());
            if (!reply.isEmpty()) {
                finished.applyMove(reply.getFirst());
            }
        }
        finished.resign(Side.LIGHT);
        map.put(HomeScreen.screenId(), () -> new HomeScreen(live, id -> { }, true).getRoot());
        map.put(NewGameScreen.screenId(), () -> new NewGameScreen(live, id -> { }, true).getRoot());
        map.put(GameBoardScreen.screenId(),
                () -> new GameBoardScreen(live, id -> { }, true).getRoot());
        map.put(HowToPlayScreen.screenId(),
                () -> new HowToPlayScreen(id -> { }, true).getRoot());
        map.put(MatchCompleteScreen.screenId(),
                () -> new MatchCompleteScreen(finished, id -> { }).getRoot());
        map.put(MatchAnalysisScreen.screenId(),
                () -> new MatchAnalysisScreen(finished, id -> { }, true).getRoot());
        GameController lab = new GameController();
        map.put(AiLabScreen.screenId(), () -> new AiLabScreen(lab, id -> { }, true).getRoot());
        map.put(MatchHistoryScreen.screenId(), () -> new MatchHistoryScreen(live, id -> { }).getRoot());
        map.put(SettingsScreen.screenId(), () -> new SettingsScreen(id -> { }).getRoot());
        return map;
    }

    public static String displayName(String id) {
        return switch (id) {
            case "home" -> HomeScreen.displayName();
            case "new-game" -> NewGameScreen.displayName();
            case "game-board" -> GameBoardScreen.displayName();
            case "how-to-play" -> HowToPlayScreen.displayName();
            case "match-complete" -> MatchCompleteScreen.displayName();
            case "match-analysis" -> MatchAnalysisScreen.displayName();
            case "ai-lab" -> AiLabScreen.displayName();
            case "match-history" -> MatchHistoryScreen.displayName();
            case "settings" -> SettingsScreen.displayName();
            case "gallery" -> "All Screens";
            default -> id;
        };
    }

    private record TileSpec(String id, String title, String summary, String phase) {
    }
}
