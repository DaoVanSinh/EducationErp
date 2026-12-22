package com.eduerp.modules.courses.internal.rules;

import com.eduerp.core.exception.AppValidationException;
import com.eduerp.modules.courses.ClassLifecycleException;
import com.eduerp.modules.courses.CoursesConstants;
import com.eduerp.modules.courses.dto.WeeklyScheduleSlot;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

/**
 * Luật vòng đời lớp - thuần, không I/O, test được bằng {@code new}. Use case
 * nạp dữ liệu (sĩ số đang học,
 * hôm nay) rồi hỏi ở đây; ném lỗi nghĩa là "không được", không ném là được.
 */
public final class ClassLifecycleRules {

    private ClassLifecycleRules() {
    }

    /**
     * Điều kiện khai giảng: đang tuyển sinh, đã tới ngày khai giảng, có lịch học,
     * đủ sĩ số tối thiểu. Thứ tự
     * kiểm tra là thứ tự người dùng cần sửa: sai trạng thái thì không gì khác có
     * nghĩa.
     */
    public static void requireStartable(UUID classId, CoursesConstants.ClassStatus status, LocalDate startDate,
            LocalDate today, boolean hasSchedule, long activeEnrollments, int minSeats) {
        if (status != CoursesConstants.ClassStatus.ENROLLING) {
            throw new ClassLifecycleException.InvalidTransition(classId, status,
                    CoursesConstants.ClassStatus.IN_PROGRESS);
        }
        if (today.isBefore(startDate)) {
            throw new ClassLifecycleException.StartDateNotReached(startDate);
        }
        if (!hasSchedule) {
            throw new ClassLifecycleException.NoSchedule();
        }
        if (activeEnrollments < minSeats) {
            throw new ClassLifecycleException.NotEnoughStudents(activeEnrollments, minSeats);
        }
    }

    /**
     * Cùng điều kiện với {@link #requireStartable}, dạng boolean cho tác vụ tự khai
     * giảng (không ném).
     */
    public static boolean isStartable(CoursesConstants.ClassStatus status, LocalDate startDate, LocalDate today,
            boolean hasSchedule, long activeEnrollments, int minSeats) {
        return status == CoursesConstants.ClassStatus.ENROLLING && !today.isBefore(startDate) && hasSchedule
                && activeEnrollments >= minSeats;
    }

    public static void requireCompletable(UUID classId, CoursesConstants.ClassStatus status) {
        if (status != CoursesConstants.ClassStatus.IN_PROGRESS) {
            throw new ClassLifecycleException.InvalidTransition(classId, status,
                    CoursesConstants.ClassStatus.COMPLETED);
        }
    }

    /**
     * Chỉ huỷ được lớp chưa khai giảng; lớp đang học thì phải kết thúc (có điểm, có
     * điểm danh).
     */
    public static void requireCancellable(UUID classId, CoursesConstants.ClassStatus status) {
        if (status != CoursesConstants.ClassStatus.ENROLLING) {
            throw new ClassLifecycleException.InvalidTransition(classId, status,
                    CoursesConstants.ClassStatus.CANCELLED);
        }
    }

    public static void requireEditable(UUID classId, CoursesConstants.ClassStatus status) {
        if (!status.isOpen()) {
            throw new ClassLifecycleException.NotEditable(classId, status);
        }
    }

    /**
     * Sĩ số tối thiểu không vượt tối đa; ngày kết thúc dự kiến (nếu có) không trước
     * ngày khai giảng.
     */
    public static void requireValidPlan(int minSeats, int maxSeats, LocalDate startDate, LocalDate endDate) {
        if (minSeats > maxSeats) {
            throw new AppValidationException("minSeats", "Sĩ số tối thiểu không được lớn hơn sĩ số tối đa");
        }
        if (endDate != null && endDate.isBefore(startDate)) {
            throw new AppValidationException("endDate", "Ngày kết thúc dự kiến không được trước ngày khai giảng");
        }
    }

    /**
     * Mỗi buổi trong lịch tuần phải có giờ kết thúc sau giờ bắt đầu. Thiếu luật này
     * thì buổi 20:00-20:00 lọt qua:
     * điểm danh tính 0 phút dạy, còn kiểm tra trùng lịch không bao giờ thấy buổi đó
     * trùng với buổi nào.
     * Hai buổi của cùng một lớp cũng không được chồng giờ trong cùng một thứ: lớp
     * không học hai buổi cùng lúc,
     * và buổi trùng làm số buổi/tuần, ngày kết thúc dự kiến và điểm danh bị nhân
     * đôi.
     */
    public static void requireValidSchedule(List<WeeklyScheduleSlot> schedule) {
        for (var slot : schedule) {
            if (!slot.endTime().isAfter(slot.startTime())) {
                throw new AppValidationException("schedule", "Giờ kết thúc phải sau giờ bắt đầu");
            }
        }
        for (int i = 0; i < schedule.size(); i++) {
            for (int j = i + 1; j < schedule.size(); j++) {
                if (overlaps(schedule.get(i), schedule.get(j))) {
                    throw new AppValidationException("schedule", "Hai buổi trong lịch bị trùng giờ cùng một buổi");
                }
            }
        }
    }

    private static boolean overlaps(WeeklyScheduleSlot a, WeeklyScheduleSlot b) {
        return a.dayOfWeek() == b.dayOfWeek() && a.startTime().isBefore(b.endTime())
                && b.startTime().isBefore(a.endTime());
    }

    public static void requireStartDateNotPast(LocalDate startDate, LocalDate today) {
        if (startDate.isBefore(today)) {
            throw new AppValidationException("startDate", "Ngày khai giảng không được ở quá khứ");
        }
    }

    public static void requireSeatsCoverEnrolled(int maxSeats, long activeEnrollments) {
        if (maxSeats < activeEnrollments) {
            throw new ClassLifecycleException.SeatsBelowEnrolled(maxSeats, activeEnrollments);
        }
    }
}
