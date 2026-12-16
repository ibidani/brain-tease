/**
 * Centralized Hebrew copy deck for BrainTease.
 * All user-facing strings live here (only Latin wordmark allowed is "BrainTease").
 */

export const COPY = {
  brand: 'BrainTease',
  meta: {
    title: 'BrainTease — אימון קוגניטיבי',
    description: 'אימון קוגניטיבי קצר לחיזוק זיכרון עבודה, קשב וגמישות מחשבתית.',
  },
  notFound: {
    title: 'העמוד לא נמצא',
    body: 'העמוד שחיפשתם אינו קיים. ניתן לחזור לבחירת רמת האימון.',
    backCta: 'חזרה לבחירת רמה',
  },
  select: {
    heading: 'בחרו את הרמה המתאימה',
    allGamesLink: 'לכל המשחקים — בחירה חופשית',
    footerSkills: [
      'עיבוד מידע',
      'זיכרון עבודה',
      'קשב מרחבי וניהולי',
      'קישוריות וקטגוריזציה',
    ] as const,
  },
  hub: {
    badge: '5 משחקי חשיבה וזיכרון',
    heading: 'מאמנים את המוח בכיף',
    subheading:
      'בחרו כל משחק שתרצו לשחק ישירות בכל רמת קושי, או צאו לאימון המלא של 5 שלבים ברצף.',
    fullDemoCta: 'לאימון המלא (5 שלבים)',
    levelSelectorLabel: 'רמת קושי למשחקים:',
    durationLabel: (sec: number) => `${sec} שניות`,
    playWithTutorial: 'התחל עם הדרכה',
    quickPlay: 'משחק מהיר',
    backToHub: 'כל המשחקים',
    playAgain: 'שחק שוב',
    nextGame: 'למשחק הבא',
    switchDifficulty: 'שנה רמת קושי',
    stageOrderBadge: (order: number) => `משחק ${order}`,
    allGamesFooterCta: 'לכל המשחקים',
    deviceMouseShort: 'עכבר',
    deviceKeyboardShort: 'מקלדת',
  },
  end: {
    heading: 'כל הכבוד! סיימתם את האימון',
    subheading: 'חיזקתם זיכרון עבודה, קשב וגמישות מחשבתית עם BrainTease',
    highlight: 'רוצים להמשיך להתאמן?',
    allGamesCta: 'לכל המשחקים',
    retryDemoCta: 'אימון מלא נוסף',
  },
  overview: {
    titleWithMinutes: (minutes: number) => `אימון 0: אורך משוער - ${minutes} דקות`,
    shortTitle: 'אימון 0',
    subline: 'אימון זה יתמקד בזיכרון עבודה וקשב מרחבי',
    startCta: 'קדימה לאימון!',
    continueCta: 'המשך',
    stageAriaLabel: (order: number) => `שלב ${order}`,
    finalRibbon: "אימון מס' 0 הסתיים",
    finalAverage: (formattedPercent: string) => `הצלחה ממוצעת: ${formattedPercent}%`,
  },
  stageIntro: {
    focusLabel: 'התרגיל מתמקד ב:',
    skipLabel: 'ברצוני לדלג',
    remainingCount: (n: number) => `(נותרו ${n})`,
    startCta: 'התחלת התרגיל',
    deviceHintMouse: 'יש להשתמש בעכבר',
    deviceHintKeyboard: 'יש להשתמש במקלדת',
  },
  hud: {
    skipTutorial: 'דלג על ההדרכה',
    help: 'הנחיות',
    options: 'אפשרויות',
    newTutorialBadge: 'הדרכה חדשה',
    timerAriaLabel: 'זמן נותר',
    heartsAriaLabel: 'פסילות',
    streakAriaLabel: 'רצף תשובות',
  },
  tutorialFinish: {
    title: 'ההדרכה הסתיימה',
    subtitle: 'לחצו על "סיום" כדי לעבור לתרגיל',
    cta: 'סיום',
  },
  stageSummary: {
    ribbon: 'סיימת את התרגיל!',
    avgResponseRow: (formattedSeconds: string) =>
      `זמן תגובה ממוצע: ${formattedSeconds} שניות`,
    scoreRow: (formattedPercent: string) => `הצלחה בתרגיל: ${formattedPercent}%`,
    retryCta: 'ביצוע התרגיל מחדש',
    remainingCount: (n: number) => `(נותרו ${n})`,
    continueCta: 'המשך',
  },
  pause: {
    title: 'השהייה',
    textSizeLabel: 'גודל טקסט',
    textSizes: {
      regular: 'רגיל',
      large: 'גדול',
      xl: 'גדול מאוד',
    },
    soundsLabel: 'צלילים',
    narrationLabel: 'קריינות',
    fullscreenLabel: 'מסך מלא',
    activeFeedbackLabel: 'משוב פעיל',
    exitCta: 'יציאה מהאימון',
    resumeCta: 'המשך באימון',
    toggleOn: 'פעיל',
    toggleOff: 'כבוי',
  },
  help: {
    title: 'הנחיות',
    backCta: 'חזרה לאימון',
  },
  video: {
    skipCta: 'דלג',
    playCta: 'הפעלת הסרטון',
    title: 'הכירו את BrainTease',
  },
  rotate: {
    message: 'יש לסובב את המסך',
  },
  common: {
    newChallengeBadge: 'הדרכת אתגר חדש',
    continueCta: 'המשך',
    nextCta: 'הבא',
    correctShort: 'נכון!',
    greatShort: 'מעולה!',
    missShort: 'החמצה',
    tryAgainShort: 'לא נורא, ננסה שוב',
    loadingStage: 'טוען תרגיל...',
  },
  games: {
    missingPiece: {
      tutorialIntro:
        'מספרים ואותיות יופיעו לזמן קצר, ואז יעלמו ויופיעו מחדש - כשאחד הפריטים חסר. מצאו את הפריט החסר ולחצו עליו.',
      tutorialTrialBGuidance:
        'בשלב הבא יופיעו על המסך 3 פריטים לזמן קצר, ואז יעלמו. התבוננו בהם וזכרו אותם.',
      rememberedBtn: 'זכרתי',
      exposureGuidance: 'זכרו את הפריטים המוצגים',
      recallGuidance: 'איזה פריט נעלם?',
      recallHelper: 'יש לבחור מבין הפריטים המופיעים בתיבה מטה',
      cardAria: (label: string) => `פריט ${label}`,
      optionAria: (label: string) => `אפשרות ${label}`,
    },
    rolling: {
      zoneLabel: 'אזור מטרה',
      tapHereBtn: 'הקש כאן',
      practiceGuidance:
        'לחצו על מקש הרווח או על "הקש כאן" כשכדור מטרה נמצא באזור המטרה.',
      wrongEmpty: 'לא היה שם כדור מטרה',
      wrongDistractor: 'זה היה כדור מסיח',
      wrongNogo: 'לכדור הזוהר אין להגיב',
      wrongTooEarly: 'מוקדם מדי - המתינו שהכדור ייכנס לאזור',
      tutorialT1:
        'במטלה זו תתבקשו ללחוץ על מקש הרווח במקלדת בכל פעם שכדור כתום מגיע לאזור המטרה הכתום. לחצו על "הבא" כדי להמשיך.',
      tutorialT2:
        'הכדור ינוע במהירות על המסלול. לחצו על מקש הרווח במקלדת כאשר הוא מגיע לאזור המטרה. לחצו על "הבא" כדי להמשיך.',
      tutorialT3:
        'כאן ניתן לראות את אזור המטרה אליו הכדור צריך להגיע. לחצו על "הבא" כדי להמשך.',
      tutorialT4:
        'הכדור עומד להגיע לאזור המטרה. לחצו על מקש הרווח במקלדת בדיוק כשהוא נכנס לאזור המטרה.',
      tutorialT4Retry: 'כמעט! נסו ללחוץ בדיוק כשהכדור בתוך אזור המטרה.',
      tutorialT5: 'הופיע כדור נוסף. המשיכו להגיב כמקודם. לחצו על "הבא" כדי להמשיך.',
      tutorialT6: 'כעת שני הכדורים נעים. לחצו בדיוק כשאחד מהם נכנס לאזור המטרה.',
    },
    lostInSpace: {
      practiceGuidance: 'לחצו על פריט שעדיין לא בחרתם.',
      practiceFirstPick: 'לחצו על פריט כלשהו',
      wrongPick: 'אופס… כבר בחרתם את הפריט הזה. שננסה שוב?',
      timeoutMiss: 'אופס, נגמר הזמן מבלי שהספקתם ללחוץ על אחד הפריטים...',
      itemAria: (label: string) => `פריט ${label}`,
      tutorialIntro:
        'על המסך יופיעו מספר פריטים, תתבקשו לבחור וללחוץ על אחד מהם. בכל פעם יתווסף לקבוצה פריט נוסף, עליכם לזכור על אילו פריטים כבר לחצתם וללחוץ על פריט שטרם בחרתם. שימו לב - קיים פרק זמן מוגבל לתגובה, השתדלו ללחוץ מהר 😊',
      tutorialWrongRestart: 'אופס… זה פריט שכבר בחרתם קודם. בואו נתחיל מחדש',
      tutorialP1Step1:
        'כעת יופיעו על המסך שלושה פריטים. יש ללחוץ על פריט ולזכור את בחירתכם.',
      tutorialP1Step2:
        'כעת יופיעו על המסך 4 פריטים. יש ללחוץ על פריט שעדיין לא בחרתם. לרשותכם 2 נסיונות, אז מותר לעשות טעות אחת - אבל לא יותר...',
      tutorialP1Step3:
        'כעת יופיעו על המסך 5 פריטים. עליכם ללחוץ על פריט שעדיין לא בחרתם. שימו לב, הלבבות בתחתית המסך אומרים לכם שמותר לכם לטעות פעם אחת מבלי להיפסל.',
      tutorialP2Step1:
        'כעת יופיעו על המסך שלושה פריטים. יש ללחוץ על פריט ולזכור את בחירתכם. שימו לב - מעתה והלאה יש לכם זמן מוגבל כדי להגיב. מומלץ להזדרז...',
      tutorialP2Step2:
        'כעת יופיעו 4 פריטים. לחצו על פריט שעוד לא בחרתם, במסגרת חלון הזמן. תזכורת: הלבבות בתחתית המסך מאפשרים לכם לטעות פעם אחת מבלי להיפסל.',
      tutorialP2Step3:
        'כעת יופיעו 5 פריטים. לחצו על פריט שעוד לא בחרתם, במסגרת חלון הזמן. תזכורת: הלבבות בתחתית המסך מאפשרים לכם לטעות פעם אחת מבלי להיפסל.',
    },
    fishTask: {
      practiceGuidance: 'הקישו על החץ המתאים לכיוון הדגים.',
      pillMovement: 'כיוון התנועה',
      pillPointing: 'כיוון הראש',
      switchToMovement: 'המשימה התחלפה: כיוון התנועה',
      switchToPointing: 'המשימה התחלפה: כיוון הראש',
      arrowGroupAria: 'בחירת כיוון',
      arrows: {
        up: 'למעלה',
        down: 'למטה',
        left: 'שמאלה',
        right: 'ימינה',
      },
      wrongFeedback: 'אופס, זה לא הכיוון הנכון. ננסה שוב?',
      timeoutPractice:
        'לא הספקתם להגיב בזמן. נסו להיעזר בטיימר שמציג כמה זמן נותר להגיב.',
      timeoutTutorial: 'לא הספקתם להגיב בזמן. ננסה שוב.',
      tutorialStep0:
        'כאן הדגים הכחולים נעים למטה, לכן יש להקיש על החץ המצביע מטה.',
      tutorialStep1:
        'כעת הדגים הכחולים נעים ימינה, לכן יש להקיש על החץ שמצביע ימינה. שימו לב שמעכשיו יש לכם זמן מוגבל להגיב.',
      tutorialStep2:
        'כאן הראשים של הדגים הכתומים פונים למעלה, לכן יש להקיש על החץ שמצביע מעלה.',
      tutorialStep3:
        'כעת מופיעים דגים כתומים שהראש שלהם פונה לכיוון ימין, לכן יש להקיש על החץ שמצביע ימינה בזמן המוקצב.',
    },
    busFaces: {
      rememberTitle: 'יש לזכור את הדמויות שלפניכם',
      rememberedBtn: 'אוקיי, זכרתי',
      busGuidance: 'יש ללחוץ על הדמות שזכרתם',
      wrongDistractor: 'זו לא הדמות שזכרתם',
      passengerAria: (seatIndex: number) => `נוסע, מקום ${seatIndex}`,
      faceAria: (num: number) => `דמות ${num}`,
      tutorialIntro1:
        'בתרגיל זה צריך לזכור את הדמויות המוצגות במרכז המסך. לאחר מכן יש לזהות אותן וללחוץ עליהן לפני שיחלפו. שימו לב, יש מספר מוגבל של טעויות מותרות בכל צעד (מסומן בלבבות האדומים שמופיעים בתחתית המסך).',
      tutorialIntro2:
        'לפניכם תרגיל לאסטרטגיית זיהוי אנשים במגוון מצבים. יוצגו דמויות במרכז המסך לזמן בלתי מוגבל - התבוננו בכל דמות, שימו לב לתכונות הקבועות ודמיינו אותה אחרת (תסרוקת, זווית, הבעה). לאחר מכן לחצו על המשך ועברו לשלב הזיהוי: מצאו ולחצו על הדמויות לפני שיחלפו, מבלי ללחוץ על אנשים זרים. מותר לכם לעשות שתי לחיצות שגויות בכל צעד.',
    },
  },
} as const;
