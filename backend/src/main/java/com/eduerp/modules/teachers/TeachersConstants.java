package com.eduerp.modules.teachers;

/**
 * Hằng số của module teachers, nằm ở base package vì {@code dto}, {@code internal.model} và module
 * {@code payroll} đều tham chiếu - mirror {@code CoursesConstants}.
 */
public final class TeachersConstants {

    private TeachersConstants() {
    }

    public static final class Limits {
        private Limits() {
        }

        public static final int MAX_DEPENDENTS = 20;
    }

    public static final class Schedules {
        private Schedules() {
        }

        public static final String CENTER_ZONE_ID = "Asia/Ho_Chi_Minh";
    }
}
