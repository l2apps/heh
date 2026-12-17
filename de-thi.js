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

/* Banner Phần II riêng cho từng đề (mỗi đề sắp xếp một quy trình khác nhau) */
const midParts = t => Object.assign({}, MID_PARTS, { 2: Object.assign({}, MID_PARTS[2], { title: t }) });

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

/* ================= ĐỀ THI THỬ 1 ================= */
examSet('thu-1', 'Đề thi thử 1', [
  mcq(1, 'Which of the following best describes bottom-up processing in reading?',
    ['Using background knowledge to guess the general idea of a text', 'Focusing closely on letters, words, and grammar structures to understand meaning',
     'Looking at the title and pictures to predict what will happen next', 'Skimming the first and last sentences of paragraphs for the main idea'], 'B',
    'Bottom-up là đi từ chữ, từ, cấu trúc ngữ pháp để hiểu nghĩa; A, C, D là top-down.'),
  mcq(2, 'When a student looks quickly through a text to find the exact year a painting was painted, they are using which strategy?',
    ['Skimming', 'Previewing', 'Scanning', 'Predicting'], 'C', 'Scanning là lướt nhanh để tìm một thông tin cụ thể (ở đây là năm).'),
  mcq(3, 'Which of the following is <b>NOT</b> recommended as a pre-reading activity?',
    ['Brainstorming words related to the topic', 'Pre-teaching difficult and important key words', 'Discussing a picture or title to predict content', 'Asking students to translate the entire text word by word'], 'D',
    'Dịch cả bài từng từ một không được khuyến khích ở giai đoạn pre-reading.'),
  mcq(4, 'In the while-reading stage, what is the main focus of the first reading?',
    ['Setting a task to assist overall understanding (main ideas)', 'Analyzing every grammatical structure in the passage', 'Doing a detailed gap-fill exercise', 'Checking pronoun references for every paragraph'], 'A',
    'Lần đọc đầu đặt nhiệm vụ giúp hiểu tổng quát (ý chính); chi tiết để dành cho lần đọc sau.'),
  mcq(5, 'Which reading technique involves the teacher writing answers on the board and asking students to read the text to make questions for those answers?',
    ['Pre-questions', 'Answers given', 'Information transfer', 'Open prediction'], 'B', 'Answers given: giáo viên đưa sẵn đáp án, học sinh đọc bài để đặt câu hỏi cho các đáp án đó.'),
  mcq(6, 'Which of the following is an example of two-way listening?',
    ['Listening to a news report on the radio', 'Watching a movie at the cinema', 'Asking a classmate for clarification during a pair discussion', 'Listening to an audiobook before bed'], 'C',
    'Hỏi lại bạn trong lúc thảo luận cặp là nghe hai chiều (có tương tác); các lựa chọn khác là nghe một chiều.'),
  mcq(7, 'Why may two-way listening be easier for a listener to understand than one-way listening?',
    ['Two-way listening texts are always shorter and simpler.', 'Participants can use interactive strategies such as asking for clarification or restating information.',
     'Listeners have plenty of time to plan what they will hear beforehand.', 'Listeners do not need to process the language at the moment of speaking.'], 'B',
    'Nghe hai chiều cho phép hỏi lại, diễn đạt lại nên dễ hiểu hơn.'),
  mcq(8, 'Which strategy is most closely associated with bottom-up listening processing?',
    ['Predicting the topic from the context', 'Making inferences about the speaker’s attitude', 'Recognizing word-order patterns and language chunks', 'Listening for the main idea'], 'C',
    'Nhận diện trật tự từ và các cụm ngôn ngữ là bottom-up; A, B, D là top-down.'),
  mcq(9, 'In the PDP (Pre–During–Post) listening framework, which activity belongs to the post-listening stage?',
    ['Pre-teaching key vocabulary', 'Setting a gist task for the first listening', 'Role-playing or summarizing the text using cues given', 'Activating students’ background knowledge about the topic'], 'C',
    'Đóng vai hoặc tóm tắt bài nghe theo gợi ý là hoạt động post-listening.'),
  mcq(10, 'According to the checklist for teaching listening, why should teachers let students compare answers in pairs before whole-class feedback?',
    ['To save time during the pre-listening stage', 'To increase students’ confidence', 'To test which students have better grammar', 'To avoid replaying the recording'], 'B',
    'So đáp án theo cặp trước khi chữa chung giúp học sinh tự tin hơn.'),
  mcq(11, 'In teaching speaking, fixed phrases such as “Nice to meet you”, “By the way...”, and “Could I interrupt for a moment?” are examples of:',
    ['Information gaps', 'Formulaic language', 'Intensive speaking', 'Mechanics'], 'B', 'Các cụm cố định này là formulaic language.'),
  mcq(12, 'Which speaking principle is described by the statement: “Make sure students are clear about what they’re doing before starting a speaking activity. Don’t just state, demonstrate.”?',
    ['Purpose', 'Preparation / Demonstration', 'Personalization', 'Praise'], 'B', 'Làm rõ yêu cầu và làm mẫu trước khi bắt đầu hoạt động nói là nguyên tắc Preparation / Demonstration.'),
  mcq(13, 'In a PPP speaking lesson, what happens during the Produce stage?',
    ['The teacher presents key vocabulary, grammar, and formulaic language.', 'Students repeat short controlled dialogs in pairs.',
     'Students use the language in open-ended, real-life communicative activities in pairs or groups.', 'The teacher drills pronunciation of individual words on the board.'], 'C',
    'Ở Produce, học sinh dùng ngôn ngữ trong hoạt động mở, gần thực tế. A là Present, B là Practice.'),
  mcq(14, 'What is an “information gap” in a communicative speaking activity?',
    ['A situation where students lack the vocabulary needed to speak', 'A situation where one student has facts, opinions, or ideas that another does not have',
     'A gap-fill worksheet completed silently before speaking', 'A pause in conversation when communication breaks down'], 'B',
    'Information gap là khi một học sinh có thông tin hoặc ý kiến mà bạn kia chưa có, nên cần nói với nhau.'),
  mcq(15, 'Which writing sub-skill includes forming letters neatly, spelling correctly, and using punctuation accurately?',
    ['Language sub-skills', 'Organization sub-skills', 'Mechanics sub-skills', 'Discourse sub-skills'], 'C', 'Viết chữ, chính tả, dấu câu thuộc mechanics.'),
  mcq(16, 'Knowing the audience of a writing assignment primarily helps students to:',
    ['Choose appropriate language and register', 'Avoid writing a first draft', 'Skip the editing stage', 'Memorize spelling rules'], 'A', 'Biết người đọc giúp chọn ngôn ngữ và văn phong (register) phù hợp.'),
  mcq(17, 'Graphic organizers such as diagrams, charts, or grids are most useful for developing which writing sub-skill?',
    ['Mechanics', 'Organization and generating/recording ideas', 'Pronunciation', 'Handwriting'], 'B', 'Sơ đồ, bảng biểu giúp tạo, ghi và tổ chức ý tưởng.'),
  mcq(18, 'During the writing phase (as opposed to pre-writing), students typically do all of the following <b>EXCEPT</b>:',
    ['Writing a first draft using generated ideas', 'Self-assessing and editing their own work', 'Reviewing and giving feedback on peers’ writing', 'Analyzing a model text for the very first time to understand the genre'], 'D',
    'Phân tích bài mẫu lần đầu để hiểu thể loại thuộc giai đoạn pre-writing.'),

  orderQ(19, 'II', 2, 'Put these steps of a Role-play speaking activity in the correct order.',
    ['Divide the class into pairs. Each pair consists of A & B.', 'Get one or two pairs to act it out in front of the others.', 'Prepare the role cards (Student A and Student B).',
     'Establish the context of a railway station, perhaps using a picture or talking about students’ experiences.', 'Get students to act it out in pairs.',
     'A & B read their cards silently and digest the information on the card.', 'Check that the students understand what they have to do.'],
    [2, 3, 0, 5, 6, 4, 1],
    'Thứ tự: chuẩn bị thẻ vai → thiết lập ngữ cảnh → chia cặp → đọc thẻ → kiểm tra học sinh hiểu yêu cầu → đóng vai theo cặp → vài cặp trình bày trước lớp.'),

  cloze(20, 'III', 3, 'Fill in the blanks. There is one extra word that you do not need to use.',
    'The purpose of listening determines how people listen. There are two general ways of listening: extensive and intensive listening. In extensive listening, people listen for {1} and the texts are often longer, such as podcasts, movies, or audiobooks. In contrast, intensive listening texts are usually {2}, and listeners pay closer attention to specific details, sounds, or {3}. In real life, it is natural for listeners to {4} back and forth between the two types. For example, when listening to the news, someone may begin by listening {5} to get the general ideas. However, when a story they are particularly interested in starts, they will probably start to listen {6} to catch every detail.',
    { A: 'shorter', B: 'pleasure', C: 'switch', D: 'intensively', E: 'extensively', F: 'grammar', G: 'boring' },
    ['B', 'A', 'F', 'C', 'E', 'D'],
    '(1) pleasure: nghe để giải trí. (2) shorter: văn bản nghe chuyên sâu thường ngắn hơn. (3) grammar. (4) switch back and forth. (5) extensively: nghe lấy ý chung. (6) intensively: nghe kỹ từng chi tiết. Từ thừa: G (boring).')
]);

