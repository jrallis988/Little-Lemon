package com.lattice.checkers.controller;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Objects;
import java.util.Properties;

/**
 * Persistent desktop preferences. Missing values fall back to checkers-first defaults.
 */
public final class UserPreferences {

    private static final UserPreferences INSTANCE = new UserPreferences();

    private boolean squareNumbers = true;
    private HintLevel hintLevel = HintLevel.FULL;
    private boolean soundEffects = false;
    private boolean highContrastPieces = false;
    private boolean humanPlaysFrogger = true;
    private double animationSpeed = 1.0;

    private UserPreferences() {
        load();
    }

    public static UserPreferences get() {
        return INSTANCE;
    }

    public boolean squareNumbers() {
        return squareNumbers;
    }

    public void setSquareNumbers(boolean squareNumbers) {
        this.squareNumbers = squareNumbers;
        save();
    }

    public HintLevel hintLevel() {
        return hintLevel;
    }

    public void setHintLevel(HintLevel hintLevel) {
        this.hintLevel = Objects.requireNonNull(hintLevel);
        save();
    }

    public boolean soundEffects() {
        return soundEffects;
    }

    public void setSoundEffects(boolean soundEffects) {
        this.soundEffects = soundEffects;
        save();
    }

    public boolean highContrastPieces() {
        return highContrastPieces;
    }

    public void setHighContrastPieces(boolean highContrastPieces) {
        this.highContrastPieces = highContrastPieces;
        save();
    }

    public boolean humanPlaysFrogger() {
        return humanPlaysFrogger;
    }

    public void setHumanPlaysFrogger(boolean humanPlaysFrogger) {
        this.humanPlaysFrogger = humanPlaysFrogger;
        save();
    }

    public double animationSpeed() {
        return animationSpeed;
    }

    public void setAnimationSpeed(double animationSpeed) {
        this.animationSpeed = Math.max(0.5, Math.min(4.0, animationSpeed));
        save();
    }

    public Path directory() {
        String override = System.getProperty("frogger.checkers.home");
        if (override != null && !override.isBlank()) {
            return Path.of(override);
        }
        return Path.of(System.getProperty("user.home"), ".frogger-checkers");
    }

    private Path file() {
        return directory().resolve("settings.properties");
    }

    private void load() {
        Path path = file();
        if (!Files.isRegularFile(path)) {
            return;
        }
        Properties properties = new Properties();
        try (InputStream in = Files.newInputStream(path)) {
            properties.load(in);
        } catch (IOException ignored) {
            return;
        }
        squareNumbers = Boolean.parseBoolean(properties.getProperty("squareNumbers", "true"));
        try {
            hintLevel = HintLevel.valueOf(properties.getProperty("hintLevel", HintLevel.FULL.name()));
        } catch (IllegalArgumentException ignored) {
            hintLevel = HintLevel.FULL;
        }
        soundEffects = Boolean.parseBoolean(properties.getProperty("soundEffects", "false"));
        highContrastPieces = Boolean.parseBoolean(properties.getProperty("highContrastPieces", "false"));
        humanPlaysFrogger = Boolean.parseBoolean(properties.getProperty("humanPlaysFrogger", "true"));
        try {
            animationSpeed = Double.parseDouble(properties.getProperty("animationSpeed", "1.0"));
        } catch (NumberFormatException ignored) {
            animationSpeed = 1.0;
        }
    }

    private void save() {
        try {
            Files.createDirectories(directory());
            Properties properties = new Properties();
            properties.setProperty("squareNumbers", Boolean.toString(squareNumbers));
            properties.setProperty("hintLevel", hintLevel.name());
            properties.setProperty("soundEffects", Boolean.toString(soundEffects));
            properties.setProperty("highContrastPieces", Boolean.toString(highContrastPieces));
            properties.setProperty("humanPlaysFrogger", Boolean.toString(humanPlaysFrogger));
            properties.setProperty("animationSpeed", Double.toString(animationSpeed));
            try (OutputStream out = Files.newOutputStream(file())) {
                properties.store(out, "Frogger Checkers");
            }
        } catch (IOException ignored) {
            // Preferences are best-effort on a locked or missing home directory.
        }
    }
}
