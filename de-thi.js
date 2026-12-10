/* =========================================================================
   TOÀN BỘ ĐỀ NẰM TRONG FILE NÀY: [1] hàm dùng chung  [2] các đề
   Thêm đề mới: chép một khối  examSet('de-2', 'Đề 2', [ ... ], { partPoints: {...}, timeLimit: 60 });  xuống cuối file.

   mcq(n, đề, [4 lựa chọn], 'B', 'giải thích')            Phần I: trắc nghiệm A-D
   orderQ(id, nhãn, part, đề, [các bước đang xáo], [thứ tự đúng theo chỉ số], 'giải thích')
   cloze(id, nhãn, part, đề, đoạn có {1}{2}.., {A:'từ',..}, ['B','A',..], 'giải thích')
   rewrite(id, nhãn, part, đề, [đáp án chấp nhận], 'giải thích', { chips:[..], rule: s=>bool })
   openQ(id, nhãn, part, đề, 'đáp án mẫu', [{t:'ý chính', w:1}], 'giải thích')
   Trường dùng chung: context (đoạn văn / mô tả hiển thị phía trên), flag (ghi chú câu nghi sai).
   ========================================================================= */

window.EXAM_SETS = window.EXAM_SETS || [];

const base = (id, label, part, type, prompt, explain, more) =>
  Object.assign({ id, nav: String(label).replace(/^[IV]+\./, ''), label, part, type, prompt, explain }, more);

const mcq = (n, prompt, options, answer, explain, flag) =>
  base(n, 'I.' + n, 1, 'mcq', prompt, explain, { options, answer, flag });

const orderQ = (id, label, part, prompt, steps, answer, explain, more) =>
  base(id, label, part, 'order', prompt, explain, Object.assign({ steps, answer }, more));

const cloze = (id, label, part, prompt, text, bank, answer, explain, more) =>
  base(id, label, part, 'cloze', prompt, explain, Object.assign({ text, bank, answer }, more));

const rewrite = (id, label, part, prompt, accepted, explain, more) =>
  base(id, label, part, 'rewrite', prompt, explain, Object.assign({ accepted }, more));

const openQ = (id, label, part, prompt, sample, points, explain, more) =>
  base(id, label, part, 'open', prompt, explain, Object.assign({ sample, points }, more));

const examSet = (id, title, questions, opt) => window.EXAM_SETS.push(Object.assign(
  { id, title, timeLimit: 60, partPoints: { 1: 5, 2: 2, 3: 3 }, parts: MID_PARTS, questions }, opt));

const MID_PARTS = {
  1: { short: 'Phần I', title: 'PART I. Choose the best possible answer.', desc: '18 câu trắc nghiệm A–D (5.0 điểm).' },
  2: { short: 'Phần II', title: 'PART II. Put these steps in the order of a speaking lesson', desc: 'Bấm các bước theo thứ tự từ đầu đến cuối bài học (2.0 điểm, chấm theo số vị trí đúng).' },
  3: { short: 'Phần III', title: 'PART III. Fill in the blanks', desc: 'Chọn từ A–G cho từng chỗ trống. Có một từ thừa, mỗi từ chỉ dùng một lần (3.0 điểm).' }
};

