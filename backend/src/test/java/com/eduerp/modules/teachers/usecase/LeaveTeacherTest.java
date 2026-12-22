package com.eduerp.modules.teachers.usecase;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.eduerp.core.exception.AppValidationException;
import com.eduerp.modules.courses.ClassLifecycleException;
import com.eduerp.modules.courses.CoursesManagement;
import com.eduerp.modules.teachers.TeachersConstants;
import com.eduerp.modules.teachers.TeachersEvents;
import com.eduerp.modules.teachers.dto.LeaveTeacherRequest;
import com.eduerp.modules.teachers.internal.access.TeacherBranchGuard;
import com.eduerp.modules.teachers.internal.model.TeacherProfile;
import com.eduerp.modules.teachers.internal.repository.TeacherProfileRepository;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.context.ApplicationEventPublisher;

@ExtendWith(MockitoExtension.class)
class LeaveTeacherTest {

    private static final UUID PROFILE_ID = UUID.randomUUID();
    private static final UUID ACTOR_ID = UUID.randomUUID();
    private static final UUID BRANCH_ID = UUID.randomUUID();
    private static final LocalDate TODAY = LocalDate.now(ZoneId.of(TeachersConstants.Schedules.CENTER_ZONE_ID));

    @Mock
    TeacherProfileRepository profiles;

    @Mock
    TeacherBranchGuard branchGuard;

    @Mock
    CoursesManagement courses;

    @Mock
    ApplicationEventPublisher events;

    @InjectMocks
    LeaveTeacher useCase;

    private TeacherProfile profile;

    @BeforeEach
    void setUp() {
        profile = new TeacherProfile(UUID.randomUUID(), List.of("Toán"), null, null);
        when(profiles.findById(PROFILE_ID)).thenReturn(Optional.of(profile));
    }

    @Test
    void firstLeaveStoresLastWorkDateAndPublishesTeacherLeft() {
        var lastWorkDate = TODAY.minusDays(3);

        useCase.execute(PROFILE_ID, ACTOR_ID, BRANCH_ID, new LeaveTeacherRequest(lastWorkDate));

        assertThat(profile.isActive()).isFalse();
        assertThat(profile.getDeactivatedOn()).isEqualTo(lastWorkDate);
        verify(events).publishEvent(new TeachersEvents.TeacherLeft(PROFILE_ID, ACTOR_ID, BRANCH_ID));
    }

    @Test
    void leavingIsBlockedWhileTheTeacherStillHasOpenClasses() {
        when(courses.openClassCountOf(profile.getAccountId())).thenReturn(2L);

        assertThatThrownBy(() -> useCase.execute(PROFILE_ID, ACTOR_ID, BRANCH_ID,
                new LeaveTeacherRequest(TODAY)))
                .isInstanceOf(ClassLifecycleException.TeacherHasOpenClasses.class);
        assertThat(profile.isActive()).isTrue();
    }

    /** Nhập nhầm 15 thay vì 25: gọi lại với người đã nghỉ là sửa ngày, và lần sửa có dấu vết riêng trong nhật ký. */
    @Test
    void callingAgainForATeacherWhoLeftCorrectsTheLastWorkDate() {
        profile.leave(TODAY.minusDays(10));
        var corrected = TODAY.minusDays(1);

        useCase.execute(PROFILE_ID, ACTOR_ID, BRANCH_ID, new LeaveTeacherRequest(corrected));

        assertThat(profile.getDeactivatedOn()).isEqualTo(corrected);
        verify(events).publishEvent(new TeachersEvents.TeacherLastWorkDateCorrected(PROFILE_ID, ACTOR_ID, BRANCH_ID));
    }

    @Test
    void sameDateForATeacherWhoLeftChangesNothing() {
        var lastWorkDate = TODAY.minusDays(5);
        profile.leave(lastWorkDate);

        useCase.execute(PROFILE_ID, ACTOR_ID, BRANCH_ID, new LeaveTeacherRequest(lastWorkDate));

        verify(events, never()).publishEvent(any());
    }

    @Test
    void correctionToAFutureDateIsRejectedLikeTheFirstLeave() {
        var lastWorkDate = TODAY.minusDays(5);
        profile.leave(lastWorkDate);

        assertThatThrownBy(() -> useCase.execute(PROFILE_ID, ACTOR_ID, BRANCH_ID,
                new LeaveTeacherRequest(TODAY.plusDays(1))))
                .isInstanceOf(AppValidationException.class);
        assertThat(profile.getDeactivatedOn()).isEqualTo(lastWorkDate);
    }
}
