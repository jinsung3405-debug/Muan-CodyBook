/**
 * 중학교 1학년 기술·가정(가정 영역) '나만의 코디북 만들기' 수행평가
 * Google Apps Script (GAS) 백엔드 연동 스크립트 (Code.gs)
 *
 * [설치 및 배포 방법]
 * 1. Google Drive에서 새 스프레드시트를 만들고 [확장 프로그램] -> [Apps Script]를 엽니다.
 * 2. 아래 코드를 Code.gs에 붙여넣고 저장합니다.
 * 3. Google Classroom 성적·이름 자동 매칭 연동 시 좌측 [서비스(+)] -> [Google Classroom API]를 추가합니다.
 * 4. [배포] -> [새 배포] -> 유형: [웹 앱] 선택 (업데이트 시 [배포 관리] -> [새 버전])
 *    - 실행 주체: 나 (교사 본인)
 *    - 액세스 권한: 모든 사용자 (또는 학교 도메인 내 모든 사용자)
 * 5. 발급된 웹 앱 URL(.../exec)을 웹앱 우측 상단 [연동 설정] 모달에 입력합니다.
 */

var CONFIG = {
  IMAGE_FOLDER_NAME: '나만의_코디북_수행평가_이미지',
  REPORT_FOLDER_NAME: '나만의_코디북_채점결과_리포트',
  SHEET_SUBMISSIONS: '제출현황',
  SHEET_PEER_REVIEWS: '동료평가',
  SHEET_FINAL_GRADES: '최종성적'
};

/**
 * 연결 테스트 및 반별 갤러리 조회용 GET 엔드포인트
 */
function doGet(e) {
  var action = (e && e.parameter && e.parameter.action) ? e.parameter.action : 'ping';

  if (action === 'ping') {
    var ssUrl = '';
    try {
      var ssPing = SpreadsheetApp.getActiveSpreadsheet();
      if (ssPing) ssUrl = ssPing.getUrl();
    } catch (ignore) {}
    return jsonResponse({
      status: 'ok',
      message: '나만의 코디북 만들기 GAS 웹앱이 정상 연결되었습니다.',
      spreadsheetUrl: ssUrl,
      timestamp: new Date().toISOString()
    });
  }

  if (action === 'list') {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var subSheet = getOrCreateSheet_(ss, CONFIG.SHEET_SUBMISSIONS, getSubmissionHeaders_());
    var subRows = subSheet.getDataRange().getValues();

    // 최종성적 시트 맵 구성
    var gradeMap = {};
    var gradeSheet = ss.getSheetByName(CONFIG.SHEET_FINAL_GRADES);
    if (gradeSheet) {
      var gradeRows = gradeSheet.getDataRange().getValues();
      for (var g = 1; g < gradeRows.length; g++) {
        var gId = String(gradeRows[g][0] || '');
        if (!gId) continue;
        gradeMap[gId] = {
          tpoScore: Number(gradeRows[g][5] || 0),
          logicScore: Number(gradeRows[g][6] || 0),
          visualScore: Number(gradeRows[g][7] || 0),
          totalScore: Number(gradeRows[g][8] || 0),
          weightedScore: Number(gradeRows[g][9] || 0),
          teacherComment: String(gradeRows[g][11] || ''),
          confirmed: true,
          confirmedAt: gradeRows[g][1] ? String(gradeRows[g][1]) : undefined,
          classroomSynced: String(gradeRows[g][12] || '') === '완료',
          reportDocUrl: String(gradeRows[g][13] || '') || undefined,
          emailSent: String(gradeRows[g][14] || '').indexOf('발송 완료') === 0,
          emailRecipient: String(gradeRows[g][15] || '') || undefined
        };
      }
    }

    var items = [];
    for (var i = 1; i < subRows.length; i++) {
      var row = subRows[i];
      var subId = String(row[0] || '');
      if (!subId) continue;

      var driveUrl = String(row[10] || '');
      var displayImgUrl = toDriveThumbnailUrl_(driveUrl);

      var rawSnapshot = null;
      if (row.length > 20 && row[20]) {
        try {
          rawSnapshot = JSON.parse(String(row[20]));
        } catch (ignore) {}
      }

      var tpoParts = String(row[5] || '').split(' / ');
      var fallbackTpo = {
        time: tpoParts[0] || '',
        place: tpoParts[1] || '',
        purpose: tpoParts[2] || '',
        selectedTags: [],
        faceShape: '',
        bodyTraits: row[6] ? String(row[6]).split(', ') : [],
        customBodyNote: '',
        designElements: { line: [], color: [], pattern: [], texture: [], neckline: [], notes: {} }
      };

      var parsedTpo = (rawSnapshot && rawSnapshot.tpoPlan) ? rawSnapshot.tpoPlan : fallbackTpo;
      if (!parsedTpo.designElements) {
        parsedTpo.designElements = { line: [], color: [], pattern: [], texture: [], neckline: [], notes: {} };
      } else if (!parsedTpo.designElements.neckline) {
        parsedTpo.designElements.neckline = [];
      }

      var essayParts = (rawSnapshot && rawSnapshot.essayParts) ? rawSnapshot.essayParts : {
        q1ConceptRecall: String(row[11] || ''),
        qNecklineFaceMatch: '',
        q2Counterfactual: String(row[12] || ''),
        q3IntegratedEssay: String(row[13] || '')
      };

      items.push({
        id: subId,
        submittedAt: String(row[1] || ''),
        updatedAt: String(row[1] || ''),
        student: {
          grade: (rawSnapshot && rawSnapshot.student && rawSnapshot.student.grade) ? rawSnapshot.student.grade : 1,
          classNum: Number(row[2] || 1),
          studentNum: Number(row[3] || 1),
          name: String(row[4] || ''),
          email: (rawSnapshot && rawSnapshot.student && rawSnapshot.student.email) ? rawSnapshot.student.email : undefined
        },
        tpoPlan: parsedTpo,
        visualMode: String(row[9] || 'studio'),
        visualImageDataUrl: displayImgUrl,
        gasImageUrl: driveUrl,
        gasSynced: true,
        essayParts: essayParts,
        essay: essayParts.q3IntegratedEssay || '',
        formativeQuiz: (rawSnapshot && rawSnapshot.formativeQuiz) ? rawSnapshot.formativeQuiz : undefined,
        aiEvaluation: (rawSnapshot && rawSnapshot.aiEvaluation) ? rawSnapshot.aiEvaluation : undefined,
        teacherGrade: gradeMap[subId] || undefined
      });
    }

    var reviews = [];
    var peerSheet = ss.getSheetByName(CONFIG.SHEET_PEER_REVIEWS);
    if (peerSheet) {
      var peerRows = peerSheet.getDataRange().getValues();
      for (var p = 1; p < peerRows.length; p++) {
        var pr = peerRows[p];
        if (!pr[0]) continue;
        reviews.push({
          id: String(pr[0]),
          createdAt: String(pr[1] || ''),
          submissionId: String(pr[2] || ''),
          targetClassNum: Number(pr[3] || 1),
          targetStudentName: String(pr[4] || ''),
          reviewerClassNum: Number(pr[5] || 1),
          reviewerStudentNum: Number(pr[6] || 1),
          reviewerName: String(pr[7] || ''),
          tpoFitRating: Number(pr[8] || 5),
          designElementRating: Number(pr[9] || 5),
          visualQualityRating: Number(pr[10] || 5),
          comment: String(pr[11] || '')
        });
      }
    }

    return jsonResponse({ status: 'ok', submissions: items, peerReviews: reviews });
  }

  return jsonResponse({ status: 'ok' });
}