/* ================= ĐỀ GIỮA KỲ ================= */
examSet('giua-ky', 'Đề giữa kỳ', [
  mcq(1, 'Which of the following teaching approaches would best support interactive processing?',
    ['Encouraging students to memorize vocabulary lists before reading', 'Asking learners to predict content and verifying details in the text',
     'Focusing exclusively on grammar exercises', 'Testing only reading speed and fluency'], 'B',
    'Interactive processing kết hợp top-down (dự đoán nội dung) và bottom-up (kiểm chứng chi tiết trong văn bản).',
    'Bảng "Write your answer" trong đề dán không có ô câu 1; đáp án B lấy từ bản giải đề.'),
  mcq(2, 'One-way listening is characterized by:',
    ['Continuous interaction between speaker and listener', 'The listener’s obligation to respond immediately',
     'Passive reception of information without direct response', 'The absence of purpose or motivation'], 'C',
    'One-way listening là nghe tiếp nhận thông tin mà không cần tương tác hay phản hồi trực tiếp với người nói.'),
  mcq(3, 'Which of the following is <b>NOT</b> an example of one-way listening?',
    ['Watching a television documentary', 'Listening to a podcast episode', 'Talking to a friend about weekend plans', 'Listening to a voicemail message'], 'C',
    'Trò chuyện với bạn về kế hoạch cuối tuần là two-way listening (có tương tác hai chiều).'),
  mcq(4, 'What does extensive listening refer to?',
    ['Listening to short recordings for detail', 'Listening to longer texts for pleasure or general understanding',
     'Listening only in classroom settings', 'Listening with a focus on grammatical form'], 'B',
    'Extensive listening là nghe các bài dài để giải trí hoặc hiểu ý chung.'),
  mcq(5, 'What does intensive listening refer to?',
    ['Listening to short recordings for detail and specific information', 'Listening to longer texts for pleasure or general understanding',
     'Listening without paying attention to meaning', 'Listening only outside the classroom'], 'A',
    'Intensive listening là nghe các đoạn ngắn để nắm chi tiết và thông tin cụ thể.'),
  mcq(6, 'The statement “students take responsibility for their own learning how to listen” implies that teachers should…',
    ['reduce guidance and allow students to struggle independently', 'provide opportunities for learners to plan, monitor, and evaluate their listening',
     'focus only on grammar-based listening drills', 'teach listening by lecturing about theory'], 'B',
    'Học sinh tự chịu trách nhiệm nghĩa là giáo viên tạo cơ hội để các em tự lập kế hoạch, theo dõi và đánh giá quá trình nghe (plan, monitor, evaluate).'),
  mcq(7, 'Which activity does <b>not</b> develop listening for gist?',
    ['Listening to identify the main idea of a conversation', 'Listening to choose the best title for a passage',
     'Listening to predict the topic before hearing details', 'Listening to fill in missing words from a transcript'], 'D',
    'Điền từ còn thiếu vào transcript là nghe chi tiết (intensive / bottom-up), không phải nghe lấy ý chính (gist).'),
  mcq(8, 'Which of the following genres is most appropriate for a process-driven approach?',
    ['A formal letter', 'A postcard', 'A discursive essay', 'A business report'], 'C',
    'Discursive essay phù hợp nhất với process-driven approach (lập ý, viết nháp, chỉnh sửa); thư trang trọng, bưu thiếp, báo cáo thường thiên về product / genre approach.'),
  mcq(9, 'In the pre-writing phase, the teacher’s role is primarily to:',
    ['Evaluate students’ writing accuracy and structure.', 'Provide input, guidance, and preparation before writing begins.',
     'Correct grammar and punctuation mistakes.', 'Limit student creativity by prescribing strict models.'], 'B',
    'Ở giai đoạn pre-writing, giáo viên cung cấp đầu vào, hướng dẫn và chuẩn bị (ý tưởng, ngôn ngữ, dàn ý, ngữ cảnh) trước khi học sinh viết.'),
  mcq(10, 'The text implies that providing a rubric before writing helps students to:',
    ['Memorize grammatical structures more efficiently.', 'Understand expectations regarding content, organization, and quality.',
     'Avoid peer review and teacher feedback.', 'Focus only on the final product.'], 'B',
    'Đưa rubric trước khi viết giúp học sinh hiểu rõ yêu cầu và tiêu chí đánh giá về nội dung, bố cục và chất lượng bài viết.',
    'Đề nhắc "the text" nhưng không có đoạn văn nào đi kèm; đáp án B vẫn là đáp án hợp lý nhất.'),
  mcq(11, 'Which of the following does <b>not</b> involve reading for detail?',
    ['Read the story to find out what the main character bought at the market.', 'Read the notice to check the time of the meeting.',
     'Read the article to find the writer’s attitude towards city life.', 'Read the timetable to see when the next train leaves.'], 'C',
    'Tìm thái độ của tác giả là kỹ năng đọc hiểu tổng quát / suy luận; A, B, D đều là tìm thông tin chi tiết cụ thể.'),
  mcq(12, 'Before listening to a recorded conversation, the teacher gave us a set of pictures and asked us to imagine what the speakers were saying. This is called…',
    ['concept checking', 'picture describing', 'situational presentation', 'modeling'], 'C',
    'Dùng tranh để học sinh hình dung nhân vật đang nói gì, nhằm thiết lập tình huống trước khi nghe, gọi là situational presentation.',
    'Theo đáp án của thầy là C, nhưng hoạt động này giống "predicting / activating schema" hơn nên câu đáng nghi. Nếu có tài liệu lớp, hãy đối chiếu lại.'),
  mcq(13, 'Which activity would <b>not</b> normally occur in the pre-writing phase?',
    ['Brainstorming and note-taking', 'Analyzing model texts', 'Writing and redrafting a composition', 'Discussing purpose and audience'], 'C',
    'Viết và viết lại bản nháp (writing and redrafting) diễn ra ở giai đoạn writing, không phải pre-writing.'),
  mcq(14, 'What sub-skill does the writing activity focus on?',
    ['Language – using appropriate language', 'Language – using correct grammar', 'Language – word choice', 'Language – sentence combination'], 'D',
    'Bài tập ở cuối đề (nối câu bằng after, before, while) rèn tiểu kỹ năng Language – sentence combination.',
    'Câu này tham chiếu "the writing activity" ở Phần IV (đã bỏ khỏi bộ đề này), nên mất ngữ cảnh. Đáp án D theo bản giải đề.'),
  mcq(15, 'Speaking activities that involve students moving, e.g. board races, miming, ordering pictures, add pace and variety to class activities. This principle is called…',
    ['physical movement', 'pairs', 'preparation', 'personalization'], 'A',
    'Nguyên tắc cho học sinh vận động (board races, miming, ordering pictures) là physical movement.'),
  mcq(16, 'My students find it hard to recognize the pronunciation of individual words and sounds when they hear people speak in the street. What aspect of listening is this comment about?',
    ['Dealing with connected speech', 'Deducing the meaning from context.', 'Listening for gist', 'Activating students’ knowledge of the world'], 'A',
    'Không nhận ra từ và âm đơn lẻ khi người bản xứ nói tự nhiên là vấn đề của lời nói liên kết (connected speech).'),
  mcq(17, 'Which of the following is <b>not</b> a bottom-up activity?',
    ['Matching one or more letters to other letters to complete a word.', 'Matching words or sentences to pictures',
     'Predicting the story based on the title', 'Scanning for names or numbers and other details.'], 'C',
    'Dự đoán câu chuyện dựa vào tiêu đề là hoạt động top-down, không phải bottom-up.'),
  mcq(18, 'Which of the following activities requires students to use top-down processing?',
    ['Listen to a conversation about weather. What is the weather like today?', 'Listen and underline the stressed words. What is the important information?',
     'Listen and decide if the verb is in the present or past tense', 'Listen to the sentences. Does the speaker say can or can’t?'], 'A',
    'Nghe hội thoại về thời tiết để nắm thông tin chung là top-down; B, C, D tập trung vào trọng âm, thì, phát âm (bottom-up).'),

  orderQ(19, 'II', 2, 'Put these steps in the order of a speaking lesson.',
    ['Setting context', 'Speaking tasks', 'Lead in', 'Clarifying useful language', 'Delayed feedback and correction', 'Feedback on content'],
    [2, 0, 3, 1, 5, 4],
    'Thứ tự: Lead in (dẫn nhập, tạo hứng thú) → Setting context (thiết lập ngữ cảnh) → Clarifying useful language (làm rõ ngôn ngữ cần dùng) → Speaking tasks (thực hiện hoạt động nói) → Feedback on content (nhận xét nội dung trước) → Delayed feedback and correction (sửa lỗi ngôn ngữ sau cùng).'),

  cloze(20, 'III', 3, 'Fill in the blanks. There is one extra word that you do not need to use.',
    'Reading {1} inside and outside classrooms helps to improve the learners\' reading skills. When preparing a lesson plan, teachers need to think that learners want various skills at different ages and {2} levels. Teachers should use learner-related {3} whenever possible, as this will help them motivate students to read. Basically reading can be of two types: extensive and intensive, and the idea is to {4} some skills needed for both. Teaching reading skills could be easy when taught with nuances and {5} with continuous practice. Reading skills become {6} for many when they are not given the correct strategies. In a classroom structure, students use reading for different purposes. It may be instructions, to do lists, course books, blogs, websites, newspapers and magazines.',
    { A: 'competency', B: 'extensively', C: 'contexts', D: 'interesting', E: 'strategies', F: 'boring', G: 'impart' },
    ['B', 'A', 'C', 'G', 'E', 'F'],
    '(1) extensively: trạng từ bổ nghĩa cho reading. (2) competency levels. (3) learner-related contexts. (4) impart some skills. (5) strategies (taught with nuances and strategies). (6) boring: khi không có chiến lược đúng thì kỹ năng đọc trở nên nhàm chán. Từ thừa: D (interesting).')
]);