/* ================= ĐỀ THI THỬ 2 ================= */
examSet('thu-2', 'Đề thi thử 2', [
  mcq(1, 'Why is it best for students to do the actual reading silently and individually in class?',
    ['Because reading aloud is strictly forbidden in language classes', 'Because silent reading reflects how we actually read in real life',
     'Because teachers do not need to monitor students during silent reading', 'Because students will automatically memorize all new vocabulary'], 'B',
    'Đọc thầm, cá nhân phản ánh cách chúng ta thực sự đọc ngoài đời.'),
  mcq(2, 'Which of the following is an example of a top-down reading strategy?',
    ['Decoding individual letters into words', 'Looking up every unknown word in a dictionary', 'Previewing a text by looking at pictures and titles before reading',
     'Matching the beginning of a sentence to its grammatical ending'], 'C', 'Xem trước tranh và tiêu đề để dự đoán nội dung là top-down; các lựa chọn khác là bottom-up.'),
  mcq(3, 'In a reading lesson, asking students what pronouns (he, she, it, they) refer back to is an activity usually done during:',
    ['Pre-reading', 'First reading (gist)', 'Second reading (detailed understanding)', 'Post-reading'], 'C', 'Xác định đại từ quy chiếu là hiểu chi tiết nên thuộc lần đọc thứ hai.'),
  mcq(4, 'Which reading technique requires the teacher to draw a table containing main information so students can read the text and fill in the missing details?',
    ['Grids / Information transfer', 'Jumbled paragraphs', 'True-false prediction', 'Network / Brainstorming'], 'A', 'Vẽ bảng thông tin để học sinh đọc và điền phần còn thiếu là grids / information transfer.'),
  mcq(5, 'How long should pre-reading activities ideally last so they stay short and focused?',
    ['About 5 minutes', 'About 20 minutes', 'Half of the entire lesson', 'At least 30 minutes'], 'A', 'Hoạt động pre-reading nên ngắn gọn, khoảng 5 phút.'),
  mcq(6, 'Which of the following statements about listening is TRUE?',
    ['Listening is a passive skill where listeners do not need to think.', 'Listening is a receptive skill, but it is still very active and dynamic.',
     'Students must understand every single word to comprehend a listening text.', 'Giving students the tape script before they listen is always the best practice.'], 'B',
    'Nghe là kỹ năng tiếp nhận nhưng vẫn rất chủ động và năng động.'),
  mcq(7, 'Listening to movie times and circling the correct ones is an example of:',
    ['Top-down processing', 'Bottom-up processing', 'Extensive listening', 'Two-way listening'], 'B', 'Nghe để nhận ra thông tin cụ thể (giờ chiếu) và khoanh lại là bottom-up.'),
  mcq(8, 'In the “task-feedback circle” for receptive skills, how do teachers typically sequence tasks?',
    ['From language-study details to general overview tasks', 'From general overview tasks to more detailed, tightly focused tasks, ending with language-study issues',
     'Only one difficult task played once without replaying', 'Randomly choosing tasks without checking student answers'], 'B', 'Đi từ nhiệm vụ tổng quát đến chi tiết, cuối cùng mới đến phần nghiên cứu ngôn ngữ.'),
  mcq(9, 'Which of the following is <b>NOT</b> a purpose of the pre-listening stage?',
    ['To motivate students and arouse interest', 'To pre-teach or review necessary vocabulary or structures', 'To get students prepared for the content of the listening',
     'To test students’ memory of the exact words in the recording'], 'D', 'Kiểm tra trí nhớ về từng từ trong bài nghe không phải mục đích của pre-listening.'),
  mcq(10, 'When a student listens to a conversation and notices the speaker’s rising intonation at the end of a question, they are using:',
    ['A top-down listening strategy', 'A bottom-up listening strategy', 'An extensive listening strategy', 'A post-listening strategy'], 'B', 'Chú ý ngữ điệu, âm thanh cụ thể là bottom-up.'),
  mcq(11, 'Phrases like “Could you say that again, please?” and “Would you mind repeating that?” are examples of communication strategies for:',
    ['Changing the topic', 'Asking for repetition / clarification', 'Giving examples', 'Ending a conversation'], 'B', 'Đây là các cách yêu cầu nhắc lại hoặc làm rõ.'),
  mcq(12, 'Which speaking principle encourages teachers to design activities where students talk about their own lives, preferences, and experiences?',
    ['Personalization', 'Physical movement', 'Purpose', 'Pair work'], 'A', 'Cho học sinh nói về cuộc sống, sở thích, trải nghiệm của mình là personalization.'),
  mcq(13, 'Why should teachers vary their praise (instead of saying “Very good” all the time) during speaking lessons?',
    ['Because saying the same phrase repeatedly wears the word out and loses effect', 'Because students prefer strict criticism over praise',
     'Because praise slows down the PPP lesson plan', 'Because only strong students should be praised'], 'A', 'Lặp một câu khen mãi sẽ mòn và mất tác dụng.'),
  mcq(14, 'In a PPP speaking lesson, having students practice and repeat a short model dialog in pairs is an example of:',
    ['Presentation', 'Controlled practice', 'Free production', 'Delayed correction'], 'B', 'Lặp lại đoạn hội thoại mẫu ngắn theo cặp là controlled practice (Practice).'),
  mcq(15, 'What are the three phases in the framework for teaching writing?',
    ['Pre-writing – Writing – Post-writing', 'Present – Practice – Produce', 'Skimming – Scanning – Summarizing', 'Brainstorming – Translating – Grading'], 'A', 'Khung dạy viết gồm ba giai đoạn: pre-writing, writing, post-writing.'),
  mcq(16, 'Letters, notes, lists, community notices, and essays are examples of different:',
    ['Registers', 'Rubrics', 'Genres', 'Mechanics'], 'C', 'Thư, ghi chú, danh sách, thông báo, bài luận là các thể loại (genres) khác nhau.'),
  mcq(17, 'Why is it useful for students to do peer review or self-editing in class rather than only at home?',
    ['So the teacher can help them as necessary while they review', 'So students can copy answers from the model text',
     'So the teacher does not need to give any final feedback', 'Because students cannot read their own drafts at home'], 'A', 'Làm tại lớp để giáo viên hỗ trợ khi cần trong lúc học sinh rà soát.'),
  mcq(18, 'Which of the following is the primary goal of the post-writing phase?',
    ['Brainstorming ideas and making outlines', 'Analyzing a model text for structure', 'Teachers giving feedback to students on their writing', 'Learning punctuation rules for the first time'], 'C',
    'Mục tiêu chính của post-writing là giáo viên phản hồi bài viết cho học sinh.'),

  orderQ(19, 'II', 2, 'Put these steps of the Writing Process in the correct order.',
    ['Write a first draft to express ideas clearly.', 'Rewrite or write a second/final draft that communicates the message clearly, appropriately, and accurately.',
     'Get ideas by thinking, talking with others, brainstorming, or searching books/the Internet.', 'Read the first draft, check if the meaning is clear and language is accurate, get feedback, and edit it.',
     'Plan how to organize ideas by making notes or an outline based on purpose and audience.'],
    [2, 4, 0, 3, 1],
    'Quy trình viết 5 bước: tìm ý → lập dàn ý → viết bản nháp đầu → đọc lại, nhận phản hồi và chỉnh sửa → viết bản cuối.'),

  cloze(20, 'III', 3, 'Fill in the blanks. There is one extra word that you do not need to use.',
    'Many textbooks and teachers use the Present–Practice–Produce (PPP) structure for speaking lessons. In the Present stage, the teacher introduces key vocabulary, grammar, and {1} language, and can also focus on {2}. In the Practice stage, the teacher moves on to {3} activities, such as having students repeat short dialogs in pairs. Finally, in the Produce stage, students use the language in {4} activities that resemble everyday life. Pair work and group work give students more {5} for speaking. While students work together, the teacher can {6} specific aspects of their speech, such as grammar and fixed expressions.',
    { A: 'controlled', B: 'pronunciation', C: 'opportunities', D: 'open-ended', E: 'observe', F: 'formulaic', G: 'silent' },
    ['F', 'B', 'A', 'D', 'C', 'E'],
    '(1) formulaic language. (2) pronunciation. (3) controlled activities. (4) open-ended activities. (5) opportunities. (6) observe. Từ thừa: G (silent).')
], { parts: midParts('PART II. Put these steps of the Writing Process in the correct order.') });

