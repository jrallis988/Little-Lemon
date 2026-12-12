package com.lattice.checkers.ui.screens;

import com.lattice.checkers.controller.HintLevel;
import com.lattice.checkers.controller.UserPreferences;
import com.lattice.checkers.ui.LatticeApplication;
import javafx.geometry.Insets;
import javafx.geometry.Pos;
import javafx.scene.control.Button;
import javafx.scene.control.CheckBox;
import javafx.scene.control.Label;
import javafx.scene.layout.HBox;
import javafx.scene.layout.VBox;
import java.util.function.Consumer;

/**
 * Persistent desktop preferences. Does not change checkers rules.
 */
public final class SettingsScreen {

    private final VBox root;

    public SettingsScreen() {
        this(null);
    }

    public SettingsScreen(Consumer<String> onNavigate) {
        UserPreferences prefs = UserPreferences.get();

        Label brand = new Label(LatticeApplication.WORDMARK);
        brand.getStyleClass().addAll("arcade-title", "board-wordmark");
        Label title = new Label("SETTINGS");
        title.getStyleClass().add("screen-title");
        Label subtitle = new Label("These options change how the Crossing looks and hints. They never change the rules.");
        subtitle.getStyleClass().add("screen-subtitle");
        subtitle.setWrapText(true);

        CheckBox numbers = new CheckBox("Show 1–32 square numbers");
        numbers.setSelected(prefs.squareNumbers());
        numbers.selectedProperty().addListener((obs, old, value) -> prefs.setSquareNumbers(value));

        CheckBox contrast = new CheckBox("High-contrast piece markers");
        contrast.setSelected(prefs.highContrastPieces());
        contrast.selectedProperty().addListener((obs, old, value) -> prefs.setHighContrastPieces(value));

        CheckBox sound = new CheckBox("Sound effects");
        sound.setSelected(prefs.soundEffects());
        sound.selectedProperty().addListener((obs, old, value) -> prefs.setSoundEffects(value));
        numbers.getStyleClass().add("settings-check");
        contrast.getStyleClass().add("settings-check");
        sound.getStyleClass().add("settings-check");

        Label speedHeading = new Label("PIECE ANIMATION SPEED");
        speedHeading.getStyleClass().add("panel-heading");
        HBox speeds = new HBox(8);
        speeds.setAlignment(Pos.CENTER_LEFT);
        for (double speed : new double[] {0.5, 1.0, 2.0}) {
            String label = speed == 0.5 ? "Slow" : speed == 1.0 ? "Normal" : "Fast";
            Button button = new Button(label);
            button.getStyleClass().add("difficulty-button");
            if (Math.abs(prefs.animationSpeed() - speed) < 0.01) {
                button.getStyleClass().add("difficulty-button-selected");
            }
            button.setOnAction(e -> {
                prefs.setAnimationSpeed(speed);
                speeds.getChildren().forEach(node ->
                        node.getStyleClass().remove("difficulty-button-selected"));
                button.getStyleClass().add("difficulty-button-selected");
            });
            speeds.getChildren().add(button);
        }

        Label hintHeading = new Label("MOVE HINTS");
        hintHeading.getStyleClass().add("panel-heading");
        HBox hints = new HBox(8);
        hints.setAlignment(Pos.CENTER_LEFT);
        for (HintLevel level : HintLevel.values()) {
            Button button = new Button(level.displayName());
            button.getStyleClass().add("difficulty-button");
            if (level == prefs.hintLevel()) {
                button.getStyleClass().add("difficulty-button-selected");
            }
            button.setOnAction(e -> {
                prefs.setHintLevel(level);
                hints.getChildren().forEach(node ->
                        node.getStyleClass().remove("difficulty-button-selected"));
                button.getStyleClass().add("difficulty-button-selected");
            });
            hints.getChildren().add(button);
        }

        VBox panel = new VBox(14, numbers, contrast, sound, hintHeading, hints, speedHeading, speeds);
        panel.getStyleClass().add("preview-panel");
        panel.setPadding(new Insets(20));
        panel.setMaxWidth(640);

        Button home = new Button("HOME");
        home.getStyleClass().add("action-button");
        home.setOnAction(e -> {
            if (onNavigate != null) {
                onNavigate.accept("home");
            }
        });

        root = new VBox(18, brand, title, subtitle, panel, home);
        root.setAlignment(Pos.TOP_CENTER);
        root.setPadding(new Insets(28, 40, 32, 40));
        root.getStyleClass().addAll("screen-root", "settings-root");
    }

    public VBox getRoot() {
        return root;
    }

    public static String screenId() {
        return "settings";
    }

    public static String displayName() {
        return "Settings";
    }
}