/**
 * 웹앱에서 전송한 학생 제출, 동료평가, 교사 최종 채점·리포트 데이터 처리
 */
function doPost(e) {
  try {
    var raw = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    var payload = JSON.parse(raw);
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var type = payload.type || 'submission';

    if (type === 'submission') {
      return handleSubmission_(ss, payload.data);
    }
    if (type === 'peer_review') {
      return handlePeerReview_(ss, payload.data);
    }
    if (type === 'teacher_grade') {
      return handleTeacherGrade_(ss, payload.data, payload.classroom);
    }

    return jsonResponse({ status: 'error', message: '알 수 없는 요청 유형입니다: ' + type });
  } catch (err) {
    return jsonResponse({ status: 'error', message: err.toString() });
  }
}

/**
 * 1) 학생 코디북 제출 처리: Drive 이미지 저장 + '제출현황' 시트 기록
 */
function handleSubmission_(ss, data) {
  var sheet = getOrCreateSheet_(ss, CONFIG.SHEET_SUBMISSIONS, getSubmissionHeaders_());

  var imageUrl = '';
  if (data.visualImageDataUrl && data.visualImageDataUrl.indexOf('data:image/') === 0) {
    var fileName = data.student.classNum + '반_' + data.student.studentNum + '번_' + data.student.name + '_' + Date.now() + '.png';
    imageUrl = saveBase64ImageToDrive_(data.visualImageDataUrl, fileName).url;
  }

  var tpoSummary = [data.tpoPlan.time, data.tpoPlan.place, data.tpoPlan.purpose].filter(Boolean).join(' / ');
  var bodyList = [];
  if (data.tpoPlan.faceShape) bodyList.push('얼굴형: ' + data.tpoPlan.faceShape);
  bodyList = bodyList.concat(data.tpoPlan.bodyTraits || []);
  if (data.tpoPlan.customBodyNote) bodyList.push(data.tpoPlan.customBodyNote);
  var bodySummary = bodyList.join(', ');

  var de = data.tpoPlan.designElements || {};
  var designSummary = [
    '선: ' + (de.line || []).join(', '),
    '색: ' + (de.color || []).join(', '),
    '무늬: ' + (de.pattern || []).join(', '),
    '재질: ' + (de.texture || []).join(', '),
    '네크라인: ' + (de.neckline || []).join(', ')
  ].join(' | ');

  var ai = data.aiEvaluation && data.aiEvaluation.teacherRecommendation ? data.aiEvaluation.teacherRecommendation : null;
  var aiTotal = ai ? (ai.tpoScore + ai.logicScore + ai.visualScore) : '';
  var parts = data.essayParts || {};

  var notes = de.notes || {};
  var noteKeys = ['line', 'color', 'pattern', 'texture', 'neckline'];
  var noteCount = 0;
  for (var k = 0; k < noteKeys.length; k++) {
    if (notes[noteKeys[k]] && String(notes[noteKeys[k]]).trim()) {
      noteCount++;
    }
  }
  var quizText = data.formativeQuiz ? (data.formativeQuiz.firstAttemptScore + '/6') : '';

  var q2Combined = '';
  if (parts.qNecklineFaceMatch) {
    q2Combined += '[얼굴형·네크라인] ' + parts.qNecklineFaceMatch;
  }
  if (parts.q2Counterfactual) {
    q2Combined += (q2Combined ? '\n\n' : '') + '[역질문] ' + parts.q2Counterfactual;
  }

  var snapshotJson = JSON.stringify({
    student: data.student,
    tpoPlan: data.tpoPlan,
    essayParts: parts,
    formativeQuiz: data.formativeQuiz || null,
    aiEvaluation: data.aiEvaluation || null
  });

  var rowValues = [
    data.id,
    data.submittedAt || new Date().toISOString(),
    data.student.classNum,
    data.student.studentNum,
    data.student.name,
    tpoSummary,
    bodySummary,
    designSummary,
    noteCount + '/5',
    data.visualMode,
    imageUrl,
    parts.q1ConceptRecall || '',
    q2Combined,
    parts.q3IntegratedEssay || data.essay || '',
    quizText,
    ai ? ai.tpoScore : '',
    ai ? ai.logicScore : '',
    ai ? ai.visualScore : '',
    aiTotal,
    ai ? ai.rationale : '',
    snapshotJson
  ];

  upsertRowById_(sheet, data.id, rowValues);

  return jsonResponse({
    status: 'ok',
    message: '구글 드라이브 이미지 저장 및 제출현황 시트 기록 완료',
    imageUrl: imageUrl
  });
}

