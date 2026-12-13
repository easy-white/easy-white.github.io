/* ==========================================================================
   Easy White — קובץ התוכן של הדף
   כאן ממלאים את כל הנתונים האמיתיים. אין צורך לגעת ב־HTML.
   ========================================================================== */
window.EW = {
  /* sample: true  → אזורים ריקים מתמלאים בתוכן לדוגמה, מסומן "לדוגמה בלבד".
     sample: false → לפני העלאה לאוויר. פריטים ריקים פשוט לא מוצגים.
     תוכן אמיתי שממולא כאן תמיד גובר על הדוגמה. */
  sample: false,

  contact: {
    whatsapp: "972526781777",   // פורמט בינלאומי בלי + ובלי מקפים, לדוגמה: 9725XXXXXXXX
    phone: "",      // לדוגמה: 05X-XXXXXXX
    orderUrl: "",   // קישור לעמוד תשלום. אם ריק — כפתורי ההזמנה פותחים וואטסאפ / טופס
    instagram: "",
    tiktok: ""
  },

  /* סרטון 360° אמיתי (MP4, רקע לבן). אם מוגדר — מוצג במקום מודל התלת־ממד */
  video360: "",
  video360Poster: "",

  /* נתונים בולטים — מספרים אמיתיים בלבד. value: null = עדיין לא מולא */
  stats: [
    { value: 3200, suffix: "+", decimals: 0, label: "לקוחות מרוצים" },
    { value: 4.9,  suffix: "",  decimals: 1, label: "דירוג ממוצע" },
    { value: 180,  suffix: "+", decimals: 0, label: "עסקים עובדים איתו" }
  ],

  /* ביקורות לקוחות — טקסט אמיתי בלבד */
  reviews: [
    { name: "", city: "", rating: 5, text: "" },
    { name: "", city: "", rating: 5, text: "" },
    { name: "", city: "", rating: 5, text: "" },
    { name: "", city: "", rating: 5, text: "" }
  ],

  /* המלצות מעסקים (קליניקות, מכוני יופי, קוסמטיקאיות) — photo: "assets/pros/x.jpg"  video: "assets/pros/x.mp4" (אנכי 9:16) */
  pros: [
    { name: "", business: "", city: "", quote: "", photo: "", video: "", poster: "" },
    { name: "", business: "", city: "", quote: "", photo: "", video: "", poster: "" },
    { name: "", business: "", city: "", quote: "", photo: "", video: "", poster: "" },
    { name: "", business: "", city: "", quote: "", photo: "", video: "", poster: "" }
  ],

  /* לפני ואחרי — תמונות אמיתיות בלבד, באישור בכתב של הלקוחה.
     אותו טלפון, אותה תאורה, אותה זווית ואותו מרחק בשתי התמונות. בלי פילטרים ובלי עריכה.
     שומרים בתיקייה assets/results ורושמים כאן, לדוגמה:
     { before: "assets/results/1-before.jpg", after: "assets/results/1-after.jpg", note: "אחרי טיפול אחד" }
     note — לא חובה. כל עוד אין תמונות, הסקשן לא מוצג באתר. */
  resultsSimulation: true,   // true = התמונות הן הדמיה (נוצרו ב־AI). כשמגיעות תמונות אמיתיות מהטלפון: false
  results: [
    { before: "assets/results/1-before.webp", after: "assets/results/1-after.webp", note: "" },
    { before: "assets/results/2-before.webp", after: "assets/results/2-after.webp", note: "" },
    { before: "assets/results/3-before.webp", after: "assets/results/3-after.webp", note: "" },
    { before: "assets/results/4-before.webp", after: "assets/results/4-after.webp", note: "" }
  ],

  /* חבילות. price: null → מוצג "מחיר בהצעה אישית" */
  packages: [
    { name: "התנסות", qty: 20,    price: null, oldPrice: null, perks: ["20 עטים = 20 טיפולים", "הוראות שימוש מלאות", "מענה לשאלות בוואטסאפ"] },
    { name: "קליניקה", qty: 50,   price: null, oldPrice: null, featured: true, perks: ["50 עטים = 50 טיפולים", "הוראות שימוש מלאות", "האישורים לפני ההזמנה", "מענה לשאלות בוואטסאפ"] },
    { name: "מקצועי",  qty: "50+", price: null, oldPrice: null, perks: ["מעל 50 טיפולים", "מחיר כמות", "האישורים לפני ההזמנה", "מענה לשאלות בוואטסאפ"] }
  ],

  /* ברירות מחדל למחשבון ההכנסה (המבקר בדף משנה בעצמו) */
  calc: { price: 500, perWeek: 4 }   // מחיר מינימלי לטיפול: 350 ₪
};