/* ================= ĐỀ THI THỬ 3 ================= */
examSet('thu-3', 'Đề thi thử 3', [
  mcq(1, 'Why might giving a time limit help students become better silent readers?',
    ['It forces them to translate every word faster.', 'It encourages them to read more quickly and not stop at every unknown word.',
     'It prevents them from using background knowledge.', 'It ensures they only use bottom-up processing.'], 'B', 'Giới hạn thời gian khuyến khích đọc nhanh hơn và không dừng ở mỗi từ lạ.'),
  mcq(2, 'Which of the following is a post-reading activity?',
    ['Predicting the story from a picture', 'Skimming the text to match headings with paragraphs', 'Retelling or rewriting the story in students’ own words',
     'Guessing the meaning of unknown words from context during the second reading'], 'C', 'Kể lại hoặc viết lại câu chuyện bằng lời của mình là hoạt động post-reading.'),
  mcq(3, 'In the Ordering Pictures technique, how can it be used during the while-reading / while-listening stage?',
    ['To check the sequence of ideas students have actually read or heard about', 'To teach spelling and punctuation', 'To test students’ handwriting speed', 'To replace the reading text completely'], 'A',
    'Sắp xếp tranh dùng để kiểm tra trình tự ý mà học sinh đã đọc hoặc nghe.'),
  mcq(4, 'Which reading strategy helps students find the main idea quickly by looking at titles, subheads, and the first and last sentences of paragraphs?',
    ['Scanning', 'Skimming', 'Decoding', 'Translating'], 'B', 'Skimming là đọc lướt để nắm ý chính.'),
  mcq(5, 'What do readers do when they use interactive processing?',
    ['They only rely on background knowledge and ignore grammar.', 'They go back and forth between bottom-up and top-down processing as they read.',
     'They read aloud with a partner to check pronunciation.', 'They memorize a list of vocabulary before opening the book.'], 'B', 'Interactive processing là qua lại giữa bottom-up và top-down khi đọc.'),
  mcq(6, 'What is one similarity between one-way listening and two-way listening?',
    ['Both require listeners to respond orally to the speaker.', 'In both situations, listeners must process what they hear at that moment without time to plan beforehand.',
     'Both only happen inside the language classroom.', 'Both rely exclusively on intensive listening.'], 'B', 'Cả hai đều phải xử lý ngay lúc nghe mà không có thời gian chuẩn bị trước.'),
  mcq(7, 'Which of the following is an example of extensive listening?',
    ['Taking notes on specific dates from a short announcement', 'Checking whether a speaker used past or present tense endings',
     'Listening to popular music or a podcast for enjoyment', 'Filling in exact missing words in a dictation exercise'], 'C', 'Nghe nhạc hoặc podcast để giải trí là extensive listening.'),
  mcq(8, 'According to the checklist for teaching listening, teachers should “Avoid testing listening, ______ the skills.”',
    ['skip', 'ignore', 'teach', 'grade'], 'C', 'Checklist nhấn mạnh dạy kỹ năng nghe chứ không chỉ kiểm tra: "teach the skills".'),
  mcq(9, 'During a listening lesson, asking “How many people are speaking?” or “What are they discussing?” is an example of:',
    ['A general overview (gist) task', 'A tightly focused language-study task', 'A pronunciation drill', 'A post-listening writing task'], 'A', 'Đây là câu hỏi tổng quát (gist) cho lần nghe đầu.'),
  mcq(10, 'When a listener uses their knowledge of the world and context to guess the meaning of an unfamiliar word, they are using:',
    ['Bottom-up processing', 'Top-down processing', 'Mechanical repetition', 'One-way dictation'], 'B', 'Dùng hiểu biết nền và ngữ cảnh để đoán nghĩa là top-down.'),
  mcq(11, 'Communication functions describe what people do with language. Which of the following is an example of a communication function?',
    ['Past simple tense', 'Requesting, promising, or complaining', 'Vowel pronunciation', 'Paragraph indentation'], 'B', 'Yêu cầu, hứa hẹn, phàn nàn là các chức năng giao tiếp.'),
  mcq(12, 'Expressions like “Oh really? That’s interesting! I didn’t know that” are examples of formulaic language used for:',
    ['Opening and closing a conversation', 'Showing interest / reacting to what someone says', 'Interrupting politely', 'Changing the subject'], 'B', 'Các câu này thể hiện sự quan tâm, phản hồi với điều người khác nói.'),
  mcq(13, 'Which speaking principle focuses on maximizing student talking time (STT) in class?',
    ['Pair and group work', 'Physical movement', 'Praise', 'Demonstration'], 'A', 'Làm việc theo cặp và nhóm giúp tăng thời gian học sinh nói (STT).'),
  mcq(14, 'In the “Pairs compare” (filling the grid dictation) speaking activity, what happens in the second stage?',
    ['Students fill in the grid individually following the teacher’s instructions.', 'Students compare what they put in their grids in pairs or small groups, leading to discussion.',
     'The teacher draws together interesting ideas with the whole class.', 'Students memorize a dialogue from the textbook.'], 'B', 'Giai đoạn hai là học sinh so sánh bảng của mình theo cặp hoặc nhóm nhỏ, rồi thảo luận.'),
  mcq(15, 'Which of the following must be made clear in the instructions for any writing assignment so students can make thoughtful choices?',
    ['Purpose, audience, and genre', 'Word count, font size, and paper color', 'Dictionary brand, pen color, and seating arrangement', 'Speaking speed, intonation, and eye contact'], 'A', 'Cần nêu rõ mục đích, người đọc và thể loại.'),
  mcq(16, 'Learning how to link sentences and paragraphs with words or phrases such as so, first, then, and on the other hand belongs to which writing sub-skill?',
    ['Mechanics sub-skills', 'Language sub-skills', 'Physical movement', 'Extensive reading'], 'B', 'Theo đáp án của tài liệu: từ nối thuộc language sub-skills.',
    'Một số giáo trình xếp từ nối vào organization / cohesion. Bạn đối chiếu lại cách phân loại trong tài liệu lớp.'),
  mcq(17, 'In the sample lesson plan for writing a community notice (English 8, Unit 7), why does the teacher have students read the model notice in the textbook and sequence the order of information (For whom, Why, When, Where, Who to contact)?',
    ['To help students understand the format and organization of a notice before writing', 'To test students’ speaking fluency', 'To grade students’ final drafts immediately', 'To practice listening for gist'], 'A',
    'Đọc bài mẫu và sắp xếp thông tin giúp học sinh hiểu định dạng và cách tổ chức của một thông báo trước khi viết.'),
  mcq(18, 'When students use a rubric or model text to underline or circle mistakes in mechanics and suggest improvements for a classmate’s draft, they are engaged in:',
    ['Brainstorming', 'Peer editing / peer review', 'Pre-teaching vocabulary', 'Scanning'], 'B', 'Đánh dấu lỗi và góp ý bài của bạn là peer editing / peer review.'),

  orderQ(19, 'II', 2, 'Put these steps of a Listening Lesson (Tiếng Anh 8 – Unit 3: Special Chinese Fried Rice) in the correct order.',
    ['Post-listening: Students fill in the gaps and practice giving cooking instructions using cues given in groups.',
     'Pre-listening: Set the context (Lan is helping her Mom cook something. Listen and answer the question).',
     'While-listening (Task 2): Play the CD again and have students check the right ingredients/items they hear.',
     'Pre-listening: Get students to name the things in the pictures in pairs and teach key words (pan, garlic, green peppers, ham, peas).',
     'While-listening (Task 1): Play the CD once for gist (What are they cooking?) and get feedback.',
     'While-listening (Task 3): Have students reorder the items in the order they hear them.'],
    [3, 1, 4, 2, 5, 0],
    'Thứ tự: pre-listening (gọi tên đồ vật, dạy từ khóa → thiết lập ngữ cảnh) → while-listening (Task 1 gist → Task 2 chọn đúng nguyên liệu → Task 3 sắp xếp thứ tự) → post-listening (điền chỗ trống và hướng dẫn nấu ăn theo nhóm).'),

  cloze(20, 'III', 3, 'Fill in the blanks. There is one extra word that you do not need to use.',
    'In the pre-writing phase, students do not usually {1} full texts. Instead, they listen, read, make notes, and sometimes speak. Teachers make sure students have ideas and language to use, practice new aspects of {2}, and understand how to organize their ideas by analyzing a {3} text. Before students begin writing, they need clear instructions and should know the purpose, genre, and {4} of the assignment. Providing a {5} can also help them understand the learning outcome and guide them later when they edit their own work or give {6} to their peers.',
    { A: 'rubric', B: 'mechanics', C: 'model', D: 'write', E: 'audience', F: 'feedback', G: 'memorize' },
    ['D', 'B', 'C', 'E', 'A', 'F'],
    '(1) write full texts. (2) mechanics. (3) model text. (4) audience. (5) rubric. (6) feedback. Từ thừa: G (memorize).')
], { parts: midParts('PART II. Put these steps of a Listening Lesson in the correct order.') });