/**
 * 2) 동료평가 기록 처리: '동료평가' 시트 추가
 */
function handlePeerReview_(ss, review) {
  var sheet = getOrCreateSheet_(ss, CONFIG.SHEET_PEER_REVIEWS, [
    '평가ID', '작성일시', '대상제출ID', '대상반', '대상이름',
    '평가자반', '평가자번호', '평가자이름',
    'TPO적합성(5)', '디자인요소(5)', '시각화완성도(5)', '긍정피드백'
  ]);

  sheet.appendRow([
    review.id,
    review.createdAt || new Date().toISOString(),
    review.submissionId,
    review.targetClassNum,
    review.targetStudentName,
    review.reviewerClassNum,
    review.reviewerStudentNum,
    review.reviewerName,
    review.tpoFitRating,
    review.designElementRating,
    review.visualQualityRating,
    review.comment
  ]);

  return jsonResponse({ status: 'ok', message: '동료평가 시트 기록 완료' });
}

/**
 * 3) 교사 최종 성적 확정:
 *    - 이름/이메일 기준 Google Classroom 성적 전송
 *    - 세부 채점기준표·총평·코디북 이미지가 담긴 학생별 Google Docs 리포트 생성
 *    - 학생 구글 계정 이메일로 결과 리포트 자동 발송
 *    - '최종성적' 시트 기록
 */
