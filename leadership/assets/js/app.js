/**
 * Application Engine for "Effective School Leadership Portal"
 * Coursera-style SPA - Text-Based & In-Depth Written Curriculum Edition
 */

document.addEventListener('DOMContentLoaded', () => {
    initApp();
});

let currentView = 'overview';
let currentModuleId = 'mod-1';
let currentLessonIndex = 0;
let examTimerInterval = null;
let examAnswers = {};
let examTimeLeft = 3600; // 60 minutes in seconds

// 50 Questions Bank for the Final Exam Simulator
const EXAM_QUESTIONS = [
    { q: "ما هو النصاب القانوني الأسبوعي للحصص لشاغل وظيفة «كبير معلمين» وفقاً للائحة كادر المعلمين؟", opts: ["18 حصة", "16 حصة", "14 حصة", "20 حصة"], ans: 1, exp: "المادة 12 من لائحة القانون 155 لسنة 2007 تحدد نصاب كبير المعلمين بـ 16 حصة أسبوعياً." },
    { q: "انقطع موظف عن العمل 15 يوماً متصلة، متى يجب على مدير المدرسة إرسال الإنذار الرسمي بعلم الوصول لضمان صحة إنهاء الخدمة؟", opts: ["في اليوم الأول", "بعد انقطاع 5 أيام متتالية", "بعد انتهاء الـ 15 يوماً", "لا يشترط إنذاره"], ans: 1, exp: "المادة 69 من قانون الخدمة المدنية 81 لسنة 2016 تلزم بإنذار الموظف بعد 5 أيام انقطاع متصل." },
    { q: "ما الحد الأقصى للإجازة العارضة في المرة الواحدة للموظف خلال السنة المالية؟", opts: ["يوم واحد فقط", "يومان متتاليان كحد أقصى", "ثلاثة أيام", "أربعة أيام"], ans: 1, exp: "نص المادة 49 من قانون الخدمة المدنية." },
    { q: "ما الجهة صاحبة الاختصاص الحصري في اعتماد الإجازات المرضية للعاملين بالمدارس؟", opts: ["مدير المدرسة", "الهيئة العامة للتأمين الصحي (القومسيون الطبي المختص)", "مجلس الأمناء", "العيادات الخاصة"], ans: 1, exp: "المادة 50 من قانون الخدمة المدنية تجعل الاختصاص حصرياً للتأمين الصحي." },
    { q: "هل يملك مدير المدرسة توقيع جزاء الخصم المباشر من راتب معلم دون تفويض صريح؟", opts: ["نعم دائماً حتى 3 أيام", "لا، إلا بتفويض صريح من السلطة المختصة (المحافظ أو وكيل الوزارة)", "نعم بموافقة الموجه", "نعم بموافقة نقابة المعلمين"], ans: 1, exp: "سلطة توقيع الجزاء المالي للسلطة المختصة ما لم يوجد تفويض قانوني رسمي صريح." },
    { q: "كم مدة إجازة الوضع المقررة للمعلمة بأجر كامل وكم مرة تستحقها طوال خدمتها؟", opts: ["3 أشهر لمرتين", "4 أشهر وتستحقها لثلاث مرات", "6 أشهر لمرة واحدة", "شهران فقط"], ans: 1, exp: "المادة 52 من القانون 81 لسنة 2016 والمادة 70 من قانون الطفل." },
    { q: "وفقاً للقرار 187 لسنة 2023، أي من العقوبات التالية يُحظر تماماً استخدامها مع الطلاب؟", opts: ["الفصل المؤقت 3 أيام", "العقاب البدني والنفسي أو الحرمان من الامتحان", "التعهد الكتابي", "استدعاء ولي الأمر"], ans: 1, exp: "حظر قطعي بموجب المادة 5 من القرار 187 وقانون الطفل 12 لسنة 1996." },
    { q: "من يشغل منصب نائب رئيس لجنة الحماية المدرسية بالمدرسة؟", opts: ["وكيل شؤون الطلاب", "رئيس مجلس الأمناء والآباء والمعلمين", "مسؤول الأمن", "معلم التربية الرياضية"], ans: 1, exp: "المادة 7 من القرار الوزاري 187 لسنة 2023." },
    { q: "هل يجوز قانوناً الجمع بين وظيفة مدير المدرسة وأمين السلفة النقدية؟", opts: ["نعم لتسيير الصرف", "لا يجوز مطلقاً لفصل سلطة الأمر بالصرف عن سلطة الصرف والعهدة", "يجوز في الابتدائي فقط", "يجوز بموافقة مجلس الأمناء"], ans: 1, exp: "مبدأ الرقابة المالية والحسابات الحكومية يمنع الجمع بين السلطتين." },
    { q: "ما هي الاستمارة الرسمية المعتمدة لتفريغ فواتير واستعاضة السلفة المدرسية؟", opts: ["استمارة 111 ع.ح", "استمارة 50 ع.ح", "استمارة 13 مخازن", "استمارة 68 عام"], ans: 1, exp: "استمارة 50 ع.ح هي النموذج الحكومي المعتمد للاستعاضة والتسوية." },
    { q: "ما الموعد الإلزامي السنوي لقفل السلفة المدرسية وتوريد المتبقي للإدارة التعليمية؟", opts: ["مع بدء العام الدراسي", "قبل 30 يونيو نهاية السنة المالية", "في إجازة نصف العام", "لا تقفل السلفة"], ans: 1, exp: "لائحة الحسابات الحكومية تلزم بقفل كافة السلف قبل 30 يونيو." },
    { q: "ما الدفتر المخزني الذي يُسجل فيه فوراً كل ما يرد للمدرسة من أثاث وتبرعات؟", opts: ["دفتر 118 ع.ح (يومية المخزن)", "دفتر 121 ع.ح", "دفتر 5 سلوك", "دفتر التكليفات"], ans: 0, exp: "دفتر 118 ع.ح هو السجل المركزي للوارد المخزني." },
    { q: "ما النموذج الذي يوقع عليه المعلم عند استلامه جهاز عهدة شخصية في ذمته؟", opts: ["استمارة 112 ع.ح (إذن صرف أصناف)", "استمارة 50 ع.ح", "فاتورة بيضاء", "سجل الزيارات"], ans: 0, exp: "استمارة 112 ع.ح هي النموذج الرسمي لتحويل العهدة للمستلم." },
    { q: "كيف يتم التخلص قانونياً من المقاعد المكسورة والخردة المكدسة بالسطح؟", opts: ["إحراقها بالفناء", "بيعها لتاجر خردة محلي", "حصرها وتكهينها بمخازن الرجيع بالإدارة لبيعها بمزاد رسمي", "تركها دون إجراء"], ans: 2, exp: "لائحة المخازن تفرض التكهين الرسمي لحماية المنشأة من الحرائق." },
    { q: "أين تودع أموال التبرعات النقدية المقدمة للمدرسة قانوناً؟", opts: ["في درج مكتب المدير", "في الحساب البنكي الرسمي لمجلس الأمناء", "في جيب سكرتير المدرسة", "توزيعها حوافز فورية"], ans: 1, exp: "القرار 306 لسنة 2014 يلزم بإيداع التبرعات بالحساب البنكي الموحد." },
    { q: "ما النسبة المخصصة للمعلم في مجموعات الدعم المدرسي وفق القرار 28 لسنة 2023؟", opts: ["50% من الحصيلة", "80% من الحصيلة تصرف له فوراً عقب الحصة", "100%", "20% فقط"], ans: 1, exp: "القرار الوزاري 28 لسنة 2023 يخصص 80% للمعلم تشجيعاً له." },
    { q: "من يُحظر اشتراكه في عضوية لجنة الجرد السنوي للمخازن والعهدة؟", opts: ["وكيل المدرسة", "أمين المخزن أو صاحب العهدة الخاضعة للجرد", "معلم الحاسب الآلي", "الأخصائي الاجتماعي"], ans: 1, exp: "مبدأ النزاهة والرقابة يمنع أن يجرد الشخص على عهدته بنفسه." },
    { q: "ما الاستمارة المعتمدة التي تفرغ فيها نتائج الجرد السنوي الشامل لمخازن المدرسة؟", opts: ["استمارة 13 مخازن حكومية", "استمارة 50 ع.ح", "استمارة 112 ع.ح", "استمارة 68 عام"], ans: 0, exp: "استمارة 13 مخازن هي النموذج المعتمد لإثبات نتائج الجرد السنوي." },
    { q: "ما السجل المدرسي الحاكم لتوزيع اللجان والمهام وتوقيع العاملين بالعلم؟", opts: ["سجل التكليفات والمسؤوليات الداخلية", "سجل قيد الطلاب", "سجل الزيارات", "سجل السلفة"], ans: 0, exp: "سجل التكليفات هو الأساس التنظيمي لليوم المدرسي." },
    { q: "ما الإجراء الإلزامي قبل تدوين أي بيانات بأي سجل مدرسي رسمي؟", opts: ["تغليفه فقط", "ترقيم كافة صفحاته وختمها وتدوين إقرار الاعتماد بالصفحة الأولى", "تركه بدون ختم", "الكتابة بالرصاص"], ans: 1, exp: "قاعدة أمن الدفاتر الرسمية لمنع نزع أو استبدال أي ورقة." },
    { q: "عند اكتشاف خطأ بسجل رسمي، ما التصرف المعتمد قانوناً؟", opts: ["كشطه بموس حاد", "طمسه بالكوريكتور الأبيض", "شطبه بخط أحمر خفيف وكتابة الصحيح وتوقيع المسؤول", "تمزيق الصفحة"], ans: 2, exp: "الشطب بالخط الأحمر والتوقيع يمنع شبهة التزوير والتلاعب الدفتري." },
    { q: "ما المعيار التربوي السليم في تسكين المواد الدراسية بالجدول؟", opts: ["المواد الأساسية كالرياضيات والعلوم في الحصص الأولى", "التربية الرياضية بالحصة الأولى دائماً", "تكليف المعلم بـ 6 حصص متتالية", "إلغاء الفسحة"], ans: 0, exp: "معيار علمي لضمان أعلى تركيز واستيعاب للطلاب صباحاً." },
    { q: "ما حد درجة القرابة الذي يمثل مانعاً من الاشتراك بكنترول صفوف النقل لنفس المرحلة؟", opts: ["الدرجة الأولى فقط", "حتى الدرجة الرابعة", "لا توجد موانع", "الدرجة الثانية فقط"], ans: 1, exp: "نشرات الامتحانات الوزارية تحظر حتى الدرجة الرابعة صوناً للسرية." },
    { q: "متى يتم فتح مظروف أسئلة الامتحان السري صباح يوم الامتحان؟", opts: ["قبل الامتحان بـ 15 دقيقة بلجنة رسمية ومحضر فتح", "في الليلة السابقة", "قبل الامتحان بيومين", "يفتحه الطلاب باللجنة"], ans: 0, exp: "ضمان سرية الامتحانات وعدم تسريبها طبقاً للتعليمات الوزارية." },
    { q: "ما الغرض الأساسي من استخدام الرقم السري ونزع كعب كراسة الإجابة بالكنترول؟", opts: ["تصعيب العمل", "ضمان الحيادية والنزاهة وسرية التصحيح دون معرفة شخصية الطالب", "معرفة الطلاب الراسبين", "تسريب الدرجات"], ans: 1, exp: "الضمانة المركزية لعدالة وموضوعية التقييم والتصحيح." },
    { q: "متى يحق لمدير المدرسة إعلان نتيجة صفوف النقل للطلاب؟", opts: ["فور انتهاء التصحيح مباشرة", "بعد مراجعة الشيتات واعتمادها وختمها رسمياً من الإدارة التعليمية", "في نفس يوم الامتحان", "بدون اعتماد"], ans: 1, exp: "المراجعة والاعتماد من الإدارة شرط قانوني لإعلان النتيجة." },
    { q: "ما السجل المسؤول عن ضبط حركة الدخول وهوية الزائرين بالبوابة؟", opts: ["سجل الأمن والسلامة وبوابة المدرسة", "سجل التكليفات", "سجل 68 عام", "سجل الاحتياطي"], ans: 0, exp: "سجل الأمن هو خط الدفاع الأول لحماية أمن الطلاب والمدرسة." },
    { q: "ما الإجراء الإلزامي الفوري فور تصاعد دخان أو حريق بالمدرسة؟", opts: ["جمع أوراق المدير", "فصل التيار الكهربائي العمومي وغلق الغاز والاتصال بالحماية المدنية (180)", "حبس الطلاب بالفصول", "النشر على فيسبوك"], ans: 1, exp: "أولوية السلامة وحماية الأرواح وفصل مصادر الاشتعال والصعق." },
    { q: "أين تقع نقطة التجمع الآمنة المعتمدة في خطط الإخلاء المدرسية؟", opts: ["في البهو المغلق", "في مساحة مفتوحة واسعة بالفناء بعيداً عن المباني والأسلاك", "في الشارع وسط السيارات", "فوق السطح"], ans: 1, exp: "المعيار الهندسي والأمني لنقطة التجمع (Assembly Point)." },
    { q: "ما هو الزمن المستهدف لإخلاء مبنى المدرسة في خطة الطوارئ دون تدافع؟", opts: ["دقيقتين ونصف إلى 3 دقائق", "15 دقيقة", "نصف ساعة", "ساعة"], ans: 0, exp: "الزمن المعياري المعتمد لدى أجهزة الدفاع المدني." },
    { q: "دخل ولي أمر غاضباً يصرخ في مكتبك، ما القاعدة الذهبية في الدقائق الثلاث الأولى؟", opts: ["طرده من المكتب", "الاستماع النشط الكامل دون مقاطعة لإفراغ شحنته الانفعالية", "الصراخ في وجهه", "نقل الطالب فوراً"], ans: 1, exp: "الذكاء العاطفي والاستماع النشط يمتص الغضب ويهدئ الموقف." },
    { q: "اعتدى ولي أمر بالضرب والسب على معلم بالفصل، ما الإجراء الإداري والقانوني الفوري؟", opts: ["إجبار المعلم على الصلح", "استدعاء شرطة النجدة فوراً (122) وتفريغ الكاميرات وتحرير محضر تعدٍ رسمي باسم المدرسة", "إغلاق المدرسة", "ضرب ولي الأمر"], ans: 1, exp: "المادة 136 عقوبات لحماية هيبة المعلم والمؤسسة التعليمية." },
    { q: "ما دور معلم الحصة أثناء انطلاق إنذار الطوارئ والإخلاء؟", opts: ["الجري وترك الطلاب", "توجيه الطلاب بالخروج بانتظام والتأكد من خلو الفصل ويكون آخر من يغادر", "حبس الطلاب بالفصل", "تجاهل الإنذار"], ans: 1, exp: "المسؤولية الإشرافية والأخلاقية لمعلم الحصة أثناء الطوارئ." },
    { q: "من يحق له الترشح لرئاسة مجلس الأمناء والآباء وفق القرار 306 لسنة 2014؟", opts: ["مدير المدرسة", "المعلمون فقط", "حصرياً من بين أولياء الأمور أو الشخصيات العامة المهتمة بالتعليم", "موجه الإدارة"], ans: 2, exp: "القرار الوزاري 306 يحظر على المعلمين والمدير الترشح لمنصب الرئيس." },
    { q: "كيف يتم توقيع الشيكات البنكية لصرف أموال مجلس الأمناء بالمدرسة؟", opts: ["توقيع منفرد للمدير", "توقيعان: توقيع أول (الرئيس أو نائبه)، وتوقيع ثانٍ (المراقب المالي)", "بطاقة فيزا للسكرتير", "توقيع الموجه"], ans: 1, exp: "اللائحة المالية تلزم بالتوقيع المزدوج لضمان الرقابة على الأموال." },
    { q: "كتب موجه المادة قراراً بنقل معلم وإلزام المدير بتنفيذه بسجل الزيارات، ما الأثر القانوني؟", opts: ["قرار ملزم فوراً", "قرار باطل ومعدوم الأثر لتجاوز الاختصاص وسلطة النقل للإدارة والمديرية", "سليم بموافقة الأمناء", "سليم دائماً"], ans: 1, exp: "الموجه الفني استشاري وموجه صفي ولا يملك سلطة النقل والجزاء." },
    { q: "ما هو الموعد السنوي الإلزامي المعتمد لتدقيق واعتماد الإحصاء الاستقراري الإلكتروني (EMIS)؟", opts: ["الأول من أكتوبر من كل عام دراسي", "منتصف يناير", "شهر يوليو", "نهاية العام"], ans: 0, exp: "الموعد السيادي الرسمي المعتمد بوزارة التربية والتعليم." },
    { q: "ما الضابط الأمني الصارم الواجب اتخاذه بشأن جهاز حاسب آلي كنترول الامتحانات؟", opts: ["توصيله بالإنترنت والواي فاي", "عزله عزلاً تاماً عن أي شبكة إنترنت أو واي فاي وتأمينه بكلمة مرور معقدة", "استخدامه لجميع الطلاب", "تركه بدون قفل"], ans: 1, exp: "منع الاختراق وتسريب وتعديل الدرجات عن بُعد." },
    { q: "ما هي بطاقة الملاحظة الصفية المشتركة؟", opts: ["دفتر الكتب المدرسية", "أداة تقييم موضوعية معيارية لقياس أداء المعلم الحقيقي داخل الفصل", "استمارة الوحدة الصحية", "تصريح الغياب"], ans: 1, exp: "أداة قياس ونقل أثر التدريس الميداني بموضوعية." },
    { q: "أي من البيانات التالية يحظر نشرها علناً على صفحة المدرسة طبقاً لقانون حماية البيانات؟", opts: ["جدول الامتحانات المعتمد", "الأرقام القومية للطلاب وعناوينهم وتقارير الدمج الطبية", "أسماء المتفوقين", "موعد طابور الصباح"], ans: 1, exp: "حماية الخصوصية ومراعاة قانون حماية البيانات الشخصية رقم 151 لسنة 2020." },
    { q: "ما هو المفهوم الحقيقي لتأهيل الصف الثاني للوكلاء بالمدرسة؟", opts: ["حجب القرارات عنهم", "تفويضهم بالصلاحيات وتدريبهم على السجلات والكنترول وإنابتهم رسمياً", "عدم السماح لهم بالكلام", "المركزية المطلقة"], ans: 1, exp: "بناء الاستدامة القيادية وصناعة الكفاءات الإدارية." },
    { q: "ما الإجراء المعتمد لتمويل صيانة المدرسة عند نقص المخصصات الحكومية؟", opts: ["إجبار الطلاب على دفع تبرعات", "تفعيل موارد مجلس الأمناء وقبول التبرعات غير المشروطة عبر الحساب البنكي", "إغلاق المدرسة", "اقتراض أموال خاصة"], ans: 1, exp: "المسار القانوني المؤسسي لتعبئة الموارد المجتمعية." },
    { q: "ما هي عقوبة استخدام الهاتف المحمول لتصوير مشاجرة داخل المدرسة ونشرها؟", opts: ["مخالفة بسيطة بلا عقوبة", "مخالفة سلوكية تطبق عليها إجراءات القرار 187 وتصادر الأداة وتخطر الشؤون القانونية", "إعطاء الطالب جائزة", "فصل جميع طلاب الفصل"], ans: 1, exp: "إساءة استخدام الهواتف وانتهاك خصوصية الحرم المدرسي مخالفة جسيمة." },
    { q: "إذا انقطع موظف 30 يوماً متقطعة خلال العام دون عذر، متى يوجه له الإنذار الرسمي؟", opts: ["بعد 5 أيام", "بعد انقطاع 15 يوماً متقطعة", "بعد 30 يوماً", "لا ينذر"], ans: 1, exp: "المادة 69 من قانون الخدمة المدنية تنص على إنذار الموظف بعد 15 يوماً متقطعة." },
    { q: "ما هي شروط الإجازة الاعتيادية أثناء العام الدراسي للمعلم؟", opts: ["حق مطلق يؤخذ في أي وقت", "تؤخذ في العطلة الصيفية ولا تمنح أثناء العام إلا في أضيق الحدود وبموافقة الإدارة لحاجة العمل", "تمنح كل شهر أسبوعاً", "لا توجد إجازة اعتيادية"], ans: 1, exp: "المادة 48 من قانون الخدمة المدنية وقانون التعليم." },
    { q: "ما الإجراء الإداري السليم عند امتناع معلم عن توقيع جدول حصصه المعتمد بدعوى زيادة النصاب؟", opts: ["الخضوع لرغبته فوراً", "تحرير محضر إثبات حالة باعتراضه وتنبيهه كتابياً وإحالته للشؤون القانونية لتعطيل المرفق", "طرده من المدرسة", "إلغاء المادة"], ans: 1, exp: "الامتناع عن العمل المعتمد مخالفة إدارية تستوجب التحقيق دون تعطيل الطلاب." },
    { q: "ما هو السجل الذي يدون فيه تفاصيل التبرعات العينية كأجهزة المعامل وشاشات العرض؟", opts: ["دفتر 118 ع.ح ودفتر 121 ع.ح بموجب إذن إضافة 111 ع.ح", "سجل الأمن", "سجل الغياب", "دفتر 5 سلوك"], ans: 0, exp: "القيد المخزني الإلزامي للأصناف المستديمة لحمايتها كمال عام." },
    { q: "ما أهمية «الجمعية العمومية للمعلمين» التي يعقدها مدير المدرسة دورياً؟", opts: ["مجرد روتين شكلي", "بناء المناخ المؤسسي ومناقشة خطة العام وتوزيع المهام والتغذية الراجعة التشاركية", "توزيع هدايا", "جمع أموال نقدية"], ans: 1, exp: "تفعيل الإدارة التشاركية وبناء الولاء المؤسسي داخل المدرسة." },
    { q: "إذا تظلم معلم من تقرير كفايته السنوي، لمن يرفع تظلمه؟", opts: ["لمدير المدرسة فقط", "للجنة التظلمات بالإدارة التعليمية وفق المواعيد المقررة قانوناً (خلال 15 يوماً من إعلانه)", "لقسم الشرطة", "لأولياء الأمور"], ans: 1, exp: "قانون الخدمة المدنية ينظم حق التظلم أمام لجنة التظلمات المختصة." },
    { q: "ما هو الهدف النهائي لبرنامج شهادة الصلاحية لمديري ووكلاء المدارس؟", opts: ["تحصيل رسوم التدريب فقط", "تحصين القيادات المدرسية قانونياً ومالياً وإدارياً لضمان إدارة منضبطة ومناخ تعليمي آمن", "إجراء شكلي للترقية", "إعفاء المدير من المسؤولية"], ans: 1, exp: "الهدف الجوهري للأكاديمية المهنية للمعلمين لتطوير التعليم المصري." }
];

