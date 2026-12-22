package com.eduerp.modules.teachers.internal.util;

import com.eduerp.modules.teachers.dto.TeacherPayResponse;
import com.eduerp.modules.teachers.dto.TeacherPayTermsRequest;
import com.eduerp.modules.teachers.internal.model.TeacherProfile;

/** Chuyển giữa DTO và entity: {@code dto} và {@code internal.model} cùng tier, không phụ thuộc lẫn nhau. */
public final class TeacherPayMapper {

    private TeacherPayMapper() {
    }

    public static void apply(TeacherProfile profile, TeacherPayTermsRequest terms) {
        profile.applyPayTerms(terms.monthlySalary(), terms.workStartDate(), terms.probationEndDate(),
                terms.dependentCount());
    }

    public static TeacherPayResponse toResponse(TeacherProfile profile) {
        return new TeacherPayResponse(profile.getId(), profile.getMonthlySalary(), profile.getWorkStartDate(),
                profile.getProbationEndDate(), profile.getDependentCount());
    }
}