function handleTeacherGrade_(ss, gradePayload, classroomConfig) {
  var sheet = getOrCreateSheet_(ss, CONFIG.SHEET_FINAL_GRADES, [
    '제출ID', '확정일시', '반', '번호', '이름',
    'TPO적용(40)', '선정이유논리성(30)', '시각화완성도(30)', '최종총점(100)',
    '반영점수(40%)', '처리구분', '교사총평', '클래스룸반영', '구글문서리포트', '이메일발송', '수신이메일'
  ]);

  var g = gradePayload.teacherGrade;
  var s = gradePayload.student;
  var sub = gradePayload.submission || {};
  var opts = gradePayload.options || { syncClassroom: true, createDoc: true, sendEmail: true };

  var classroomSynced = false;
  var classroomMatchNote = '';
  var resolvedEmail = (s.email || '').trim();

  // 1) 이름/이메일 기준 Google Classroom 수강생 매칭 및 점수 전송
  if (classroomConfig && classroomConfig.courseId) {
    var crResult = syncGradeToClassroom_(
      classroomConfig.courseId,
      opts.syncClassroom !== false ? (classroomConfig.courseWorkId || '') : '',
      s,
      g.totalScore
    );
    classroomSynced = crResult.synced;
    classroomMatchNote = crResult.matchNote || '';
    if (!resolvedEmail && crResult.matchedEmail) {
      resolvedEmail = crResult.matchedEmail;
    }
  } else if (opts.syncClassroom !== false) {
    classroomMatchNote = '수업 ID 미설정';
  }

  // 2) 코디북 이미지 Blob 및 URL 확보
  var imgAsset = resolveSubmissionImage_(sub, s);

  var weighted = typeof g.weightedScore === 'number' ? g.weightedScore : Number((g.totalScore * 0.4).toFixed(1));
  var statusText = getSpecialStatusLabel_(g.specialStatus);

  // 3) 학생별 Google Docs 채점 결과 리포트 생성
  var reportDocUrl = '';
  if (opts.createDoc !== false) {
    reportDocUrl = createStudentReportDoc_(s, g, sub, imgAsset.blob, resolvedEmail, weighted, statusText);
  }

  // 4) 학생 구글 이메일로 세부 채점기준표·총평·결과 링크 발송
  var emailSent = false;
  var emailError = '';
  if (opts.sendEmail !== false) {
    if (resolvedEmail) {
      try {
        sendStudentReportEmail_(resolvedEmail, s, g, sub, imgAsset.blob, imgAsset.url, reportDocUrl, weighted, statusText);
        emailSent = true;
      } catch (mailErr) {
        emailError = mailErr.toString();
      }
    } else {
      emailError = '학생 이메일을 찾지 못해 메일 발송을 건너뛰었습니다.';
    }
  }

  var classroomStatusText = classroomSynced
    ? '완료'
    : (classroomMatchNote || '시트만 저장');

  var rowValues = [
    gradePayload.submissionId,
    g.confirmedAt || new Date().toISOString(),
    s.classNum,
    s.studentNum,
    s.name,
    g.tpoScore,
    g.logicScore,
    g.visualScore,
    g.totalScore,
    weighted,
    statusText,
    g.teacherComment || '',
    classroomStatusText,
    reportDocUrl,
    emailSent ? '발송 완료' : (emailError ? '미발송(' + emailError + ')' : '미발송'),
    resolvedEmail
  ];

  upsertRowById_(sheet, gradePayload.submissionId, rowValues);

  var statusParts = ['최종성적 시트 저장'];
  if (classroomSynced) statusParts.push('클래스룸 점수 반영');
  if (reportDocUrl) statusParts.push('구글 문서 리포트 생성');
  if (emailSent) statusParts.push('학생 메일 발송 완료');

  return jsonResponse({
    status: 'ok',
    message: statusParts.join(' · '),
    classroomSynced: classroomSynced,
    classroomMatchNote: classroomMatchNote,
    resolvedEmail: resolvedEmail,
    reportDocUrl: reportDocUrl,
    emailSent: emailSent,
    emailError: emailError
  });
}

/**
 * Google Classroom API 연동 함수 (이름 + 학반번호 + 이메일 자동 매칭)
 */
function syncGradeToClassroom_(courseId, courseWorkId, student, totalScore) {
  try {
    if (typeof Classroom === 'undefined') {
      return { synced: false, matchedEmail: '', matchNote: 'Apps Script에서 Google Classroom API 서비스 추가 필요' };
    }

    var allStudents = [];
    var pageToken = null;
    do {
      var listArgs = pageToken ? { pageSize: 100, pageToken: pageToken } : { pageSize: 100 };
      var studentsRes = Classroom.Courses.Students.list(courseId, listArgs);
      if (studentsRes.students && studentsRes.students.length) {
        allStudents = allStudents.concat(studentsRes.students);
      }
      pageToken = studentsRes.nextPageToken || null;
    } while (pageToken);

    var target = findClassroomStudent_(allStudents, student);
    if (!target.student) {
      return {
        synced: false,
        matchedEmail: '',
        matchNote: target.note || ('클래스룸에서 "' + student.name + '" 학생을 찾지 못함')
      };
    }

    var matchedEmail = (target.student.profile && target.student.profile.emailAddress) ? target.student.profile.emailAddress : '';
    if (!courseWorkId) {
      return {
        synced: false,
        matchedEmail: matchedEmail,
        matchNote: '과제 ID 미입력 (이메일만 매칭됨)'
      };
    }

    var subRes = Classroom.Courses.CourseWork.StudentSubmissions.list(courseId, courseWorkId, {
      userId: target.student.userId
    });
    var submissions = subRes.studentSubmissions || [];
    if (submissions.length === 0) {
      return {
        synced: false,
        matchedEmail: matchedEmail,
        matchNote: '클래스룸 해당 과제 제출물 항목 없음'
      };
    }

    var submissionId = submissions[0].id;
    Classroom.Courses.CourseWork.StudentSubmissions.patch(
      {
        draftGrade: totalScore,
        assignedGrade: totalScore
      },
      courseId,
      courseWorkId,
      submissionId,
      { updateMask: 'draftGrade,assignedGrade' }
    );

    return {
      synced: true,
      matchedEmail: matchedEmail,
      matchNote: '이름/계정 매칭 반영 완료'
    };
  } catch (err) {
    Logger.log('Classroom sync error: ' + err.toString());
    return { synced: false, matchedEmail: '', matchNote: '클래스룸 오류: ' + err.toString() };
  }
}

