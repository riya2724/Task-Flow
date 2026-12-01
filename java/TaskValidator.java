package com.taskflow.util;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;

/**
 * ☕ TaskFlow Java Utility Module
 * ─────────────────────────────────
 * Handles deadline validation and task scheduling logic.
 * Can be compiled and run as a standalone microservice,
 * or called via ProcessBuilder from Node.js backend.
 *
 * Compile:  javac TaskValidator.java
 * Run:      java TaskValidator "2024-12-31" "high"
 */
public class TaskValidator {

    // ── Priority weights ──
    public enum Priority { LOW, MEDIUM, HIGH }

    public enum ValidationStatus {
        OK, OVERDUE, DUE_TODAY, DUE_SOON, FAR_FUTURE, INVALID_DATE
    }

    // ── Result record ──
    public static class ValidationResult {
        public final ValidationStatus status;
        public final String message;
        public final long daysRemaining;
        public final int urgencyScore; // 0–100

        public ValidationResult(ValidationStatus status, String message, long daysRemaining, int urgencyScore) {
            this.status = status;
            this.message = message;
            this.daysRemaining = daysRemaining;
            this.urgencyScore = urgencyScore;
        }

        @Override
        public String toString() {
            return String.format(
                "{\"status\":\"%s\",\"message\":\"%s\",\"daysRemaining\":%d,\"urgencyScore\":%d}",
                status, message, daysRemaining, urgencyScore
            );
        }
    }

    /**
     * Validates a task's due date and returns a rich result.
     * @param dueDate   ISO date string "YYYY-MM-DD" or null
     * @param priority  Task priority level
     * @return          ValidationResult with status and urgency score
     */
    public static ValidationResult validateDeadline(String dueDate, Priority priority) {
        if (dueDate == null || dueDate.isBlank()) {
            return new ValidationResult(ValidationStatus.OK, "✅ No deadline set", -1, 0);
        }

        LocalDate due;
        try {
            due = LocalDate.parse(dueDate);
        } catch (Exception e) {
            return new ValidationResult(ValidationStatus.INVALID_DATE, "❌ Invalid date format", -1, 0);
        }

        LocalDate today = LocalDate.now();
        long days = ChronoUnit.DAYS.between(today, due);

        // Base urgency from days
        int urgency;
        ValidationStatus status;
        String message;

        if (days < 0) {
            status = ValidationStatus.OVERDUE;
            urgency = 100;
            message = String.format("🔥 OVERDUE by %d day(s)! Immediate action required.", Math.abs(days));
        } else if (days == 0) {
            status = ValidationStatus.DUE_TODAY;
            urgency = 95;
            message = "⏰ Due TODAY! Complete this task now.";
        } else if (days <= 1) {
            status = ValidationStatus.DUE_SOON;
            urgency = 90;
            message = "🚨 Due TOMORROW! High urgency.";
        } else if (days <= 3) {
            status = ValidationStatus.DUE_SOON;
            urgency = 75;
            message = String.format("⚡ Due in %d days. Start soon!", days);
        } else if (days <= 7) {
            status = ValidationStatus.DUE_SOON;
            urgency = 55;
            message = String.format("📅 Due in %d days. Plan your work.", days);
        } else if (days <= 30) {
            status = ValidationStatus.OK;
            urgency = 30;
            message = String.format("✅ Due in %d days. Good planning!", days);
        } else {
            status = ValidationStatus.FAR_FUTURE;
            urgency = 10;
            message = String.format("🌟 Due in %d days. Long-term task.", days);
        }

        // Priority multiplier
        if (priority == Priority.HIGH)   urgency = Math.min(100, (int)(urgency * 1.25));
        if (priority == Priority.LOW)    urgency = Math.max(0,   (int)(urgency * 0.7));

        return new ValidationResult(status, message, days, urgency);
    }

    /**
     * Schedules reminder times based on priority and due date.
     * Returns a list of LocalDateTime reminder points.
     */
    public static List<LocalDateTime> scheduleReminders(String dueDate, Priority priority) {
        List<LocalDateTime> reminders = new ArrayList<>();
        if (dueDate == null) return reminders;

        LocalDate due;
        try { due = LocalDate.parse(dueDate); } catch (Exception e) { return reminders; }

        LocalDateTime dueTime = due.atTime(9, 0); // 9 AM on due day
        LocalDate today = LocalDate.now();
        long days = ChronoUnit.DAYS.between(today, due);

        if (days <= 0) {
            // Overdue — remind immediately
            reminders.add(LocalDateTime.now().plusMinutes(5));
            return reminders;
        }

        // HIGH priority — aggressive reminders
        if (priority == Priority.HIGH) {
            if (days >= 7)  reminders.add(dueTime.minusDays(7));
            if (days >= 3)  reminders.add(dueTime.minusDays(3));
            if (days >= 1)  reminders.add(dueTime.minusDays(1));
            reminders.add(dueTime.minusHours(3));
        }
        // MEDIUM priority
        else if (priority == Priority.MEDIUM) {
            if (days >= 3)  reminders.add(dueTime.minusDays(3));
            if (days >= 1)  reminders.add(dueTime.minusDays(1));
            reminders.add(dueTime.minusHours(2));
        }
        // LOW priority
        else {
            if (days >= 1)  reminders.add(dueTime.minusDays(1));
            reminders.add(dueTime.minusHours(1));
        }

        // Filter out past reminders
        LocalDateTime now = LocalDateTime.now();
        reminders.removeIf(r -> r.isBefore(now));

        return reminders;
    }

    /**
     * Batch validate a list of tasks and return overdue ones.
     * In real usage, pass task data as JSON via stdin.
     */
    public static void main(String[] args) {
        System.out.println("☕ TaskFlow Java Validator");
        System.out.println("─────────────────────────");

        // Demo run
        String[][] testCases = {
            { null,        "HIGH"   },
            { "2020-01-01","HIGH"   },
            { LocalDate.now().toString(), "MEDIUM" },
            { LocalDate.now().plusDays(2).toString(),  "HIGH"   },
            { LocalDate.now().plusDays(7).toString(),  "MEDIUM" },
            { LocalDate.now().plusDays(30).toString(), "LOW"    },
        };

        for (String[] tc : testCases) {
            Priority p = tc[1] != null ? Priority.valueOf(tc[1]) : Priority.MEDIUM;
            ValidationResult result = validateDeadline(tc[0], p);
            System.out.println("\nDate: " + tc[0] + " | Priority: " + p);
            System.out.println("→ " + result);

            List<LocalDateTime> reminders = scheduleReminders(tc[0], p);
            if (!reminders.isEmpty()) {
                System.out.println("  Reminders: " + reminders);
            }
        }

        // Command line usage: java TaskValidator "2024-12-31" "HIGH"
        if (args.length >= 2) {
            System.out.println("\n── CLI Result ──");
            Priority p = Priority.valueOf(args[1].toUpperCase());
            ValidationResult res = validateDeadline(args[0], p);
            System.out.println(res); // JSON output for Node.js to parse
        }
    }
}
