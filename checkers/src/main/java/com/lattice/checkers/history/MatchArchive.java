package com.lattice.checkers.history;

import com.lattice.checkers.controller.UserPreferences;
import com.lattice.checkers.model.GameStatus;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;

/**
 * Saves completed matches as plain text under {@code ~/.frogger-checkers/matches}.
 */
public final class MatchArchive {

    private MatchArchive() {
    }

    public static Path directory() {
        return UserPreferences.get().directory().resolve("matches");
    }

    public static void save(MatchSummary summary) {
        java.util.Objects.requireNonNull(summary);
        try {
            Files.createDirectories(directory());
            Path file = directory().resolve(summary.id() + ".txt");
            String body = "id=" + summary.id() + "\n"
                    + "started=" + summary.startedAt() + "\n"
                    + "mode=" + summary.mode() + "\n"
                    + "dark=" + summary.darkName() + "\n"
                    + "light=" + summary.lightName() + "\n"
                    + "result=" + summary.result().name() + "\n"
                    + "moves=" + summary.moveCount() + "\n"
                    + "tape=" + String.join(",", summary.americanMoves()) + "\n";
            Files.writeString(file, body, StandardCharsets.UTF_8);
        } catch (IOException ignored) {
            // History is best-effort.
        }
    }

    public static List<MatchSummary> list() {
        Path dir = directory();
        if (!Files.isDirectory(dir)) {
            return List.of();
        }
        List<MatchSummary> summaries = new ArrayList<>();
        try (var stream = Files.list(dir)) {
            stream.filter(path -> path.getFileName().toString().endsWith(".txt"))
                    .forEach(path -> read(path).ifPresent(summaries::add));
        } catch (IOException ignored) {
            return List.of();
        }
        summaries.sort(Comparator.comparing(MatchSummary::startedAt).reversed());
        return List.copyOf(summaries);
    }

    public static void delete(String id) {
        try {
            Files.deleteIfExists(directory().resolve(id + ".txt"));
        } catch (IOException ignored) {
            // ignore
        }
    }

    private static Optional<MatchSummary> read(Path path) {
        try {
            List<String> lines = Files.readAllLines(path, StandardCharsets.UTF_8);
            String id = "";
            Instant started = Instant.EPOCH;
            String mode = "HUMAN_VS_HUMAN";
            String dark = "Frogger";
            String light = "Traffic";
            GameStatus result = GameStatus.DARK_WINS;
            int moves = 0;
            List<String> tape = List.of();
            for (String line : lines) {
                int eq = line.indexOf('=');
                if (eq < 0) {
                    continue;
                }
                String key = line.substring(0, eq);
                String value = line.substring(eq + 1);
                switch (key) {
                    case "id" -> id = value;
                    case "started" -> started = Instant.parse(value);
                    case "mode" -> mode = value;
                    case "dark" -> dark = value;
                    case "light" -> light = value;
                    case "result" -> result = GameStatus.valueOf(value);
                    case "moves" -> moves = Integer.parseInt(value);
                    case "tape" -> tape = value.isBlank() ? List.of() : List.of(value.split(","));
                    default -> {
                    }
                }
            }
            if (id.isBlank()) {
                return Optional.empty();
            }
            return Optional.of(new MatchSummary(id, started, mode, dark, light, result, moves, tape));
        } catch (RuntimeException | IOException ignored) {
            return Optional.empty();
        }
    }

}