function findClassroomStudent_(students, student) {
  var explicitEmail = (student.email || '').trim().toLowerCase();
  if (explicitEmail) {
    for (var i = 0; i < students.length; i++) {
      var e = students[i].profile && students[i].profile.emailAddress ? students[i].profile.emailAddress.toLowerCase() : '';
      if (e === explicitEmail) {
        return { student: students[i], note: '' };
      }
    }
  }

  var targetName = String(student.name || '').replace(/\s+/g, '');
  if (!targetName) return { student: null, note: '학생 이름 없음' };

  var nameMatches = [];
  for (var j = 0; j < students.length; j++) {
    var profileName = (students[j].profile && students[j].profile.name && students[j].profile.name.fullName)
      ? String(students[j].profile.name.fullName).replace(/\s+/g, '')
      : '';
    if (!profileName) continue;
    if (profileName === targetName || profileName.indexOf(targetName) !== -1) {
      nameMatches.push(students[j]);
    }
  }

  if (nameMatches.length === 1) {
    return { student: nameMatches[0], note: '' };
  }

  if (nameMatches.length > 1) {
    var classStr = String(student.classNum);
    var numPad = (student.studentNum < 10 ? '0' : '') + String(student.studentNum);
    var classPad = (student.classNum < 10 ? '0' : '') + classStr;
    var code5 = '1' + classPad + numPad;
    var code4 = '1' + classStr + numPad;

    var narrowed = [];
    for (var k = 0; k < nameMatches.length; k++) {
      var p = nameMatches[k].profile || {};
      var combined = ((p.name && p.name.fullName) || '') + ' ' + (p.emailAddress || '');
      if (
        combined.indexOf(code5) !== -1 ||
        combined.indexOf(code4) !== -1 ||
        (combined.indexOf(classStr + '반') !== -1 && combined.indexOf(String(student.studentNum) + '번') !== -1)
      ) {
        narrowed.push(nameMatches[k]);
      }
    }
    if (narrowed.length === 1) {
      return { student: narrowed[0], note: '' };
    }
    return { student: null, note: '클래스룸 동명이인(' + nameMatches.length + '명) — 이메일 입력 필요' };
  }

  return { student: null, note: '' };
}

/**
 * 학생별 Google Docs 채점 결과 리포트 생성
 */
function createStudentReportDoc_(student, grade, submission, imageBlob, resolvedEmail, weightedScore, statusText) {
  var title = '[코디북 채점결과표] 1학년 ' + student.classNum + '반 ' + student.studentNum + '번 ' + student.name;
  var doc = DocumentApp.create(title);
  var body = doc.getBody();

  var h1 = body.appendParagraph('나만의 코디북 만들기 — 수행평가 채점 결과표');
  h1.setHeading(DocumentApp.ParagraphHeading.HEADING1);

  body.appendParagraph(
    '학생: 1학년 ' + student.classNum + '반 ' + student.studentNum + '번 ' + student.name +
    (resolvedEmail ? ' (' + resolvedEmail + ')' : '') +
    '\n확정일시: ' + (grade.confirmedAt || new Date().toISOString()).slice(0, 16).replace('T', ' ') +
    '\n처리 구분: ' + statusText
  );

  var h2Rubric = body.appendParagraph('1. 세부 채점기준표 및 영역별 점수');
  h2Rubric.setHeading(DocumentApp.ParagraphHeading.HEADING2);

  var rubricRows = [
    ['평가 영역', '적용된 채점 기준', '취득 / 배점'],
    ['TPO 적용', getTpoRubricDesc_(grade.tpoScore, grade.specialStatus), grade.tpoScore + ' / 40점'],
    ['선정 이유 및 논리성', getLogicRubricDesc_(grade.logicScore, grade.specialStatus), grade.logicScore + ' / 30점'],
    ['시각화 및 완성도', getVisualRubricDesc_(grade.visualScore, grade.specialStatus), grade.visualScore + ' / 30점'],
    ['최종 총점 (반영 40%)', '학기 성적 반영 점수: ' + weightedScore + ' / 40점', grade.totalScore + ' / 100점']
  ];
  var table = body.appendTable(rubricRows);
  for (var r = 0; r < table.getNumRows(); r++) {
    var row = table.getRow(r);
    for (var c = 0; c < row.getNumCells(); c++) {
      var cell = row.getCell(c);
      cell.setPaddingTop(6).setPaddingBottom(6).setPaddingLeft(8).setPaddingRight(8);
      if (r === 0 || r === rubricRows.length - 1) {
        cell.setBackgroundColor(r === 0 ? '#EFF6FF' : '#F8FAFC');
        cell.getChild(0).asParagraph().setBold(true);
      }
    }
  }

  var h2Comment = body.appendParagraph('2. 교사 관찰 및 총평');
  h2Comment.setHeading(DocumentApp.ParagraphHeading.HEADING2);
  body.appendParagraph(grade.teacherComment || '수행평가에 성실히 참여하였습니다.');

  if (imageBlob) {
    var h2Img = body.appendParagraph('3. 나의 코디북 시각화 작품');
    h2Img.setHeading(DocumentApp.ParagraphHeading.HEADING2);
    var img = body.appendImage(imageBlob);
    var w = img.getWidth();
    var h = img.getHeight();
    if (w > 320) {
      img.setWidth(320);
      img.setHeight(Math.round((h * 320) / w));
    }
  }

  var tpo = submission.tpoPlan || {};
  var de = tpo.designElements || {};
  var notes = de.notes || {};
  var parts = submission.essayParts || {};

  var h2Detail = body.appendParagraph('4. 학생 기획 · 개념 서술 요약');
  h2Detail.setHeading(DocumentApp.ParagraphHeading.HEADING2);
  body.appendParagraph(
    '• 상황(TPO): ' + ([tpo.time, tpo.place, tpo.purpose].filter(Boolean).join(' / ') || '-') + '\n' +
    '• 얼굴형: ' + (tpo.faceShape || '-') + '\n' +
    '• 체형·성장 특성: ' + ((tpo.bodyTraits || []).concat(tpo.customBodyNote ? [tpo.customBodyNote] : []).join(', ') || '-') + '\n' +
    '• 선: ' + ((de.line || []).join(', ') || '-') + (notes.line ? ' (' + notes.line + ')' : '') + '\n' +
    '• 색: ' + ((de.color || []).join(', ') || '-') + (notes.color ? ' (' + notes.color + ')' : '') + '\n' +
    '• 무늬: ' + ((de.pattern || []).join(', ') || '-') + (notes.pattern ? ' (' + notes.pattern + ')' : '') + '\n' +
    '• 재질: ' + ((de.texture || []).join(', ') || '-') + (notes.texture ? ' (' + notes.texture + ')' : '') + '\n' +
    '• 네크라인: ' + ((de.neckline || []).join(', ') || '-') + (notes.neckline ? ' (' + notes.neckline + ')' : '') + '\n\n' +
    '[Q1. 개념 원리 인출]\n' + (parts.q1ConceptRecall || '-') + '\n\n' +
    '[Q2. 얼굴형과 네크라인]\n' + (parts.qNecklineFaceMatch || '-') + '\n\n' +
    '[Q3. 역질문 추론]\n' + (parts.q2Counterfactual || '-') + '\n\n' +
    '[Q4. 최종 통합 서술]\n' + (parts.q3IntegratedEssay || '-') + '\n\n' +
    '• 마무리 형성평가 1차 기록: ' + (submission.formativeQuiz ? (submission.formativeQuiz.firstAttemptScore + '/6점') : '기록 없음')
  );

  doc.saveAndClose();

  var file = DriveApp.getFileById(doc.getId());
  var folder = getOrCreateFolder_(CONFIG.REPORT_FOLDER_NAME);
  file.moveTo(folder);
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  if (resolvedEmail) {
    try {
      file.addViewer(resolvedEmail);
    } catch (ignore) {}
  }

  return doc.getUrl();
}

