package com.lattice.checkers.model;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/**
 * A legal or candidate move. Simple slides have a single destination; multi-jumps
 * carry an ordered {@code path} of landing squares after the origin.
 */
public record Move(Position from, List<Position> path) {

    public Move {
        Objects.requireNonNull(from, "from");
        Objects.requireNonNull(path, "path");
        if (path.isEmpty()) {
            throw new IllegalArgumentException("path must contain at least one landing square");
        }
        path = List.copyOf(path);
    }

    public static Move slide(Position from, Position to) {
        return new Move(from, List.of(to));
    }

    public static Move jump(Position from, Position... landings) {
        return new Move(from, List.of(landings));
    }

    public Position to() {
        return path.get(path.size() - 1);
    }

    public boolean isJump() {
        Position first = path.get(0);
        return Math.abs(first.row() - from.row()) == 2
                && Math.abs(first.col() - from.col()) == 2;
    }

    public List<Position> capturedSquares(Board board) {
        if (!isJump()) {
            return List.of();
        }
        List<Position> captured = new ArrayList<>();
        Position current = from;
        for (Position landing : path) {
            int mr = (current.row() + landing.row()) / 2;
            int mc = (current.col() + landing.col()) / 2;
            captured.add(new Position(mr, mc));
            current = landing;
        }
        return List.copyOf(captured);
    }

    public String notation() {
        return format(false);
    }

    /**
     * Standard checkers tape, e.g. {@code 11-15} or {@code 22x15}.
     */
    public String americanNotation() {
        return format(true);
    }

    /**
     * Parses standard checkers tape such as {@code 11-15}, {@code 22x15}, or {@code 22x15K}.
     */
    public static Move parseAmerican(String notation) {
        Objects.requireNonNull(notation, "notation");
        String raw = notation.trim();
        if (raw.endsWith("K") || raw.endsWith("k")) {
            raw = raw.substring(0, raw.length() - 1);
        }
        boolean jump = raw.indexOf('x') >= 0 || raw.indexOf('X') >= 0;
        String[] parts = raw.split(jump ? "[xX]" : "-");
        if (parts.length < 2) {
            throw new IllegalArgumentException("not American checkers notation: " + notation);
        }
        Position from = Position.fromAmericanNumber(Integer.parseInt(parts[0].trim()));
        Position[] landings = new Position[parts.length - 1];
        for (int i = 1; i < parts.length; i++) {
            landings[i - 1] = Position.fromAmericanNumber(Integer.parseInt(parts[i].trim()));
        }
        return jump ? Move.jump(from, landings) : Move.slide(from, landings[0]);
    }

    private String format(boolean american) {
        StringBuilder sb = new StringBuilder(american ? String.valueOf(from.americanNumber()) : fromLabel(from));
        String sep = isJump() ? "x" : "-";
        for (Position p : path) {
            sb.append(sep).append(american ? p.americanNumber() : fromLabel(p));
        }
        return sb.toString();
    }

    private static String fromLabel(Position p) {
        char file = (char) ('A' + p.col());
        int rank = Position.BOARD_SIZE - p.row();
        return "" + file + rank;
    }
}