/* ================= BỘ 7 TEST (Dong Nai University – Review Tests) =================
   Phần I 10 câu trắc nghiệm, Phần II nối, Phần III điền từ, Phần IV (và VII nếu có) sắp xếp bước.
   Phần tự luận (V, VI, scenario) không đưa vào. Điểm theo bảng đáp án gốc: I = 10, II = 10, III = 5, IV = 5; Phần VII tạm tính 5 (đề gốc không ghi). */
const matchQ = (id, label, part, prompt, items, bank, answer, explain, more) =>
  base(id, label, part, 'match', prompt, explain, Object.assign({ items, bank, answer }, more));

const mcqList = rows => rows.map(([p, o, a, e, f], i) => mcq(i + 1, p, o, a, e, f));

const tmParts = (p4, p7) => {
  const o = {
    1: { short: 'Phần I', title: 'PART I. MULTIPLE CHOICE', desc: '10 câu trắc nghiệm, chọn đáp án đúng nhất (A–D).' },
    2: { short: 'Phần II', title: 'PART II. MATCHING', desc: 'Nối từng tình huống / hoạt động với kỹ thuật phù hợp. Mỗi lựa chọn chỉ dùng một lần, có lựa chọn thừa.' },
    3: { short: 'Phần III', title: 'PART III. FILL IN THE BLANKS', desc: 'Chọn từ trong khung cho từng chỗ trống. Có từ thừa, mỗi từ chỉ dùng một lần.' },
    4: { short: 'Phần IV', title: p4, desc: 'Bấm các bước theo đúng thứ tự.' }
  };
  if (p7) o[5] = { short: 'Phần VII', title: p7, desc: 'Bấm các bước theo đúng thứ tự.' };
  return o;
};

/* d: { mcq:[[đề,[4 lựa chọn],'C','giải thích',flag?]], match:{items,bank,answer,explain,more}, cloze:{text,bank,answer,explain,more},
        o1:{title,prompt,steps,answer(đánh số 1..n như đề gốc),explain}, o2:{...} } */
const testSet = (id, title, d) => {
  const qs = mcqList(d.mcq);
  qs.push(matchQ(11, 'II', 2, 'Match each item (1–' + d.match.items.length + ') with the correct option. Extra options are not used.',
    d.match.items, d.match.bank, d.match.answer, d.match.explain, d.match.more));
  qs.push(cloze(12, 'III', 3, 'Fill in each blank with the correct word. Extra words are not used.',
    d.cloze.text, d.cloze.bank, d.cloze.answer, d.cloze.explain, d.cloze.more));
  [[d.o1, 13, 'IV', 4], [d.o2, 14, 'VII', 5]].forEach(([o, qid, lb, pt]) => {
    if (o) qs.push(orderQ(qid, lb, pt, o.prompt, o.steps, o.answer.map(n => n - 1), o.explain, o.more));
  });
  examSet(id, title, qs, { parts: tmParts(d.o1.title, d.o2 && d.o2.title), partPoints: { 1: 10, 2: 10, 3: 5, 4: 5, 5: 5 } });
};

/* ================= ĐỀ THI THỬ 4 (Test 1 – Basic) ================= */
testSet('thu-4', 'Đề thi thử 4', {
  mcq: [
    ['Which activity best supports bottom-up reading processing?', ['Predicting the topic from the title', 'Skimming for main ideas', 'Matching words to pictures', 'Discussing the author’s purpose'], 'C', 'Ghép từ với tranh tập trung vào chữ và từ, tức là bottom-up.'],
    ['What is the main purpose of pre-listening activities?', ['To test comprehension', 'To activate students’ background knowledge', 'To translate the recording', 'To correct pronunciation'], 'B', 'Pre-listening nhằm kích hoạt kiến thức nền của học sinh.'],
    ['In a PPP speaking lesson, “Practice” means students ____.', ['freely talk about any topic', 'memorize the theory', 'use new language in controlled activities', 'listen to teacher’s presentation only'], 'C', 'Practice là dùng ngôn ngữ mới trong hoạt động có kiểm soát.'],
    ['Which of the following is a communicative activity?', ['Reading aloud individually', 'Information gap task', 'Copying sentences', 'Dictation'], 'B', 'Information gap là hoạt động giao tiếp thật sự.'],
    ['Which activity is suitable for while-reading stage?', ['Brainstorming ideas', 'Discussing personal experience', 'True/False questions', 'Writing a summary'], 'C', 'True/False là câu hỏi kiểm tra hiểu bài khi đang đọc.'],
    ['What is one advantage of peer correction?', ['Students feel embarrassed', 'Only the teacher gives feedback', 'It increases learner autonomy and cooperation', 'It wastes class time'], 'C', 'Sửa lỗi cho nhau tăng tính tự chủ và sự hợp tác.'],
    ['Extensive listening usually focuses on ____.', ['detailed comprehension', 'pronunciation accuracy', 'general understanding and enjoyment', 'grammar structure'], 'C', 'Extensive listening nhằm hiểu ý chung và giải trí.'],
    ['In writing lessons, pre-writing helps students to ____.', ['edit and check grammar', 'generate ideas and plan content', 'memorize sample texts', 'write final drafts immediately'], 'B', 'Pre-writing giúp tạo ý tưởng và lập kế hoạch nội dung.'],
    ['Which of the following shows two-way listening?', ['Watching a movie', 'Listening to a podcast', 'Taking part in a conversation', 'Listening to a radio program'], 'C', 'Tham gia hội thoại là nghe hai chiều (có tương tác).'],
    ['Which is <b>NOT</b> a good principle in correcting oral errors?', ['Praise students’ effort', 'Humiliate students to avoid mistakes', 'Encourage self-correction', 'Focus on progress rather than failure'], 'B', 'Làm học sinh xấu hổ không phải nguyên tắc sửa lỗi tích cực.']
  ],
  match: { items: ['Students look at the title “Environmental Problems” and write words they know related to it.', 'Students read several statements before listening to check which ones are true or false.',
      'Students see pictures of a story and guess the correct sequence before reading.', 'Students complete a paragraph with missing verbs.', 'Teacher writes a few questions on the board for students to think about before reading.'],
    bank: { A: 'Gap-fill', B: 'Pre-questions', C: 'True/False prediction', D: 'Ordering pictures', E: 'Brainstorming', F: 'Multiple choice' }, answer: ['E', 'C', 'D', 'A', 'B'],
    explain: '1 Brainstorming (liệt kê từ liên quan chủ đề). 2 True/False prediction. 3 Ordering pictures. 4 Gap-fill. 5 Pre-questions. Thừa: F (Multiple choice).' },
  cloze: { text: 'Teaching speaking should be part of every language {1}. It is important for teachers to design {2} activities that suit students’ level. Tasks should be {3} enough for beginners but still challenging. After activities, teachers should provide {4} to help students improve. Finally, making lessons {5} will keep students interested and confident.',
    bank: { A: 'feedback', B: 'appropriate', C: 'curriculum', D: 'entertaining', E: 'simple', F: 'motivation' }, answer: ['C', 'B', 'E', 'A', 'D'],
    explain: '(1) curriculum. (2) appropriate activities. (3) simple enough. (4) feedback. (5) entertaining. Từ thừa: F (motivation).' },
  o1: { title: 'PART IV. REORDERING', prompt: 'Put the steps of a PDP Listening Lesson in the correct order.',
    steps: ['Teacher plays the recording for the first time; students listen for the main idea.', 'Students discuss answers in pairs and check comprehension.', 'Teacher introduces the topic and teaches key vocabulary.',
      'Teacher plays the recording again for details; students complete a table.', 'Students role-play a short conversation related to the listening topic.'], answer: [3, 1, 4, 2, 5],
    explain: 'Pre-listening (giới thiệu chủ đề, từ khóa) → nghe lần 1 lấy ý chính → nghe lần 2 lấy chi tiết → so đáp án theo cặp → post-listening đóng vai.' },
  o2: { title: 'PART VII. ORDERING STEPS IN A SPEAKING LESSON (PPP)', prompt: 'Put the following steps into the correct PPP order.',
    steps: ['Students work in groups to decide the best place for a holiday.', 'Teacher shows pictures and elicits adjectives (exciting, boring, relaxing…).', 'Teacher models and practices pronunciation of new words.',
      'Teacher presents grammar for making suggestions: Let’s… / Why don’t we…', 'Students practice dialogues in pairs.', 'Students share their ideas with the class.'], answer: [2, 3, 4, 5, 1, 6],
    explain: 'Theo đáp án của đề: Presentation (2, 3, 4) → Practice (5, 1) → Production (6).' }
});