/**
 * 학생 구글 계정 이메일로 세부 채점표·총평·코디북 결과 메일 발송
 */
function sendStudentReportEmail_(recipientEmail, student, grade, submission, imageBlob, imageUrl, reportDocUrl, weightedScore, statusText) {
  var subject = '[기술·가정 수행평가 결과표] 1학년 ' + student.classNum + '반 ' + student.studentNum + '번 ' + student.name + ' — 나만의 코디북 만들기';
  var tpo = submission.tpoPlan || {};
  var parts = submission.essayParts || {};

  var html = '' +
    '<div style="font-family: -apple-system, BlinkMacSystemFont, \'Apple SD Gothic Neo\', \'Malgun Gothic\', sans-serif; max-width: 680px; margin: 0 auto; color: #0f172a; line-height: 1.6;">' +
      '<div style="background: #1d4ed8; color: #ffffff; padding: 20px 24px; border-radius: 12px 12px 0 0;">' +
        '<div style="font-size: 12px; opacity: 0.9;">중1 기술·가정 수행평가 (반영 40%)</div>' +
        '<h2 style="margin: 4px 0 0; font-size: 20px;">나만의 코디북 만들기 채점 결과표</h2>' +
      '</div>' +
      '<div style="border: 1px solid #e2e8f0; border-top: none; padding: 24px; border-radius: 0 0 12px 12px; background: #ffffff;">' +
        '<p style="margin-top: 0;"><strong>1학년 ' + student.classNum + '반 ' + student.studentNum + '번 ' + escapeHtml_(student.name) + '</strong> 학생의 수행평가 채점이 완료되었습니다. (' + escapeHtml_(statusText) + ')</p>' +
        '<table style="width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 13px;">' +
          '<thead>' +
            '<tr style="background: #f1f5f9;">' +
              '<th style="border: 1px solid #cbd5e1; padding: 10px; text-align: left;">평가 영역</th>' +
              '<th style="border: 1px solid #cbd5e1; padding: 10px; text-align: left;">채점 기준</th>' +
              '<th style="border: 1px solid #cbd5e1; padding: 10px; text-align: right; white-space: nowrap;">점수</th>' +
            '</tr>' +
          '</thead>' +
          '<tbody>' +
            '<tr>' +
              '<td style="border: 1px solid #cbd5e1; padding: 10px; font-weight: bold;">TPO 적용</td>' +
              '<td style="border: 1px solid #cbd5e1; padding: 10px;">' + escapeHtml_(getTpoRubricDesc_(grade.tpoScore, grade.specialStatus)) + '</td>' +
              '<td style="border: 1px solid #cbd5e1; padding: 10px; text-align: right; font-weight: bold;">' + grade.tpoScore + ' / 40</td>' +
            '</tr>' +
            '<tr>' +
              '<td style="border: 1px solid #cbd5e1; padding: 10px; font-weight: bold;">선정 이유·논리성</td>' +
              '<td style="border: 1px solid #cbd5e1; padding: 10px;">' + escapeHtml_(getLogicRubricDesc_(grade.logicScore, grade.specialStatus)) + '</td>' +
              '<td style="border: 1px solid #cbd5e1; padding: 10px; text-align: right; font-weight: bold;">' + grade.logicScore + ' / 30</td>' +
            '</tr>' +
            '<tr>' +
              '<td style="border: 1px solid #cbd5e1; padding: 10px; font-weight: bold;">시각화·완성도</td>' +
              '<td style="border: 1px solid #cbd5e1; padding: 10px;">' + escapeHtml_(getVisualRubricDesc_(grade.visualScore, grade.specialStatus)) + '</td>' +
              '<td style="border: 1px solid #cbd5e1; padding: 10px; text-align: right; font-weight: bold;">' + grade.visualScore + ' / 30</td>' +
            '</tr>' +
            '<tr style="background: #eff6ff;">' +
              '<td style="border: 1px solid #cbd5e1; padding: 10px; font-weight: bold;">최종 합계</td>' +
              '<td style="border: 1px solid #cbd5e1; padding: 10px;">학기 성적 반영(40%): <strong>' + weightedScore + ' / 40점</strong></td>' +
              '<td style="border: 1px solid #cbd5e1; padding: 10px; text-align: right; font-weight: bold; color: #1d4ed8;">' + grade.totalScore + ' / 100점</td>' +
            '</tr>' +
          '</tbody>' +
        '</table>' +
        '<div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 14px; margin: 16px 0;">' +
          '<div style="font-size: 12px; font-weight: bold; color: #334155; margin-bottom: 4px;">교사 관찰 및 총평</div>' +
          '<div style="font-size: 14px;">' + escapeHtml_(grade.teacherComment || '수행평가에 성실히 참여하였습니다.') + '</div>' +
        '</div>' +
        (imageBlob ? '<div style="text-align: center; margin: 16px 0;"><img src="cid:lookbook" alt="나의 코디북 작품" style="max-width: 280px; border: 1px solid #e2e8f0; border-radius: 8px;" /></div>' : '') +
        '<div style="margin: 18px 0;">' +
          (reportDocUrl ? '<a href="' + reportDocUrl + '" style="display: inline-block; background: #2563eb; color: #ffffff; text-decoration: none; padding: 10px 16px; border-radius: 8px; font-size: 13px; font-weight: bold; margin-right: 8px;">구글 문서 결과표 열기</a>' : '') +
          (imageUrl ? '<a href="' + imageUrl + '" style="display: inline-block; background: #0f172a; color: #ffffff; text-decoration: none; padding: 10px 16px; border-radius: 8px; font-size: 13px; font-weight: bold;">코디북 이미지 보기</a>' : '') +
        '</div>' +
        '<div style="border-top: 1px solid #e2e8f0; padding-top: 12px; font-size: 12px; color: #475569;">' +
          '<div><strong>TPO:</strong> ' + escapeHtml_([tpo.time, tpo.place, tpo.purpose].filter(Boolean).join(' / ') || '-') + '</div>' +
          '<div style="margin-top: 4px;"><strong>얼굴형 · 네크라인:</strong> ' + escapeHtml_((tpo.faceShape || '-') + ' / ' + (((tpo.designElements && tpo.designElements.neckline) || []).join(', ') || '-')) + '</div>' +
          (parts.qNecklineFaceMatch ? '<div style="margin-top: 4px;"><strong>Q2 얼굴형·네크라인 근거:</strong> ' + escapeHtml_(parts.qNecklineFaceMatch) + '</div>' : '') +
          '<div style="margin-top: 4px;"><strong>Q4 최종 서술:</strong> ' + escapeHtml_(parts.q3IntegratedEssay || '-') + '</div>' +
        '</div>' +
      '</div>' +
    '</div>';

  var mailOptions = {
    to: recipientEmail,
    subject: subject,
    htmlBody: html
  };
  if (imageBlob) {
    mailOptions.inlineImages = { lookbook: imageBlob };
  }
  MailApp.sendEmail(mailOptions);
}

