import type { EntityMetadata } from '../interfaces/metadata.js';
import { periodMetadata } from './period.metadata.js';
import { timetableEntryMetadata } from './timetable-entry.metadata.js';
import { studentAttendanceMetadata } from './student-attendance.metadata.js';
import { staffAttendanceMetadata } from './staff-attendance.metadata.js';
import { examinationMetadata } from './examination.metadata.js';
import { markMetadata } from './mark.metadata.js';
import { gradeMetadata } from './grade.metadata.js';
import { resultMetadata } from './result.metadata.js';
import { subjectGroupMetadata } from './subject-group.metadata.js';
import { classSubjectMetadata } from './class-subject.metadata.js';
import { sectionTeacherMetadata } from './section-teacher.metadata.js';
import { teacherSubjectMetadata } from './teacher-subject.metadata.js';
import { teacherAssignmentMetadata } from './teacher-assignment.metadata.js';
import { timetableMetadata } from './timetable.metadata.js';
import { curriculumMetadata } from './curriculum.metadata.js';
import { lessonPlanMetadata } from './lesson-plan.metadata.js';
import { homeworkMetadata } from './homework.metadata.js';
import { assignmentMetadata } from './assignment.metadata.js';
import { assignmentSubmissionMetadata } from './assignment-submission.metadata.js';
import { attendanceRuleMetadata } from './attendance-rule.metadata.js';
import { attendanceCorrectionMetadata } from './attendance-correction.metadata.js';
import { attendanceLeaveMappingMetadata } from './attendance-leave-mapping.metadata.js';
import { examTypeMetadata } from './exam-type.metadata.js';
import { examScheduleMetadata } from './exam-schedule.metadata.js';
import { examSubjectMetadata } from './exam-subject.metadata.js';
import { examRegistrationMetadata } from './exam-registration.metadata.js';
import { markEntrySessionMetadata } from './mark-entry-session.metadata.js';
import { gradingScaleMetadata } from './grading-scale.metadata.js';
import { reportCardMetadata } from './report-card.metadata.js';
import { resultPublishingMetadata } from './result-publishing.metadata.js';

export const phase6Metadata: EntityMetadata[] = [
  periodMetadata,
  timetableEntryMetadata,
  studentAttendanceMetadata,
  staffAttendanceMetadata,
  examinationMetadata,
  markMetadata,
  gradeMetadata,
  resultMetadata,
  subjectGroupMetadata,
  classSubjectMetadata,
  sectionTeacherMetadata,
  teacherSubjectMetadata,
  teacherAssignmentMetadata,
  timetableMetadata,
  curriculumMetadata,
  lessonPlanMetadata,
  homeworkMetadata,
  assignmentMetadata,
  assignmentSubmissionMetadata,
  attendanceRuleMetadata,
  attendanceCorrectionMetadata,
  attendanceLeaveMappingMetadata,
  examTypeMetadata,
  examScheduleMetadata,
  examSubjectMetadata,
  examRegistrationMetadata,
  markEntrySessionMetadata,
  gradingScaleMetadata,
  reportCardMetadata,
  resultPublishingMetadata,
];