function initApp() {
    renderModulesNav();
    bindEvents();
    renderView('overview');
}

function bindEvents() {
    const menuBtn = document.getElementById('menu-toggle-btn');
    const closeBtn = document.getElementById('close-sidebar-btn');
    const sidebar = document.getElementById('sidebar');
    const backdrop = document.getElementById('sidebar-backdrop');

    menuBtn.addEventListener('click', () => {
        sidebar.classList.add('open');
        backdrop.classList.add('active');
    });

    const closeSidebar = () => {
        sidebar.classList.remove('open');
        backdrop.classList.remove('active');
    };

    closeBtn.addEventListener('click', closeSidebar);
    backdrop.addEventListener('click', closeSidebar);

    // Sidebar navigation clicks
    document.querySelectorAll('.sidebar .nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const view = item.getAttribute('data-view');
            const modId = item.getAttribute('data-mod-id');
            document.querySelectorAll('.sidebar .nav-item').forEach(n => n.classList.remove('active'));
            item.classList.add('active');
            closeSidebar();

            if (modId) {
                currentModuleId = modId;
                currentLessonIndex = 0;
                renderView('module');
            } else if (view) {
                renderView(view);
            }
        });
    });

    // Mobile bottom navigation clicks
    document.querySelectorAll('.bottom-nav-item').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.bottom-nav-item').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const target = btn.getAttribute('data-target');
            if (target === 'modules') {
                renderView('modules-list');
            } else {
                renderView(target);
            }
        });
    });

    // Mock Exam header button
    document.getElementById('mock-exam-btn').addEventListener('click', () => {
        renderView('exam');
    });

    // Certificate close
    document.getElementById('close-cert-btn').addEventListener('click', () => {
        document.getElementById('certificate-modal').classList.add('hidden');
    });
}