function resolveSubmissionImage_(submission, student) {
  var url = submission.gasImageUrl || '';
  if (url) {
    var match = url.match(/\/d\/([a-zA-Z0-9_-]+)/);
    if (match) {
      try {
        return { url: url, blob: DriveApp.getFileById(match[1]).getBlob() };
      } catch (ignore) {}
    }
  }
  if (submission.visualImageDataUrl && submission.visualImageDataUrl.indexOf('data:image/') === 0) {
    var fileName = student.classNum + '반_' + student.studentNum + '번_' + student.name + '_결과표_' + Date.now() + '.png';
    return saveBase64ImageToDrive_(submission.visualImageDataUrl, fileName);
  }
  return { url: url, blob: null };
}

function getTpoRubricDesc_(score, specialStatus) {
  if (specialStatus === 'blank_non_participation') return '백지 활동지 제출·자발적 미참여 학생 (기본 10점)';
  if (specialStatus === 'absent_regulation' || specialStatus === 'infectious_leave') return getSpecialStatusLabel_(specialStatus);
  if (score >= 40) return '3가지 조건(TPO고려, 의복 디자인요소(선,색,무늬,재질,네크라인), 얼굴형·체형 보완) 모두 우수하게 표현함.';
  if (score >= 30) return '3가지 조건 중 2가지만 적절히 반영하고 1가지 미흡함.';
  if (score >= 20) return '3가지 조건 중 1가지만 적절히 반영하고 2가지 미흡함.';
  return '3가지 조건 모두 반영되지 않거나 미완성됨.';
}