/* ================= ĐỀ THI THỬ 5 (Test 2 – Intermediate) ================= */
testSet('thu-5', 'Đề thi thử 5', {
  mcq: [
    ['Which reading technique focuses on getting the general idea of a text?', ['Skimming', 'Scanning', 'Translating', 'Matching'], 'A', 'Skimming là đọc lướt để nắm ý chung.'],
    ['Which activity best represents top-down listening?', ['Identifying minimal pairs /p/ and /b/', 'Predicting the content from the title and pictures', 'Listening for word endings', 'Filling in missing words'], 'B', 'Dự đoán nội dung từ tiêu đề và tranh dựa vào kiến thức nền, tức là top-down.'],
    ['Which is a product-oriented writing activity?', ['Completing a guided paragraph using given prompts', 'Writing and revising multiple drafts', 'Peer-editing and giving feedback', 'Brainstorming ideas'], 'A', 'Product approach dùng bài viết có kiểm soát theo mẫu cố định.'],
    ['Which of the following is <b>NOT</b> a stage in the PDP model of teaching listening?', ['Pre-listening', 'During-listening', 'Post-listening', 'Translating-listening'], 'D', 'PDP chỉ có ba giai đoạn: Pre, During, Post.'],
    ['Which is an advantage of group work in speaking lessons?', ['Teacher-centered interaction', 'Reduces student talking time', 'Encourages cooperation and more speaking opportunities', 'Increases anxiety among students'], 'C', 'Làm việc nhóm khuyến khích hợp tác và tăng cơ hội nói.'],
    ['Self-correction helps learners because it ____.', ['makes them dependent on the teacher', 'increases learner autonomy and awareness', 'wastes class time', 'focuses only on grammar'], 'B', 'Tự sửa lỗi tăng tính tự chủ và nhận thức của người học.'],
    ['In the process approach to writing, which stage comes immediately after “drafting”?', ['Editing', 'Publishing', 'Brainstorming', 'Planning'], 'A', 'Theo đáp án của đề: sau drafting là editing.'],
    ['The term “two-way listening” refers to ____.', ['listening without interaction', 'listening in conversations where listeners respond', 'listening to the radio', 'listening to music'], 'B', 'Nghe hai chiều là nghe trong hội thoại mà người nghe có phản hồi.'],
    ['Which of the following is suitable for a while-reading stage?', ['Brainstorming keywords', 'Predicting from the title', 'True/False comprehension questions', 'Discussing personal experience'], 'C', 'Câu hỏi hiểu bài True/False thuộc giai đoạn while-reading.'],
    ['Which statement about error correction in speaking is correct?', ['Teachers should stop students after every mistake.', 'Teachers should delay feedback until the end of the activity.', 'Only teachers should correct students.', 'Students should not be allowed to correct themselves.'], 'B', 'Nên để phản hồi lỗi đến cuối hoạt động lưu loát.']
  ],
  match: { items: ['Students look at the topic “Healthy Lifestyle” and list words they know.', 'Students are given three sentences and must decide if they are true or false before reading.',
      'Students fill in blanks in a short passage using words from a box.', 'Students see four pictures showing steps of making noodles and guess the correct order.', 'Students read a text and choose the best title from four options.'],
    bank: { A: 'Gap-fill', B: 'Pre-questions', C: 'Ordering pictures', D: 'Brainstorming', E: 'Multiple choice', F: 'True/False prediction' }, answer: ['D', 'F', 'A', 'C', 'E'],
    explain: '1 Brainstorming. 2 True/False prediction. 3 Gap-fill. 4 Ordering pictures. 5 Multiple choice (chọn tiêu đề). Thừa: B (Pre-questions).',
    more: { flag: 'Bảng đáp án gốc của Test 2 bị dán nhầm từ đề khác; đáp án này được giải lại theo nội dung câu hỏi.' } },
  cloze: { text: 'Teaching speaking aims to develop both accuracy and {1}. In writing lessons, students go through a {2} which includes drafting, revising, and {3}. When teaching reading, teachers should check students’ {4} instead of asking them to translate. Good {5} helps learners reflect and improve on their performance.',
    bank: { A: 'feedback', B: 'process', C: 'comprehension', D: 'brainstorming', E: 'fluency', F: 'editing' }, answer: ['E', 'B', 'F', 'C', 'A'],
    explain: '(1) fluency. (2) process. (3) editing. (4) comprehension. (5) feedback. Từ thừa: D (brainstorming).' },
  o1: { title: 'PART IV. REORDERING', prompt: 'Reorder the steps of a Reading Lesson (Pre–While–Post).',
    steps: ['Students discuss the topic “Social Media and Teenagers” and predict the content.', 'Teacher asks comprehension questions to check understanding.', 'Students read the passage and complete a True/False task.',
      'Teacher introduces key vocabulary and sets the reading purpose.', 'Students share personal opinions related to the topic.'], answer: [4, 1, 3, 2, 5],
    explain: 'Dạy từ khóa và nêu mục đích đọc → dự đoán nội dung → đọc và làm True/False → hỏi kiểm tra hiểu bài → chia sẻ ý kiến (post-reading).',
    more: { flag: 'Thực tế bước dẫn nhập (1) có thể đứng trước bước dạy từ (4); thứ tự trên theo đáp án của đề gốc.' } },
  o2: { title: 'PART VII. ORDERING STEPS IN A LESSON (PPP FRAMEWORK)', prompt: 'Put the following steps of a Speaking Lesson in the correct order.',
    steps: ['Teacher introduces useful expressions for giving opinions (“I think…, In my opinion…, I agree/disagree because…”).', 'Students practice short dialogues in pairs using those expressions.',
      'Teacher presents a topic: “Online learning – advantages and disadvantages”.', 'Students discuss in groups and present their opinions to the class.', 'Teacher corrects common pronunciation and language errors.'], answer: [3, 1, 2, 4, 5],
    explain: 'Presentation (3 → 1) → Practice (2) → Production (4) → Feedback (5).' }
});