function renderModulesNav() {
    const list = document.getElementById('modules-nav-list');
    list.innerHTML = '';
    COURSE_DATA.modules.forEach(m => {
        const li = document.createElement('li');
        li.innerHTML = `
            <a href="#${m.id}" class="nav-item" data-mod-id="${m.id}">
                <i class="fa-solid ${m.icon}"></i>
                <span>${m.number}: ${m.title.substring(0, 22)}...</span>
                <span class="module-badge">${m.lessonsCount} فصول</span>
            </a>
        `;
        list.appendChild(li);
    });
}

function renderView(viewName) {
    currentView = viewName;
    const viewport = document.getElementById('content-viewport');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    switch(viewName) {
        case 'overview':
            viewport.innerHTML = getOverviewHtml();
            break;
        case 'modules-list':
            viewport.innerHTML = getModulesListHtml();
            break;
        case 'module':
            viewport.innerHTML = getModuleViewHtml(currentModuleId, currentLessonIndex);
            break;
        case 'toolkits':
            viewport.innerHTML = getToolkitsHtml();
            break;
        case 'exam':
            viewport.innerHTML = getExamIntroHtml();
            break;
        default:
            viewport.innerHTML = getOverviewHtml();
    }
}

// --------------------------------------------------------------------------
// HTML View Templates
// --------------------------------------------------------------------------