function getLogicRubricDesc_(score, specialStatus) {
  if (specialStatus === 'blank_non_participation' || specialStatus === 'absent_regulation' || specialStatus === 'infectious_leave') {
    return getSpecialStatusLabel_(specialStatus);
  }
  if (score >= 30) return '해당 옷차림을 선택한 이유를 자신의 체형과 배운 개념(의복 디자인 요소)을 연결하여 구체적이고 논리적으로 서술함.';
  if (score >= 20) return '선택 이유를 서술하였으나, 자신의 특성이나 배운 개념과의 연결고리가 다소 부족하고 단순한 취향 위주로 서술함.';
  return '선택 이유에 대한 서술이 거의 없거나, 논리적 근거 없는 단답형으로 작성함.';
}

function getVisualRubricDesc_(score, specialStatus) {
  if (specialStatus === 'blank_non_participation' || specialStatus === 'absent_regulation' || specialStatus === 'infectious_leave') {
    return getSpecialStatusLabel_(specialStatus);
  }
  if (score >= 30) return '기획한 옷차림을 그림, 사진 등을 활용해 알아보기 쉽고 깔끔하게 시각화함.';
  if (score >= 20) return '기획한 옷차림을 시각화하였으나 다소 알아보기 어렵거나 정성이 부족함.';
  return '시각 자료가 없거나 형태를 알아보기 힘들 정도로 성의가 없음.';
}

function getSpecialStatusLabel_(specialStatus) {
  if (specialStatus === 'blank_non_participation') return '백지·자발적미참여(10점)';
  if (specialStatus === 'absent_regulation') return '미응시자(학업성적관리규정)';
  if (specialStatus === 'infectious_leave') return '감염병등교중지결시(규정처리)';
  return '정상채점';
}

function escapeHtml_(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/\n/g, '<br/>');
}

/**
 * Base64 PNG 이미지를 Google Drive 폴더에 저장 후 URL 및 Blob 반환
 */
function saveBase64ImageToDrive_(dataUrl, fileName) {
  var parts = dataUrl.split(',');
  var mimeMatch = parts[0].match(/:(.*?);/);
  var mimeType = mimeMatch ? mimeMatch[1] : 'image/png';
  var bytes = Utilities.base64Decode(parts[1]);
  var blob = Utilities.newBlob(bytes, mimeType, fileName);

  var folder = getOrCreateFolder_(CONFIG.IMAGE_FOLDER_NAME);
  var file = folder.createFile(blob);
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return { url: file.getUrl(), blob: blob };
}

function getOrCreateFolder_(folderName) {
  var folders = DriveApp.getFoldersByName(folderName);
  return folders.hasNext() ? folders.next() : DriveApp.createFolder(folderName);
}

function toDriveThumbnailUrl_(url) {
  if (!url) return '';
  var match = String(url).match(/\/d\/([a-zA-Z0-9_-]+)/);
  if (match && match[1]) {
    return 'https://drive.google.com/thumbnail?id=' + match[1] + '&sz=w1000';
  }
  return String(url);
}

function getSubmissionHeaders_() {
  return [
    '제출ID', '제출일시', '반', '번호', '이름',
    'TPO(시간/장소/목적)', '얼굴형·체형특성', '의복디자인요소(5)', '디자인특징작성(5)',
    '시각화방식', '드라이브이미지URL',
    'Q1_개념원리인출', 'Q2_얼굴형네크라인·역질문', 'Q4_통합선정이유', '형성평가1차(6)',
    'AI추천_TPO(40)', 'AI추천_논리성(30)', 'AI추천_시각화(30)', 'AI추천_총점(100)', 'AI채점근거', '원본JSON'
  ];
}

function getOrCreateSheet_(ss, sheetName, headers) {
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold').setBackground('#F1F5F9');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function upsertRowById_(sheet, id, rowValues) {
  var data = sheet.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    if (String(data[i][0]) === String(id)) {
      sheet.getRange(i + 1, 1, 1, rowValues.length).setValues([rowValues]);
      return;
    }
  }
  sheet.appendRow(rowValues);
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
