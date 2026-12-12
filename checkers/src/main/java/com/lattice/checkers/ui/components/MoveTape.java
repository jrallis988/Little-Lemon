package com.lattice.checkers.ui.components;

import com.lattice.checkers.controller.GameController;
import javafx.geometry.Insets;
import javafx.scene.control.Label;
import javafx.scene.control.ScrollPane;
import javafx.scene.layout.VBox;

/**
 * Live 1–32 checkers notation for the current match.
 */
public final class MoveTape extends VBox {

    private final GameController controller;
    private final VBox lines = new VBox(4);
    private final ScrollPane scroll = new ScrollPane();

    public MoveTape(GameController controller) {
        this.controller = controller;
        getStyleClass().addAll("preview-panel", "move-tape");
        setPadding(new Insets(12));
        setPrefWidth(168);
        setMinWidth(150);
        Label heading = new Label("MOVE TAPE");
        heading.getStyleClass().add("hud-caption");
        scroll.setContent(lines);
        scroll.setFitToWidth(true);
        scroll.setPrefHeight(420);
        scroll.getStyleClass().add("move-tape-scroll");
        getChildren().addAll(heading, scroll);
        refresh();
    }

    public void refresh() {
        lines.getChildren().clear();
        var tape = controller.americanTape();
        if (tape.isEmpty()) {
            Label empty = new Label("Opening. Frogger moves first.");
            empty.getStyleClass().add("muted-copy");
            empty.setWrapText(true);
            lines.getChildren().add(empty);
            return;
        }
        for (String row : tape) {
            Label line = new Label(row);
            line.getStyleClass().add("move-tape-line");
            line.setWrapText(true);
            lines.getChildren().add(line);
        }
        scroll.setVvalue(1.0);
    }
}