function getOverviewHtml() {
    return `
        <div class="hero-card">
            <div class="hero-pill"><i class="fa-solid fa-book-bookmark"></i> مسار القراءات التشريعية والميدانية المتعمقة</div>
            <h1 class="hero-title">${COURSE_DATA.title}</h1>
            <p class="hero-subtitle">${COURSE_DATA.subtitle}</p>
            <div class="hero-meta-grid">
                <div class="hero-meta-item">
                    <i class="fa-solid fa-feather-pointed"></i>
                    <div class="hero-meta-text">شرح كتابي تحليلي مفصل</div>
                </div>
                <div class="hero-meta-item">
                    <i class="fa-solid fa-scale-balanced"></i>
                    <div class="hero-meta-text">توثيق بنود القوانين واللوائح</div>
                </div>
                <div class="hero-meta-item">
                    <i class="fa-solid fa-book-journal-whills"></i>
                    <div class="hero-meta-text">حصر الـ 15 سجلاً إلزامياً</div>
                </div>
                <div class="hero-meta-item">
                    <i class="fa-solid fa-building-columns"></i>
                    <div class="hero-meta-text">اختبار حضوري بالأكاديمية</div>
                </div>
            </div>
        </div>

        <div class="section-heading">
            <h2 class="section-title"><i class="fa-solid fa-layer-group text-blue-600"></i> مصفوفة الوحدات والدراسات التخصصية</h2>
        </div>

        <div class="modules-grid">
            ${COURSE_DATA.modules.map(m => `
                <div class="module-card" onclick="openModule('${m.id}')">
                    <div>
                        <div class="module-card-header">
                            <div class="module-icon-box"><i class="fa-solid ${m.icon}"></i></div>
                            <div>
                                <span class="module-number">${m.number}</span>
                                <h3 class="module-card-title">${m.title}</h3>
                            </div>
                        </div>
                        <p class="module-card-desc">${m.desc}</p>
                    </div>
                    <div class="module-card-footer">
                        <span><i class="fa-solid fa-book-open"></i> ${m.lessonsCount} فصول دراسية موسعة</span>
                        <span class="module-btn-link">قراءة ومطالعة <i class="fa-solid fa-arrow-left"></i></span>
                    </div>
                </div>
            `).join('')}
        </div>

        <!-- Quick Access to Exam Banner -->
        <div class="hero-card" style="background: linear-gradient(135deg, #059669, #047857);">
            <div class="hero-pill" style="background: rgba(255,255,255,0.2);"><i class="fa-solid fa-award"></i> الاختبار النهائي المحاكي</div>
            <h2 class="hero-title">جاهز لقياس كفاياتك واجتياز اختبار الصلاحية؟</h2>
            <p class="hero-subtitle">تدرّب الآن على نظام الاختبار المحوسب الرسمي المكون من 50 سؤالاً موضوعياً تحاكي بيئة معامل فروع الأكاديمية المهنية للمعلمين بمحافظتك.</p>
            <button onclick="renderView('exam')" class="btn-primary" style="background:#fff; color:#047857; font-size:1rem; padding:0.75rem 1.75rem;">
                <i class="fa-solid fa-play"></i> ابدأ الاختبار التجريبي الفوري (60 دقيقة)
            </button>
        </div>
    `;
}

