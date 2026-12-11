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
