package com.lattice.checkers.ui.screens;

import com.lattice.checkers.controller.GameController;
import com.lattice.checkers.history.MatchArchive;
import com.lattice.checkers.history.MatchSummary;
import com.lattice.checkers.ui.LatticeApplication;
import javafx.geometry.Insets;
import javafx.geometry.Pos;
import javafx.scene.control.Button;
import javafx.scene.control.Label;
import javafx.scene.control.ScrollPane;
import javafx.scene.layout.HBox;
import javafx.scene.layout.Priority;
import javafx.scene.layout.Region;
import javafx.scene.layout.VBox;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.function.Consumer;

/**
 * Saved completed matches. Open one in Match Analysis of the current live game,
 * or delete it. What If branches stay on the original match until replayed.
 */
public final class MatchHistoryScreen {

    private final VBox root;
    private final VBox list = new VBox(10);
    private final GameController controller;
    private final Consumer<String> onNavigate;

    public MatchHistoryScreen() {
        this(null, null);
    }

    public MatchHistoryScreen(Consumer<String> onNavigate) {
        this(null, onNavigate);
    }

    public MatchHistoryScreen(GameController controller, Consumer<String> onNavigate) {
        this.controller = controller;
        this.onNavigate = onNavigate;
        Label brand = new Label(LatticeApplication.WORDMARK);
        brand.getStyleClass().addAll("arcade-title", "board-wordmark");
        Label title = new Label("MATCH HISTORY");
        title.getStyleClass().add("screen-title");
        Label subtitle = new Label("Completed games on this machine. Open one in Match Analysis, or delete it.");
        subtitle.getStyleClass().add("screen-subtitle");
        subtitle.setWrapText(true);

        rebuild();

        ScrollPane scroll = new ScrollPane(list);
        scroll.setFitToWidth(true);
        scroll.setPrefHeight(520);

        Button analysis = new Button("OPEN CURRENT ANALYSIS");
        analysis.getStyleClass().add("primary-cta");
        analysis.setOnAction(e -> {
            if (onNavigate != null) {
                onNavigate.accept("match-analysis");
            }
        });
        Button home = new Button("HOME");
        home.getStyleClass().add("action-button");
        home.setOnAction(e -> {
            if (onNavigate != null) {
                onNavigate.accept("home");
            }
        });
        HBox nav = new HBox(10, analysis, home);
        nav.setAlignment(Pos.CENTER);

        root = new VBox(16, brand, title, subtitle, scroll, nav);
        root.setAlignment(Pos.TOP_CENTER);
        root.setPadding(new Insets(24, 36, 28, 36));
        root.getStyleClass().addAll("screen-root", "history-root");
    }

    public VBox getRoot() {
        return root;
    }

    public static String screenId() {
        return "match-history";
    }

    public static String displayName() {
        return "Match History";
    }

    private void rebuild() {
        list.getChildren().clear();
        List<MatchSummary> summaries = MatchArchive.list();
        if (summaries.isEmpty()) {
            Label empty = ScreenStub.muted("No saved matches yet. Finish a game and it will appear here.");
            list.getChildren().add(empty);
            return;
        }
        DateTimeFormatter fmt = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm")
                .withZone(ZoneId.systemDefault());
        for (MatchSummary summary : summaries) {
            Label result = new Label(summary.resultLabel());
            result.getStyleClass().add("dest-title");
            Label detail = new Label(fmt.format(summary.startedAt())
                    + "  ·  " + summary.mode().replace('_', ' ')
                    + "  ·  " + summary.moveCount() + " moves"
                    + "  ·  " + summary.darkName() + " vs " + summary.lightName());
            detail.getStyleClass().add("dest-subtitle");
            detail.setWrapText(true);
            Button open = new Button("OPEN IN ANALYSIS");
            open.getStyleClass().add("primary-cta");
            open.setOnAction(e -> {
                if (controller != null) {
                    controller.loadArchive(summary);
                }
                if (onNavigate != null) {
                    onNavigate.accept("match-analysis");
                }
            });
            Button delete = new Button("DELETE");
            delete.getStyleClass().add("action-button");
            delete.setOnAction(e -> {
                MatchArchive.delete(summary.id());
                rebuild();
            });
            Region spacer = new Region();
            HBox.setHgrow(spacer, Priority.ALWAYS);
            HBox row = new HBox(12, new VBox(4, result, detail), spacer, open, delete);
            row.setAlignment(Pos.CENTER_LEFT);
            row.getStyleClass().add("preview-panel");
            row.setPadding(new Insets(12));
            list.getChildren().add(row);
        }
    }
}
