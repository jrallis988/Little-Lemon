package com.lattice.checkers.ui;

import com.lattice.checkers.controller.GameController;
import com.lattice.checkers.ui.screens.AiLabScreen;
import com.lattice.checkers.ui.screens.GameBoardScreen;
import com.lattice.checkers.ui.screens.HomeScreen;
import com.lattice.checkers.ui.screens.HowToPlayScreen;
import com.lattice.checkers.ui.screens.MatchAnalysisScreen;
import com.lattice.checkers.ui.screens.MatchCompleteScreen;
import com.lattice.checkers.ui.screens.MatchHistoryScreen;
import com.lattice.checkers.ui.screens.NewGameScreen;
import com.lattice.checkers.ui.screens.ScreenGallery;
import com.lattice.checkers.ui.screens.SettingsScreen;
import com.lattice.checkers.ui.theme.LatticeTheme;
import javafx.application.Application;
import javafx.geometry.Insets;
import javafx.geometry.Pos;
import javafx.scene.Node;
import javafx.scene.Scene;
import javafx.scene.control.Button;
import javafx.scene.control.Label;
import javafx.scene.input.KeyCode;
import javafx.scene.input.KeyCodeCombination;
import javafx.scene.input.KeyCombination;
import javafx.scene.layout.BorderPane;
import javafx.scene.layout.HBox;
import javafx.scene.layout.Priority;
import javafx.scene.layout.StackPane;
import javafx.stage.Stage;

/**
 * JavaFX entry point. Player-facing title is Frogger Checkers.
 */
public final class LatticeApplication extends Application {

    public static final String APP_NAME = "Frogger Checkers";
    public static final String WORDMARK = "FROGGER CHECKERS";

    private Stage stage;
    private BorderPane shell;
    private HBox chrome;
    private Label screenLabel;
    private GameController controller;
    private boolean reducedMotion;
    private String currentScreen = "home";
    private AiLabScreen liveLab;

    @Override
    public void start(Stage stage) {
        this.stage = stage;
        this.controller = new GameController();
        this.reducedMotion = detectReducedMotion();

        LatticeTheme.loadFonts();

        shell = new BorderPane();
        shell.getStyleClass().add("app-shell");

        screenLabel = new Label();
        screenLabel.getStyleClass().add("chrome-label");

        Button home = chromeButton("Home", () -> show("home"));
        HBox left = new HBox(8, home);
        if (developerMode()) {
            left.getChildren().add(chromeButton("All screens", () -> show("gallery")));
        }
        left.setAlignment(Pos.CENTER_LEFT);

        chrome = new HBox(16, left, screenLabel);
        chrome.setAlignment(Pos.CENTER_LEFT);
        chrome.setPadding(new Insets(10, 16, 10, 16));
        chrome.getStyleClass().add("app-chrome");
        HBox.setHgrow(screenLabel, Priority.ALWAYS);
        screenLabel.setMaxWidth(Double.MAX_VALUE);
        screenLabel.setAlignment(Pos.CENTER_RIGHT);

        shell.setTop(chrome);

        Scene scene = new Scene(shell, 1520, 980);
        LatticeTheme.apply(scene);
        scene.getAccelerators().put(
                new KeyCodeCombination(KeyCode.N, KeyCombination.SHORTCUT_DOWN),
                () -> show("new-game"));
        scene.setOnKeyPressed(e -> {
            if (e.getCode() == KeyCode.ESCAPE && !"home".equals(currentScreen)) {
                show("home");
                e.consume();
            } else if ("ai-lab".equals(currentScreen) && liveLab != null
                    && e.getCode() == KeyCode.SPACE) {
                liveLab.toggleWatch();
                e.consume();
            }
        });

        stage.setTitle(APP_NAME);
        stage.setScene(scene);
        stage.setMinWidth(1280);
        stage.setMinHeight(860);
        stage.show();

        show("home");
    }

    private void show(String id) {
        liveLab = null;
        currentScreen = id;
        Node content = switch (id) {
            case "gallery" -> developerMode()
                    ? new ScreenGallery(this::show).getRoot()
                    : new HomeScreen(controller, this::show, reducedMotion).getRoot();
            case "home" -> new HomeScreen(controller, this::show, reducedMotion).getRoot();
            case "new-game" -> new NewGameScreen(controller, this::show, reducedMotion).getRoot();
            case "game-board" -> new GameBoardScreen(controller, this::show, reducedMotion).getRoot();
            case "match-complete" -> new MatchCompleteScreen(controller, this::show).getRoot();
            case "match-analysis" -> new MatchAnalysisScreen(controller, this::show, reducedMotion).getRoot();
            case "ai-lab" -> {
                liveLab = new AiLabScreen(controller, this::show, reducedMotion);
                yield liveLab.getRoot();
            }
            case "how-to-play" -> new HowToPlayScreen(this::show, reducedMotion).getRoot();
            case "settings" -> new SettingsScreen(this::show).getRoot();
            case "match-history" -> new MatchHistoryScreen(controller, this::show).getRoot();
            default -> new StackPane(new Label("Unknown screen: " + id));
        };

        boolean hideChrome = "game-board".equals(id) || "match-complete".equals(id)
                || "match-analysis".equals(id) || "ai-lab".equals(id);
        shell.setTop(hideChrome ? null : chrome);
        shell.setCenter(content);
        screenLabel.setText(ScreenGallery.displayName(id));
        stage.setTitle(APP_NAME + " — " + ScreenGallery.displayName(id));
    }

    private static Button chromeButton(String text, Runnable action) {
        Button button = new Button(text);
        button.getStyleClass().add("chrome-button");
        button.setOnAction(e -> action.run());
        return button;
    }

    public static boolean developerMode() {
        return Boolean.getBoolean("dev.mode")
                || "true".equalsIgnoreCase(System.getenv("FROGGER_DEV_MODE"));
    }

    private static boolean detectReducedMotion() {
        String env = System.getenv("LATTICE_REDUCED_MOTION");
        if (env != null && (env.equals("1") || env.equalsIgnoreCase("true"))) {
            return true;
        }
        // Best-effort GTK setting
        try {
            Process process = new ProcessBuilder(
                    "gsettings", "get", "org.gnome.desktop.interface", "enable-animations")
                    .redirectErrorStream(true)
                    .start();
            String out = new String(process.getInputStream().readAllBytes()).trim();
            process.waitFor();
            return out.equals("false");
        } catch (Exception ignored) {
            return false;
        }
    }

    public static void main(String[] args) {
        launch(args);
    }
}