function getModulesListHtml() {
    return `
        <div class="section-heading">
            <h2 class="section-title"><i class="fa-solid fa-layer-group text-blue-600"></i> كافة فصول المنهج الدراسي</h2>
        </div>
        <div class="modules-grid">
            ${COURSE_DATA.modules.map(m => `
                <div class="module-card" onclick="openModule('${m.id}')">
                    <div class="module-card-header">
                        <div class="module-icon-box"><i class="fa-solid ${m.icon}"></i></div>
                        <div>
                            <span class="module-number">${m.number}</span>
                            <h3 class="module-card-title">${m.title}</h3>
                        </div>
                    </div>
                    <p class="module-card-desc">${m.desc}</p>
                    <div class="module-card-footer">
                        <span><i class="fa-solid fa-clock"></i> ${m.duration}</span>
                        <span class="module-btn-link">فتح الشرح <i class="fa-solid fa-arrow-left"></i></span>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
}

function getModuleViewHtml(modId, lessonIdx) {
    const mod = COURSE_DATA.modules.find(m => m.id === modId);
    if (!mod) return `<p>الوحدة غير موجودة</p>`;
    const lesson = mod.lessons[lessonIdx] || mod.lessons[0];

    return `
        <div class="lesson-container">
            <!-- Breadcrumbs -->
            <div class="lesson-breadcrumbs">
                <span onclick="renderView('overview')" class="cursor-pointer text-blue-600">الرئيسية</span>
                <i class="fa-solid fa-chevron-left text-xs"></i>
                <span onclick="openModule('${mod.id}')" class="cursor-pointer text-blue-600">${mod.number}</span>
                <i class="fa-solid fa-chevron-left text-xs"></i>
                <span class="text-slate-800 font-bold">${lesson.title.substring(0, 32)}...</span>
            </div>

            <!-- Chapter Header -->
            <div class="lesson-header">
                <div class="flex items-center justify-between flex-wrap gap-2 mb-2">
                    <span class="text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200 px-3 py-1 rounded-full">
                        <i class="fa-solid fa-book-open"></i> ${mod.number} - الفصل ${lessonIdx + 1} من ${mod.lessons.length}
                    </span>
                    <span class="text-xs text-slate-500 font-semibold">
                        <i class="fa-solid fa-clock"></i> ${lesson.readingTime}
                    </span>
                </div>
                <h1 class="lesson-title">${lesson.title}</h1>
            </div>

            <!-- Reading Tools Bar -->
            <div class="reading-toolbar">
                <div class="reading-badge">
                    <i class="fa-solid fa-feather text-blue-600"></i>
                    <span>دليل إجرائي وشرح كتابي شامل موثق بنصوص اللوائح</span>
                </div>
                <button onclick="window.print()" class="reading-tool-btn" title="طباعة الفصل أو حفظه بصيغة PDF">
                    <i class="fa-solid fa-print"></i> طباعة كمرجع
                </button>
            </div>

            <!-- Detailed Written Article -->
            <article class="prose-article">
                ${lesson.contentHtml}
            </article>

            <!-- Interactive Quick-Check Quiz -->
            <div class="quiz-box">
                <div class="section-heading">
                    <h3 class="section-title text-base"><i class="fa-solid fa-circle-question text-blue-600"></i> تطبيق إجرائي وتقييم فهم فوري (Quick Check)</h3>
                </div>
                <div class="quiz-card">
                    <div class="quiz-question-title">
                        <span class="text-blue-600 font-bold">س:</span>
                        <span>${lesson.quiz.question}</span>
                    </div>
                    <div class="quiz-options-list">
                        ${lesson.quiz.options.map((opt, i) => `
                            <div class="quiz-option" data-idx="${i}" onclick="checkLessonQuiz(this, ${lesson.quiz.answer})">
                                <span class="w-6 h-6 rounded-full border border-slate-300 flex items-center justify-center text-xs font-bold">${String.fromCharCode(65 + i)}</span>
                                <span>${opt}</span>
                            </div>
                        `).join('')}
                    </div>
                    <div class="quiz-explanation" id="quiz-exp-box">
                        <strong><i class="fa-solid fa-scale-balanced"></i> التعليل القانوني والإجرائي السليم:</strong>
                        <p class="mt-1">${lesson.quiz.explanation}</p>
                    </div>
                </div>
            </div>

            <!-- Navigation Controls -->
            <div class="exam-nav-buttons">
                ${lessonIdx > 0 ? `
                    <button class="btn-secondary" onclick="navigateLesson(${lessonIdx - 1})">
                        <i class="fa-solid fa-arrow-right"></i> الفصل السابق
                    </button>
                ` : `<div></div>`}
                
                ${lessonIdx < mod.lessons.length - 1 ? `
                    <button class="btn-primary" onclick="navigateLesson(${lessonIdx + 1})">
                        الفصل التالي <i class="fa-solid fa-arrow-left"></i>
                    </button>
                ` : `
                    <button class="btn-primary" style="background:#059669;" onclick="renderView('overview')">
                        <i class="fa-solid fa-check-double"></i> إتمام الوحدة والعودة للرئيسية
                    </button>
                `}
            </div>
        </div>
    `;
}

