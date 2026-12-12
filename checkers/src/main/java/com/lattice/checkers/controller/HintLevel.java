package com.lattice.checkers.controller;

/**
 * How much the board highlights legal play. Never changes the rules.
 */
public enum HintLevel {
    FULL("Full move hints", "Show every legal destination."),
    MANDATORY_ONLY("Mandatory-jump cues only", "Highlight captures when a jump is required."),
    TOURNAMENT("Tournament", "No move hints.");

    private final String displayName;
    private final String summary;

    HintLevel(String displayName, String summary) {
        this.displayName = displayName;
        this.summary = summary;
    }

    public String displayName() {
        return displayName;
    }

    public String summary() {
        return summary;
    }

    public boolean showDestinations(boolean forcedCapture) {
        return switch (this) {
            case FULL -> true;
            case MANDATORY_ONLY -> forcedCapture;
            case TOURNAMENT -> false;
        };
    }

    public boolean showForcedOrigins() {
        return this != TOURNAMENT;
    }
}