/* ================= ĐỀ THI THỬ 6 (Test 3 – Upper-Intermediate) ================= */
testSet('thu-6', 'Đề thi thử 6', {
  mcq: [
    ['What is the main focus of a bottom-up approach to reading?', ['Overall meaning', 'Discourse organization', 'Word and sentence decoding', 'Reader background knowledge'], 'C', 'Bottom-up là giải mã từ và câu trước.'],
    ['Which activity best encourages extensive listening?', ['Listening for specific numbers', 'Listening to an English podcast for pleasure outside class', 'Dictation practice', 'Spot-the-difference listening'], 'B', 'Extensive listening là nghe để giải trí, thường ngoài lớp.'],
    ['In the process approach to writing, which stage allows peer feedback?', ['Drafting', 'Editing', 'Revising', 'Brainstorming'], 'C', 'Revising là giai đoạn nhận phản hồi từ bạn và tự xem lại trước khi chỉnh sửa lần cuối.'],
    ['Which of the following represents authentic communication?', ['Reading aloud a dialogue', 'Repeating a teacher’s model sentence', 'Conducting a role-play at a restaurant', 'Copying sample sentences'], 'C', 'Đóng vai là giao tiếp có ý nghĩa, gần thực tế.'],
    ['Which is a teacher’s role during the “While-listening” stage?', ['Give new vocabulary', 'Control the equipment and monitor comprehension', 'Mark grammar mistakes immediately', 'Ask students to memorize the transcript'], 'B', 'Giáo viên điều khiển thiết bị phát và theo dõi mức độ hiểu bài.'],
    ['A communicative speaking task should primarily focus on:', ['Perfect grammar', 'Real-life purpose and interaction', 'Teacher talk', 'Translation practice'], 'B', 'Nhiệm vụ giao tiếp nhấn mạnh mục đích thực tế và tương tác.'],
    ['What should teachers avoid when giving written feedback?', ['Using positive comments', 'Giving unclear or general remarks like “Good job” without details', 'Providing suggestions for improvement', 'Balancing strengths and weaknesses'], 'B', 'Nhận xét chung chung, không cụ thể thì không giúp ích.'],
    ['The PDP framework in listening and reading stands for:', ['Present–Drill–Produce', 'Pre–During–Post', 'Plan–Do–Practice', 'Preview–Discuss–Perform'], 'B', 'PDP là Pre–During–Post.'],
    ['Which activity focuses mainly on fluency?', ['Correcting verb tenses while speaking', 'Discussing favorite movies without interruption', 'Reading aloud word by word', 'Doing grammar transformation drills'], 'B', 'Lưu loát là nói liền mạch, không bị ngắt để sửa lỗi.'],
    ['In classroom management, a good transition between activities means:', ['Abruptly changing tasks without explanation', 'Giving clear instructions and linking one activity to the next', 'Allowing all students to talk simultaneously', 'Ending the lesson suddenly'], 'B', 'Chuyển hoạt động mượt cần hướng dẫn rõ và liên kết các hoạt động.']
  ],
  match: { items: ['The teacher divides a reading text into sections. Each group reads one part, then shares information to complete the whole story.', 'Students listen to a short text twice, take notes, and rewrite it together.',
      'The teacher asks: “Can I say I am agree?” after presenting agree/disagree.', 'Before writing about festivals, students list words connected to “celebration.”'],
    bank: { A: 'Concept-checking questions (CCQs)', B: 'Group reading and sharing ideas', C: 'Listening and reconstructing text together', D: 'Teacher’s correction after students’ writing', E: 'Brainstorming before writing', F: 'Using pictures to introduce vocabulary' }, answer: ['B', 'C', 'A', 'E'],
    explain: '1 Group reading and sharing ideas. 2 Listening and reconstructing text. 3 CCQs (kiểm tra nghĩa). 4 Brainstorming before writing. Thừa: D, F.',
    more: { flag: 'Đề gốc chỉ in 4 tình huống trong khi ghi "1–5".' } },
  cloze: { text: 'Good teachers provide {1} by supporting learners step by step, making tasks achievable. Students need rich language {2} through reading, listening, and communication. When introducing new grammar, it should be taught in {3} rather than isolated sentences. During controlled practice, the focus is usually on {4}. Finally, constructive {5} helps learners progress effectively.',
    bank: { A: 'authentic', B: 'scaffolding', C: 'feedback', D: 'accuracy', E: 'context', F: 'exposure' }, answer: ['B', 'F', 'E', 'D', 'C'],
    explain: '(1) scaffolding. (2) exposure. (3) context. (4) accuracy. (5) feedback. Từ thừa: A (authentic).' },
  o1: { title: 'PART IV. REORDERING (Task-Based Speaking Lesson)', prompt: 'Reorder the stages of a Task-Based Learning (TBL) speaking lesson.',
    steps: ['Students plan and prepare a short group presentation.', 'Students perform the task (speaking) in front of the class.', 'Teacher introduces the task topic and clarifies instructions.',
      'Students analyze useful language forms from their peers’ performance.', 'Teacher provides language focus and follow-up practice.'], answer: [3, 1, 2, 4, 5],
    explain: 'Pre-task (giới thiệu, làm rõ yêu cầu) → lập kế hoạch → thực hiện nhiệm vụ → phân tích ngôn ngữ → language focus và luyện tập tiếp.' },
  o2: { title: 'PART VII. ORDERING STEPS IN A LESSON (INTEGRATED READING & SPEAKING)', prompt: 'Put the steps into the correct logical order.',
    steps: ['Students discuss in groups and share opinions about digital reading habits.', 'Teacher pre-teaches key vocabulary (online sources, hyperlinks, critical reading).',
      'Students read an article “Is Online Reading Better?” and underline reasons for or against it.', 'Teacher gives comprehension feedback and organizes group discussion.', 'Students write short reflective notes summarizing their group’s discussion.'], answer: [2, 3, 4, 1, 5],
    explain: 'Dạy từ khóa → đọc bài → phản hồi hiểu bài → thảo luận nhóm → viết ghi chú tổng kết.' }
});

/* ================= ĐỀ THI THỬ 7 (Test 4 – Advanced) ================= */
testSet('thu-7', 'Đề thi thử 7', {
  mcq: [
    ['Which principle best represents communicative language teaching (CLT)?', ['Accuracy before fluency', 'Emphasis on real communication and meaning', 'Grammar translation and memorization', 'Teacher-centered instruction'], 'B', 'CLT đặt giao tiếp thật và ý nghĩa lên trên hình thức.'],
    ['What is the main feature of integrated-skills teaching?', ['Teaching one skill at a time', 'Teaching language skills separately', 'Combining reading, writing, listening, and speaking in one task', 'Focusing on grammar rules'], 'C', 'Dạy tích hợp là kết hợp nhiều kỹ năng trong một nhiệm vụ.'],
    ['Which of the following demonstrates learner-centered instruction?', ['Teacher lectures for 30 minutes', 'Students conduct surveys and present findings', 'Students copy notes from the board', 'Teacher corrects every error immediately'], 'B', 'Học sinh chủ động làm khảo sát và trình bày là lấy người học làm trung tâm.'],
    ['The process approach to writing helps students by ____.', ['Encouraging multiple drafts and feedback', 'Limiting time and focusing on grammar drills', 'Using translation exercises', 'Ignoring peer feedback'], 'A', 'Process approach khuyến khích viết nhiều bản nháp và nhận phản hồi.'],
    ['Which of the following listening tasks focuses on specific information?', ['Listening for the main idea', 'Listening for numbers, dates, or names', 'Listening for enjoyment', 'Listening to summarize'], 'B', 'Nghe số, ngày, tên là nghe thông tin cụ thể.'],
    ['Which principle of error correction is most appropriate during fluency activities?', ['Interrupt immediately for each grammar error', 'Correct selectively and give delayed feedback', 'Avoid feedback completely', 'Mark every mistake on the board'], 'B', 'Hoạt động lưu loát nên sửa có chọn lọc và phản hồi sau.'],
    ['In the PDP model, the Post-stage mainly aims to ____.', ['Teach new grammar rules', 'Extend and recycle language through productive use', 'Pre-teach vocabulary', 'Check pronunciation only'], 'B', 'Post-stage mở rộng và tái sử dụng ngôn ngữ qua hoạt động sản sinh.'],
    ['Which of the following best defines task-based learning (TBL)?', ['Students complete a meaningful task that uses target language naturally', 'Teacher explains grammar and students copy', 'Students read aloud dialogues', 'Students memorize vocabulary lists'], 'A', 'TBL: học sinh làm nhiệm vụ có ý nghĩa, dùng ngôn ngữ một cách tự nhiên.'],
    ['A good reading task should ____.', ['Test grammar knowledge', 'Encourage silent reading for meaning and comprehension', 'Require translation into L1', 'Focus on spelling'], 'B', 'Nhiệm vụ đọc tốt khuyến khích đọc thầm để hiểu nghĩa.'],
    ['What should a teacher do if a group finishes an activity early?', ['Let them chat randomly', 'Assign an extension task or follow-up activity', 'End the lesson immediately', 'Ask them to correct other groups'], 'B', 'Nên giao thêm nhiệm vụ mở rộng cho nhóm xong sớm.']
  ],
  match: { items: ['Students look confused after listening to task instructions.', 'During pair work, students misuse target expressions but speak fluently.', 'Students fail to understand new vocabulary during reading.',
      'In a writing workshop, students review each other’s drafts.', 'After presenting new grammar, the teacher checks meaning with short yes/no questions.'],
    bank: { A: 'Clarifying instructions with examples', B: 'Delayed correction after fluency task', C: 'Re-teaching with visual aids', D: 'Using concept-checking questions (CCQs)', E: 'Encouraging peer feedback', F: 'Giving grammar explanation immediately' }, answer: ['A', 'B', 'C', 'E', 'D'],
    explain: '1 Làm rõ hướng dẫn bằng ví dụ. 2 Sửa lỗi sau hoạt động lưu loát. 3 Dạy lại bằng hình ảnh. 4 Khuyến khích phản hồi chéo. 5 CCQs. Thừa: F.' },
  cloze: { text: 'Teaching speaking should move from {1} drills to communicative interaction. Teachers provide {2} to students through modeling and examples. Reading outside class develops {3} reading ability. Ongoing assessment that checks learning during lessons is called {4} assessment. Constructive {5} helps learners reflect and improve.',
    bank: { A: 'collaboration', B: 'guidance', C: 'extensive', D: 'classroom', E: 'feedback', F: 'mechanical' }, answer: ['F', 'B', 'C', 'D', 'E'],
    explain: '(1) mechanical drills. (2) guidance. (3) extensive reading. (4) classroom assessment. (5) feedback. Từ thừa: A (collaboration).' },
  o1: { title: 'PART IV. REORDERING (Integrated Lesson – Reading + Writing)', prompt: 'Reorder the stages of the following lesson.',
    steps: ['Students write a short paragraph summarizing the article’s main ideas.', 'Students skim an online article titled “AI in Education” to get the main idea.', 'Teacher introduces topic and pre-teaches key vocabulary (AI, chatbot, automation).',
      'Students read again and take notes on pros and cons of AI.', 'Teacher collects writings and gives global feedback.'], answer: [3, 2, 4, 1, 5],
    explain: 'Dạy từ khóa (pre) → đọc lướt lấy ý chính → đọc lại ghi chú ưu nhược điểm (while) → viết tóm tắt (post) → giáo viên thu bài và phản hồi chung.' },
  o2: { title: 'PART VII. ORDERING STEPS IN A LESSON (Error Correction Focus)', prompt: 'Put the following steps in correct order for a Speaking Lesson with Error Correction.',
    steps: ['Students perform a pair-dialogue role-play while the teacher takes notes.', 'Teacher reviews common mistakes on the board and elicits corrections.', 'Teacher introduces target language: expressing opinions politely.',
      'Students practice substitution drills for form and pronunciation.', 'Students repeat the activity focusing on accuracy and fluency.'], answer: [3, 4, 1, 2, 5],
    explain: 'Giới thiệu ngôn ngữ đích → luyện thay thế → đóng vai (giáo viên ghi lỗi) → chữa lỗi trên bảng → lặp lại hoạt động với độ chính xác tốt hơn.' }
});

