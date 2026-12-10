export const catalog = [
  {"id":"hb","ar":"الهيموغلوبين","en":"Hemoglobin","unit":"g/dL","ranges":[[13.5,17.5],[12,15.5]],"arMeaning":"يحمل الأكسجين في الدم","enMeaning":"Carries oxygen in the blood"},
  {"id":"wbc","ar":"كريات الدم البيضاء","en":"White blood cells","unit":"×10⁹/L","ranges":[[4,11],[4,11]],"arMeaning":"جزء من جهاز المناعة","enMeaning":"Part of the immune system"},
  {"id":"plt","ar":"الصفائح الدموية","en":"Platelets","unit":"×10⁹/L","ranges":[[150,450],[150,450]],"arMeaning":"تساعد على تجلّط الدم","enMeaning":"Help blood clot"},
  {"id":"glu","ar":"سكر صائم","en":"Fasting glucose","unit":"mg/dL","ranges":[[70,99],[70,99]],"arMeaning":"مستوى السكر بعد صيام","enMeaning":"Blood sugar after fasting"},
  {"id":"a1c","ar":"السكر التراكمي HbA1c","en":"HbA1c","unit":"%","ranges":[[4,5.6],[4,5.6]],"arMeaning":"متوسط السكر خلال ~3 أشهر","enMeaning":"Average sugar over ~3 months"},
  {"id":"chol","ar":"الكوليسترول الكلي","en":"Total cholesterol","unit":"mg/dL","ranges":[[0,199],[0,199]],"arMeaning":"دهون في الدم","enMeaning":"Fats in the blood"},
  {"id":"ldl","ar":"الكوليسترول الضار LDL","en":"LDL cholesterol","unit":"mg/dL","ranges":[[0,129],[0,129]],"arMeaning":"الكوليسترول «الضار»","enMeaning":"The \"bad\" cholesterol"},
  {"id":"hdl","ar":"الكوليسترول النافع HDL","en":"HDL cholesterol","unit":"mg/dL","ranges":[[40,999],[50,999]],"arMeaning":"الكوليسترول «النافع»","enMeaning":"The \"good\" cholesterol"},
  {"id":"tg","ar":"الدهون الثلاثية","en":"Triglycerides","unit":"mg/dL","ranges":[[0,149],[0,149]],"arMeaning":"نوع من دهون الدم","enMeaning":"A type of blood fat"},
  {"id":"crt","ar":"الكرياتينين","en":"Creatinine","unit":"mg/dL","ranges":[[0.7,1.3],[0.6,1.1]],"arMeaning":"يعكس وظيفة الكلى","enMeaning":"Reflects kidney function"},
  {"id":"alt","ar":"إنزيم الكبد ALT","en":"ALT (liver enzyme)","unit":"U/L","ranges":[[7,56],[7,56]],"arMeaning":"إنزيم يعكس صحة الكبد","enMeaning":"An enzyme reflecting liver health"},
  {"id":"tsh","ar":"الهرمون المنبّه للدرق TSH","en":"TSH","unit":"mIU/L","ranges":[[0.4,4],[0.4,4]],"arMeaning":"ينظّم عمل الغدة الدرقية","enMeaning":"Regulates the thyroid"},
  {"id":"vitd","ar":"فيتامين د","en":"Vitamin D","unit":"ng/mL","ranges":[[30,100],[30,100]],"arMeaning":"مهم للعظام والمناعة","enMeaning":"Important for bones and immunity"},
];

export const reportSamples = {
  cbc: { label: 'صورة دم كاملة', tests: { hb: 11.2, wbc: 7.1, plt: 260 } },
  metabolism: { label: 'سكر ودهون', tests: { glu: 108, a1c: 5.9, chol: 215, ldl: 140, hdl: 38, tg: 160 } },
  chemistry: { label: 'تحاليل كيمياء الدم', tests: { crt: 0.9, alt: 30, tsh: 2.1, vitd: 18 } },
  discharge: {
    label: 'ملخص خروج',
    sections: [
      {
        ar: ['موعد متابعة في العيادة', 'أوصى الفريق في هذا المثال بمراجعة العيادة لمناقشة النتائج وخطوات المتابعة.'],
        en: ['Follow-up appointment', 'In this sample, the care team asks the patient to return to discuss results and next steps.'],
      },
      {
        ar: ['نتيجة قيد الانتظار', 'أُجري فحص قبل الخروج، وقد تظهر نتيجته لاحقاً. اسأل العيادة كيف ستحصل على النتيجة.'],
        en: ['Pending result', 'A test was done before discharge and the result may come later. Ask the clinic how you will receive it.'],
      },
      {
        ar: ['تعليمات الخروج', 'الملخص يشير إلى ورقة تعليمات منفصلة. اطلب نسختها من فريق الرعاية إن لم تجدها.'],
        en: ['Discharge instructions', 'The summary refers to a separate instruction sheet. Ask the care team for a copy if you cannot find it.'],
      },
    ],
  },
};