function getToolkitsHtml() {
    return `
        <div class="hero-card" style="background: linear-gradient(135deg, #d97706, #b45309);">
            <div class="hero-pill" style="background: rgba(255,255,255,0.2);"><i class="fa-solid fa-download"></i> الحقيبة العملية الميدانية</div>
            <h1 class="hero-title">السجلات والنماذج الرسمية الجاهزة للطباعة والتعديل</h1>
            <p class="hero-subtitle">حزمة متكاملة من السجلات والمذكرات القانونية واستمارات تسوية السلفة والجرد والمتابعة الصفية المعتمدة بوزارة التربية والتعليم المصرية.</p>
        </div>

        ${COURSE_DATA.toolkits.map(cat => `
            <div class="mb-6">
                <div class="section-heading">
                    <h3 class="section-title text-base"><i class="fa-solid fa-folder text-amber-500"></i> ${cat.category}</h3>
                </div>
                <div class="modules-grid">
                    ${cat.items.map(item => `
                        <div class="module-card">
                            <div class="module-card-header">
                                <div class="module-icon-box" style="background:#fef3c7; color:#d97706;"><i class="fa-solid ${item.icon}"></i></div>
                                <div>
                                    <h4 class="module-card-title">${item.title}</h4>
                                    <span class="text-xs text-slate-400 font-mono">${item.file}</span>
                                </div>
                            </div>
                            <p class="module-card-desc">${item.desc}</p>
                            <div class="module-card-footer">
                                <span class="text-emerald-600 font-bold"><i class="fa-solid fa-circle-check"></i> نموذج معتمد</span>
                                <button onclick="alert('تم تجهيز المستند المعتمد (${item.title}) بصيغة جاهزة للطباعة داخل مجلد templates-and-toolkits')" class="btn-secondary text-xs">
                                    <i class="fa-solid fa-file-export"></i> استعراض النموذج
                                </button>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `).join('')}
    `;
}

function getExamIntroHtml() {
    return `
        <div class="hero-card" style="background: linear-gradient(135deg, #1e3a8a, #0f172a);">
            <div class="hero-pill"><i class="fa-solid fa-award"></i> محاكاة معمل الأكاديمية المهنية للمعلمين</div>
            <h1 class="hero-title">الاختبار الإلكتروني النهائي لنيل شهادة الصلاحية</h1>
            <p class="hero-subtitle">يتكون الاختبار من 50 سؤالاً تطبيقياً وموقفاً إدارياً يحاكي بيئة الاختبار الحضوري المؤمّن بمعامل فروع الأكاديمية بالمحافظات.</p>
            <div class="hero-meta-grid">
                <div class="hero-meta-item"><i class="fa-solid fa-stopwatch"></i><span class="hero-meta-text">الزمن: 60 دقيقة</span></div>
                <div class="hero-meta-item"><i class="fa-solid fa-list-check"></i><span class="hero-meta-text">الأسئلة: 50 سؤالاً موضوعياً</span></div>
                <div class="hero-meta-item"><i class="fa-solid fa-percent"></i><span class="hero-meta-text">نسبة النجاح: 65% فأكثر</span></div>
                <div class="hero-meta-item"><i class="fa-solid fa-stamp"></i><span class="hero-meta-text">شهادة صلاحية رقمية معتمدة</span></div>
            </div>
        </div>

        <div class="lesson-container text-center py-8">
            <i class="fa-solid fa-laptop-code text-5xl text-blue-600 mb-4"></i>
            <h2 class="text-xl font-bold mb-2">تعليمات دخول الاختبار المحوسب</h2>
            <p class="text-sm text-slate-600 max-w-lg mx-auto mb-6">
                بمجرد الضغط على بدء الاختبار، سيبدأ العد التنازلي لمدة ساعة واحدة. يُرجى التركيز واختيار الإجابة الأدق لكل سؤال استناداً للقوانين واللوائح المعمول بها. النتيجة فورية وتصدر شهادتك مباشرة بعد التسليم.
            </p>
            <button onclick="startExamSimulator()" class="btn-primary" style="font-size:1.1rem; padding:0.85rem 2.5rem; background:#059669;">
                <i class="fa-solid fa-play"></i> بدء الاختبار الآن
            </button>
        </div>
    `;
}

// --------------------------------------------------------------------------
// Exam Simulator Engine
// --------------------------------------------------------------------------
let activeQuestionIndex = 0;

function startExamSimulator() {
    examTimeLeft = 3600;
    examAnswers = {};
    activeQuestionIndex = 0;
    renderExamQuestionView();
    startExamTimer();
}

function startExamTimer() {
    if (examTimerInterval) clearInterval(examTimerInterval);
    examTimerInterval = setInterval(() => {
        examTimeLeft--;
        const timerElem = document.getElementById('exam-timer-display');
        if (timerElem) {
            const m = Math.floor(examTimeLeft / 60);
            const s = examTimeLeft % 60;
            timerElem.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
        }
        if (examTimeLeft <= 0) {
            clearInterval(examTimerInterval);
            finishExam();
        }
    }, 1000);
}

function renderExamQuestionView() {
    const viewport = document.getElementById('content-viewport');
    const q = EXAM_QUESTIONS[activeQuestionIndex];

    viewport.innerHTML = `
        <div class="exam-layout">
            <!-- Sidebar with timer & question grid -->
            <div class="exam-sidebar-card">
                <div class="timer-box">
                    <div class="timer-label">الوقت المتبقي</div>
                    <div id="exam-timer-display" class="timer-digits">59:59</div>
                </div>

                <div class="text-xs font-bold text-slate-500 mb-2 flex justify-between">
                    <span>خريطة الأسئلة (50)</span>
                    <span class="text-emerald-600">تمت الإجابة: ${Object.keys(examAnswers).length}/50</span>
                </div>

                <div class="question-nav-grid">
                    ${EXAM_QUESTIONS.map((_, i) => `
                        <button class="q-pill ${i === activeQuestionIndex ? 'active' : ''} ${examAnswers[i] !== undefined ? 'answered' : ''}" 
                                onclick="jumpToExamQuestion(${i})">
                            ${i + 1}
                        </button>
                    `).join('')}
                </div>

                <button onclick="confirmSubmitExam()" class="btn-primary w-full mt-4" style="background:#e11d48; width:100%;">
                    <i class="fa-solid fa-paper-plane"></i> تسليم الاختبار وإنهاء المحاولة
                </button>
            </div>

            <!-- Main Question Card -->
            <div class="exam-main-panel">
                <div class="flex justify-between items-center mb-4 pb-3 border-b border-slate-200">
                    <span class="text-xs font-bold text-blue-700 bg-blue-50 px-3 py-1 rounded-full">السؤال رقم ${activeQuestionIndex + 1} من 50</span>
                    <span class="text-xs text-slate-400 font-semibold">الدرجة: 2 علامة</span>
                </div>

                <h3 class="text-lg font-bold text-slate-900 mb-6 leading-relaxed">${q.q}</h3>

                <div class="quiz-options-list">
                    ${q.opts.map((opt, i) => `
                        <div class="quiz-option ${examAnswers[activeQuestionIndex] === i ? 'correct' : ''}" 
                             onclick="selectExamAnswer(${i})">
                            <span class="w-7 h-7 rounded-full border border-slate-300 flex items-center justify-center font-bold text-xs">${String.fromCharCode(65 + i)}</span>
                            <span>${opt}</span>
                        </div>
                    `).join('')}
                </div>

                <div class="exam-nav-buttons">
                    <button class="btn-secondary" ${activeQuestionIndex === 0 ? 'disabled style="opacity:0.5"' : ''} onclick="jumpToExamQuestion(${activeQuestionIndex - 1})">
                        <i class="fa-solid fa-arrow-right"></i> السؤال السابق
                    </button>

                    ${activeQuestionIndex < 49 ? `
                        <button class="btn-primary" onclick="jumpToExamQuestion(${activeQuestionIndex + 1})">
                            السؤال التالي <i class="fa-solid fa-arrow-left"></i>
                        </button>
                    ` : `
                        <button class="btn-primary" style="background:#059669;" onclick="confirmSubmitExam()">
                            مراجعة وتسليم النتيجة <i class="fa-solid fa-check"></i>
                        </button>
                    `}
                </div>
            </div>
        </div>
    `;
}

function selectExamAnswer(optionIndex) {
    examAnswers[activeQuestionIndex] = optionIndex;
    renderExamQuestionView();
}

function jumpToExamQuestion(idx) {
    if (idx >= 0 && idx < 50) {
        activeQuestionIndex = idx;
        renderExamQuestionView();
    }
}

function confirmSubmitExam() {
    const answeredCount = Object.keys(examAnswers).length;
    if (answeredCount < 50) {
        if (!confirm(`لقد قمت بالإجابة على ${answeredCount} من أصل 50 سؤالاً. هل تريد تسليم الاختبار الآن؟`)) {
            return;
        }
    }
    finishExam();
}

function finishExam() {
    clearInterval(examTimerInterval);
    let correctCount = 0;
    EXAM_QUESTIONS.forEach((q, i) => {
        if (examAnswers[i] === q.ans) {
            correctCount++;
        }
    });

    const scorePercent = Math.round((correctCount / 50) * 100);
    const isPassed = scorePercent >= 65;

    const viewport = document.getElementById('content-viewport');
    viewport.innerHTML = `
        <div class="lesson-container text-center py-10">
            <div class="w-20 h-20 rounded-full mx-auto flex items-center justify-center text-4xl mb-4 ${isPassed ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}">
                <i class="fa-solid ${isPassed ? 'fa-award' : 'fa-triangle-exclamation'}"></i>
            </div>

            <h2 class="text-2xl font-black mb-2">${isPassed ? 'مبروك! لقد اجتزت الاختبار بنجاح' : 'لم توفق في هذه المحاولة'}</h2>
            <p class="text-slate-600 text-sm max-w-md mx-auto mb-6">
                ${isPassed ? 'لقد حققت معايير الجدارة القيادية لشهادة الصلاحية لمديري ووكلاء المدارس بجمهورية مصر العربية.' : 'يمكنك مراجعة الموديولات القانونية والمالية وإعادة المحاولة في أي وقت.'}
            </p>

            <div class="inline-flex gap-8 bg-slate-50 border border-slate-200 p-4 rounded-xl mb-8">
                <div>
                    <div class="text-xs text-slate-500 font-bold">الدرجة النهائية</div>
                    <div class="text-2xl font-black text-blue-700">${scorePercent}%</div>
                </div>
                <div>
                    <div class="text-xs text-slate-500 font-bold">الإجابات الصحيحة</div>
                    <div class="text-2xl font-black text-emerald-600">${correctCount} / 50</div>
                </div>
                <div>
                    <div class="text-xs text-slate-500 font-bold">الحالة الرسمية</div>
                    <div class="text-2xl font-black ${isPassed ? 'text-emerald-600' : 'text-rose-600'}">${isPassed ? 'مؤهل للصلاحية' : 'إعادة اختبار'}</div>
                </div>
            </div>

            <div class="flex justify-center gap-4">
                ${isPassed ? `
                    <button onclick="showCertificateModal(${scorePercent})" class="btn-primary" style="background:#059669; font-size:1rem; padding:0.75rem 2rem;">
                        <i class="fa-solid fa-stamp"></i> إصدار وطباعة شهادة الصلاحية الرسمية
                    </button>
                ` : `
                    <button onclick="startExamSimulator()" class="btn-primary" style="font-size:1rem; padding:0.75rem 2rem;">
                        <i class="fa-solid fa-rotate-right"></i> إعادة المحاولة الآن
                    </button>
                `}
                <button onclick="renderView('overview')" class="btn-secondary">
                    العودة للمقرر
                </button>
            </div>
        </div>
    `;
}

function showCertificateModal(score) {
    document.getElementById('cert-score-text').textContent = `${score}%`;
    document.getElementById('certificate-modal').classList.remove('hidden');
}

// --------------------------------------------------------------------------
// Actions & In-Lesson Interactivity
// --------------------------------------------------------------------------

window.openModule = function(modId) {
    currentModuleId = modId;
    currentLessonIndex = 0;
    renderView('module');
};

window.navigateLesson = function(idx) {
    currentLessonIndex = idx;
    renderView('module');
};

window.checkLessonQuiz = function(selectedOptionElem, correctIndex) {
    const parentList = selectedOptionElem.closest('.quiz-options-list');
    const options = parentList.querySelectorAll('.quiz-option');
    const chosenIdx = parseInt(selectedOptionElem.getAttribute('data-idx'));

    options.forEach(opt => opt.classList.remove('correct', 'wrong'));

    if (chosenIdx === correctIndex) {
        selectedOptionElem.classList.add('correct');
    } else {
        selectedOptionElem.classList.add('wrong');
        options[correctIndex].classList.add('correct');
    }

    const expBox = document.getElementById('quiz-exp-box');
    if (expBox) expBox.style.display = 'block';
};