/* ================= ĐỀ THI THỬ 8 (Test 5 – Advanced-Integrated) ================= */
testSet('thu-8', 'Đề thi thử 8', {
  mcq: [
    ['Which of the following best defines integrated-skills teaching?', ['Teaching each skill separately.', 'Combining two or more skills within one task.', 'Focusing only on grammar.', 'Using translation as the main technique.'], 'B', 'Dạy tích hợp là kết hợp từ hai kỹ năng trở lên trong một nhiệm vụ.'],
    ['What is the most suitable post-listening task for communicative purposes?', ['Answering comprehension questions only.', 'Copying the transcript.', 'Discussing the topic and sharing opinions based on the recording.', 'Listening again and translating word by word.'], 'C', 'Thảo luận và chia sẻ ý kiến sau khi nghe mang tính giao tiếp nhất.'],
    ['In process writing, what happens at the revising stage?', ['Students submit final drafts.', 'Students brainstorm ideas.', 'Students evaluate content and organization before final editing.', 'Students copy sample essays.'], 'C', 'Revising là xem lại nội dung và bố cục trước khi chỉnh sửa lần cuối.'],
    ['Which activity focuses on reading for main ideas?', ['Underlining all unknown words.', 'Skimming the text to find topic sentences.', 'Translating sentences into L1.', 'Reading aloud for pronunciation.'], 'B', 'Skimming để tìm câu chủ đề là đọc lấy ý chính.'],
    ['Which of the following best supports learner autonomy (tự học)?', ['Teacher provides answers immediately.', 'Students choose materials suited to their interests.', 'Teacher dominates classroom talk.', 'Students memorize grammar rules.'], 'B', 'Tự chủ tăng khi học sinh được chọn tài liệu và chịu trách nhiệm.'],
    ['In speaking activities, fluency means ____.', ['Speaking quickly with no mistakes.', 'Speaking smoothly with natural flow and communication.', 'Reading aloud without pauses.', 'Focusing on grammar accuracy.'], 'B', 'Lưu loát là giao tiếp trôi chảy, tự nhiên, không đòi hỏi hoàn hảo.'],
    ['Which is the most effective way to pre-teach vocabulary before a reading task?', ['Giving long word lists to memorize.', 'Presenting words in context with pictures and examples.', 'Reading dictionary definitions aloud.', 'Translating each word into L1.'], 'B', 'Dạy từ trong ngữ cảnh kèm hình ảnh và ví dụ là hiệu quả nhất.'],
    ['What is a key characteristic of task-based learning (TBL)?', ['Grammar drills before communication.', 'Completing meaningful tasks using real language.', 'Teacher explanation only.', 'Focus solely on form.'], 'B', 'TBL xoay quanh các nhiệm vụ có ý nghĩa dùng ngôn ngữ thật.'],
    ['Which of the following is an example of formative assessment (đánh giá thường xuyên)?', ['Final examination at the end of the semester.', 'Pop quiz for marks only.', 'Teacher feedback on drafts to improve performance.', 'Standardized test.'], 'C', 'Phản hồi bản nháp để cải thiện là đánh giá thường xuyên.'],
    ['Which action helps the teacher improve future lessons?', ['Teaching all lessons in the same way.', 'Considering what worked well and what didn’t after each class.', 'Ignoring students’ feedback.', 'Repeating the same activities every time.'], 'B', 'Suy ngẫm sau mỗi tiết giúp cải thiện các tiết sau.']
  ],
  match: { items: ['Students are unsure how to complete a group-discussion task.', 'Students mispronounce several words during pair work but the focus is fluency.', 'Students finish speaking and the teacher wants to help them improve next time.',
      'The teacher introduces a new topic with related pictures and key words.', 'Students practice functional language for ordering food at a restaurant.'],
    bank: { A: 'Using pictures to introduce new vocabulary', B: 'Modeling the task with examples', C: 'Encouraging peer correction', D: 'Giving teacher feedback after activity', E: 'Checking students’ understanding of instructions', F: 'Asking students to act out a short dialogue' }, answer: ['E', 'C', 'D', 'A', 'F'],
    explain: '1 Kiểm tra học sinh hiểu hướng dẫn. 2 Sửa lỗi theo cặp, không ngắt dòng lưu loát. 3 Phản hồi của giáo viên sau hoạt động. 4 Dùng tranh giới thiệu từ. 5 Đóng vai đoạn hội thoại ngắn. Thừa: B.',
    more: { flag: 'Câu 1 cũng có thể hiểu là B (làm mẫu nhiệm vụ); đáp án của đề là E.' } },
  cloze: { text: 'Good language teaching promotes active {1} among learners through pair and group work. Teachers provide {2} by guiding students step by step. Reading outside the classroom builds {3} reading habits. Continuous {4} from teachers and peers helps improvement. After each unit, teachers should encourage student {5} to evaluate their progress.',
    bank: { A: 'extensive', B: 'feedback', C: 'reflection', D: 'feedback', E: 'collaboration', F: 'comprehension' }, answer: ['E', 'B', 'A', 'D', 'C'],
    explain: '(1) collaboration. (3) extensive. (5) reflection. Khung có hai từ "feedback" (B và D) nên chỗ trống 2 và 4 dùng một từ mỗi chỗ, đáp án nào cũng được. Từ thừa: F (comprehension).',
    more: { equiv: [['B', 'D']], flag: 'Đề in trùng "feedback" ở B và D, bảng đáp án gốc lệch hẳn với đề. Mình suy ra chỗ trống 2 và 4 đều là feedback (câu 2 hơi gượng: "provide feedback by guiding students step by step"). Bạn xem lại đề gốc.' } },
  o1: { title: 'PART IV. REORDERING (Integrated Listening–Speaking Lesson)', prompt: 'Reorder the stages below.',
    steps: ['Students listen to a recording about “Healthy Living Habits” and take notes.', 'Teacher pre-teaches key vocabulary (nutrition, exercise, mental health).', 'Students discuss in groups how to improve their lifestyle based on the recording.',
      'Teacher introduces topic and elicits students’ prior knowledge.', 'Teacher summarizes main points and gives delayed feedback on pronunciation.'], answer: [4, 2, 1, 3, 5],
    explain: 'Giới thiệu chủ đề, kích hoạt kiến thức nền → dạy từ khóa → nghe và ghi chú → thảo luận nhóm → tóm tắt và phản hồi sau.' }
});

/* ================= ĐỀ THI THỬ 9 (Test 6 – Assessment & Classroom Management) ================= */
testSet('thu-9', 'Đề thi thử 9', {
  mcq: [
    ['Which of the following describes classroom management?', ['Keeping students quiet at all times', 'Organizing time, space, and activities effectively', 'Punishing misbehavior immediately', 'Making students memorize rules'], 'B', 'Quản lý lớp là tổ chức hiệu quả thời gian, không gian và hoạt động.'],
    ['Which statement is TRUE about teacher roles in communicative classrooms?', ['The teacher is the only knowledge provider.', 'The teacher acts as a facilitator and monitor.', 'The teacher speaks most of the time.', 'The teacher corrects every student’s mistake immediately.'], 'B', 'Giáo viên là người hỗ trợ và theo dõi, không phải người kiểm soát.'],
    ['A rubric is used to ____.', ['assign random grades', 'measure performance using specific criteria', 'translate student answers', 'record attendance'], 'B', 'Rubric là bảng tiêu chí chấm điểm cụ thể.'],
    ['Which strategy best promotes learner autonomy?', ['Giving all students the same task', 'Allowing students to choose topics and materials', 'Limiting group discussions', 'Explaining everything without asking for opinions'], 'B', 'Tự chủ phát triển khi học sinh được chọn chủ đề và tài liệu.'],
    ['In group work, teachers should ____.', ['Assign roles and monitor from a distance', 'Let groups work without supervision', 'Correct errors publicly during discussion', 'Choose one group to speak for everyone'], 'A', 'Giao vai trò, theo dõi từ xa và khuyến khích mọi người tham gia.'],
    ['Differentiation in teaching means ____.', ['Teaching only advanced students', 'Using varied tasks to meet different learners’ needs', 'Ignoring weaker students', 'Giving the same test to everyone'], 'B', 'Phân hóa là dùng nhiệm vụ đa dạng cho các nhu cầu khác nhau.'],
    ['Which type of feedback encourages motivation most effectively?', ['“You’re wrong again.”', '“Good try, but check your verb tense here.”', '“Everyone failed this task.”', '“You never do it right.”'], 'B', 'Phản hồi tích cực và cụ thể tạo động lực.'],
    ['Peer-correction helps students ____.', ['depend on others for answers', 'evaluate and learn from each other’s work', 'avoid teacher feedback', 'compete aggressively'], 'B', 'Học sinh học bằng cách đánh giá bài của nhau.'],
    ['What should teachers do before starting a new task?', ['Give clear instructions and model an example', 'Start the timer immediately', 'Let students guess the rules', 'Ask them to stay silent without reason'], 'A', 'Cần hướng dẫn rõ và làm mẫu trước khi giao nhiệm vụ.'],
    ['Which type of assessment measures progress throughout the course?', ['Placement test', 'Summative test', 'Diagnostic test', 'Classroom-based assessment'], 'D', 'Đánh giá trên lớp theo dõi tiến bộ suốt khóa học.']
  ],
  match: { items: ['The teacher wants to manage pair work more effectively and ensure all students interact.', 'Students of mixed abilities need tasks at different difficulty levels.', 'The teacher wants students to monitor their own learning progress.',
      'Before a new activity, students look confused about what to do.', 'After finishing the project, students write about what they learned.'],
    bank: { A: 'Giving clear and simple instructions', B: 'Using a seating plan for pair/group rotation', C: 'Providing self-check worksheets', D: 'Re-grouping students by proficiency levels', E: 'Allowing students to reflect in journals', F: 'Giving immediate punishment' }, answer: ['B', 'D', 'C', 'A', 'E'],
    explain: '1 Sơ đồ chỗ ngồi để xoay cặp / nhóm. 2 Chia lại nhóm theo trình độ. 3 Phiếu tự kiểm tra. 4 Hướng dẫn rõ ràng, đơn giản. 5 Nhật ký suy ngẫm. Thừa: F.' },
  cloze: { text: 'Good classroom management ensures both learning and {1}. Teachers promote {2} by encouraging pair and group work. Continuous {3} helps students understand their progress. Clear rules and routines support positive {4}. After each lesson, students should spend time on {5} to evaluate what they learned.',
    bank: { A: 'motivation', B: 'cooperation', C: 'discipline', D: 'feedback', E: 'reflection', F: 'assessment' }, answer: ['C', 'B', 'D', 'A', 'E'],
    explain: '(1) discipline (đáp án đề). (2) cooperation. (3) feedback. (4) motivation (đáp án đề). (5) reflection. Từ thừa: F (assessment).',
    more: { equiv: [['A', 'C']], flag: 'Đáp án đề là (1) discipline, (4) motivation, nhưng đổi chỗ (1) motivation, (4) discipline cũng hợp nghĩa nên web chấp nhận cả hai cách.' } },
  o1: { title: 'PART IV. REORDERING (Lesson Planning – Mixed-Ability Class)', prompt: 'Reorder the stages for teaching a short reading text in a mixed-ability classroom.',
    steps: ['Assign easier comprehension questions to weaker students and analytical ones to stronger students.', 'Introduce the topic with pictures and brainstorming.', 'Pre-teach key vocabulary to the whole class.',
      'Students read the same text individually.', 'All students share answers and discuss ideas together.'], answer: [2, 3, 4, 1, 5],
    explain: 'Khởi động và brainstorm → dạy từ khóa → đọc cá nhân → giao câu hỏi phân hóa → chia sẻ đáp án cả lớp.' }
});

/* ================= ĐỀ THI THỬ 10 (Test 7 – Technology & Innovation) ================= */
testSet('thu-10', 'Đề thi thử 10', {
  mcq: [
    ['What is the main aim of Teaching Speaking?', ['To memorize vocabulary lists', 'To develop students’ fluency and accuracy in communication', 'To test students’ grammar knowledge', 'To translate sentences into L1'], 'B', 'Dạy nói nhằm phát triển cả độ lưu loát và chính xác trong giao tiếp.'],
    ['Which stage in a speaking lesson allows students to use new language freely?', ['Present', 'Practice', 'Produce', 'Preparation'], 'C', 'Produce là giai đoạn dùng ngôn ngữ tự do.'],
    ['In Teaching Reading, “while-reading” activities mainly help students to:', ['Predict the topic', 'Focus on pronunciation', 'Check understanding and find main ideas', 'Write a summary'], 'C', 'While-reading giúp kiểm tra hiểu bài và tìm ý chính.'],
    ['In Teaching Listening, which activity belongs to the “pre-listening” stage?', ['Listening for specific information', 'Listening and filling in blanks', 'Discussing pictures and guessing the topic', 'Answering comprehension questions'], 'C', 'Xem tranh và đoán chủ đề là hoạt động pre-listening.'],
    ['In Teaching Vocabulary, teachers should:', ['Present all words without context', 'Provide pronunciation, meaning, and use in context', 'Only give Vietnamese translation', 'Teach words alphabetically'], 'B', 'Dạy từ cần cả phát âm, nghĩa và cách dùng trong ngữ cảnh.'],
    ['What is the purpose of Teaching Writing?', ['To copy sentences correctly', 'To develop students’ ability to plan, draft, and revise texts', 'To test grammar only', 'To practice reading aloud'], 'B', 'Dạy viết nhằm phát triển khả năng lập kế hoạch, viết nháp và chỉnh sửa.'],
    ['In Teaching Grammar, which technique helps students notice patterns in context?', ['Presenting grammar through examples in reading or listening texts', 'Asking students to memorize rules before practice', 'Translating each sentence word-by-word', 'Giving long theoretical explanations'], 'A', 'Trình bày ngữ pháp qua ví dụ trong bài đọc hoặc bài nghe giúp nhận ra mẫu câu.'],
    ['According to Error Correction, which method encourages learner responsibility?', ['Teacher corrects every mistake immediately', 'Teacher ignores all errors', 'Students correct themselves or peers when possible', 'Teacher provides translation for all errors'], 'C', 'Học sinh tự sửa hoặc sửa cho bạn tăng trách nhiệm của người học.'],
    ['When should the teacher correct errors during fluency activities?', ['Immediately after each mistake', 'During pair work', 'After the activity is finished', 'Before giving instructions'], 'C', 'Sửa lỗi sau khi hoạt động lưu loát kết thúc.'],
    ['Which of the following activities belongs to post-reading stage?', ['Skimming for gist', 'Matching words and meanings', 'Discussing and sharing opinions about the text', 'Guessing meaning from context'], 'C', 'Thảo luận và chia sẻ ý kiến về bài đọc là post-reading.']
  ],
  match: { items: ['Students are unsure how to complete a group activity.', 'Students mispronounce words during pair work.', 'The teacher introduces a new lesson using objects and images.', 'Students submit paragraphs for review.', 'Students practice a conversation about shopping.'],
    bank: { A: 'Checking understanding of task instructions', B: 'Encouraging peer correction', C: 'Using pictures or realia to introduce topic', D: 'Giving written feedback after writing tasks', E: 'Asking students to act out short dialogues', F: 'Translating into L1' }, answer: ['A', 'B', 'C', 'D', 'E'],
    explain: '1 Kiểm tra hiểu hướng dẫn. 2 Sửa lỗi phát âm cho nhau. 3 Dùng tranh, vật thật để giới thiệu bài. 4 Nhận xét bằng văn bản sau bài viết. 5 Đóng vai hội thoại. Thừa: F.' },
  cloze: { text: 'Good teaching promotes active {1} among students through pair and group work. Teachers provide constructive {2} to help learners improve. Reading tasks help develop students’ {3} of texts. Pronunciation and grammar drills focus on improving {4}. Communicative tasks encourage {5} in speaking.',
    bank: { A: 'feedback', B: 'cooperation', C: 'comprehension', D: 'accuracy', E: 'correction', F: 'fluency' }, answer: ['B', 'A', 'C', 'D', 'F'],
    explain: '(1) cooperation. (2) feedback. (3) comprehension. (4) accuracy. (5) fluency. Từ thừa: E (correction).' },
  o1: { title: 'PART IV. REORDERING', prompt: 'Reorder the steps of a speaking lesson following the PPP approach.',
    steps: ['Students practice short dialogues in pairs.', 'Teacher presents new expressions and structures.', 'Students use the language in role-play to create their own conversation.', 'Teacher introduces topic and models example dialogue.'], answer: [4, 2, 1, 3],
    explain: 'Giới thiệu chủ đề và làm mẫu → trình bày cấu trúc, cách diễn đạt mới → luyện hội thoại cặp (Practice) → đóng vai tự tạo hội thoại (Produce).' }
});
